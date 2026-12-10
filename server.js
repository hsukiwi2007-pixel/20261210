const express = require("express"); // 引入 Express 網頁伺服器框架
const http = require("http"); // 引入 Node.js 內建 HTTP 模組
const path = require("path"); // 引入 Node.js 內建路徑處理模組
const { Server } = require("socket.io"); // 引入 Socket.IO 即時雙向通訊伺服器類別

const app = express(); // 建立 Express 應用程式實例
const server = http.createServer(app); // 用 Express 實例建立 HTTP 伺服器

const PORT = Number(process.env.PORT) || 3000; // 讀取環境變數 PORT，預設使用 3000 埠號
const TEACHER_KEY = process.env.TEACHER_KEY || "teacher1234"; // 讀取老師重設密碼環境變數，預設為 teacher1234
const ALLOW_ORIGIN = process.env.ALLOW_ORIGIN || "*"; // 讀取允許跨網域連線的來源網址，預設允許所有來源
const TOTAL_QUESTIONS = 6; // 設定全破關所需答對的總題數為 6 題

// 解析允許的跨網域來源清單（支援逗號分隔多個網址，例如 GitHub Pages）
const allowedOrigins = ALLOW_ORIGIN === "*"
  ? "*"
  : ALLOW_ORIGIN.split(",").map((origin) => origin.trim()).filter(Boolean);

// 設定 Express 的 CORS 跨網域回應標頭
app.use((req, res, next) => {
  const requestOrigin = req.headers.origin; // 取得瀏覽器請求的 Origin 來源
  if (allowedOrigins === "*") { // 若設定為允許所有來源
    res.setHeader("Access-Control-Allow-Origin", "*"); // 允許任意網域存取
  } else if (requestOrigin && allowedOrigins.includes(requestOrigin)) { // 若來源在允許清單內
    res.setHeader("Access-Control-Allow-Origin", requestOrigin); // 動態回傳允許的來源網址
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS"); // 允許的 HTTP 方法
  res.setHeader("Access-Control-Allow-Headers", "Content-Type"); // 允許的請求標頭
  if (req.method === "OPTIONS") { // 若為預檢請求（Preflight）
    return res.sendStatus(204); // 直接回傳 204 無內容狀態碼
  }
  next(); // 交由下一個中介軟體處理
});

app.use(express.static(path.join(__dirname, "public"))); // 提供 public 資料夾內的靜態網頁與前端檔案

// 建立 Socket.IO 伺服器並設定 CORS 跨網域規則
const io = new Server(server, {
  cors: {
    origin: allowedOrigins, // 指定允許連線的前端來源（例如 GitHub Pages）
    methods: ["GET", "POST"] // 允許的連線方法
  }
});

let roundStartTime = Date.now(); // 記錄目前這一局遊戲開始的伺服器時間戳記（毫秒）
let finishCounter = 0; // 記錄本局目前已有幾位玩家完成六題全對（用於決定完成順序）
const players = new Map(); // 只存在記憶體中的玩家資料表（key: socket.id, value: 玩家狀態物件）
const chatHistory = []; // 只存在記憶體中的最近聊天訊息陣列
const MAX_CHAT_HISTORY = 50; // 聊天室最多保留最近 50 則歷史訊息

// 輔助函式：將數值限制在 [min, max] 範圍內，若非有效數字則回傳 fallback
function clampNumber(val, min, max, fallback = 0) {
  const num = Number(val); // 將輸入轉為數值
  if (!Number.isFinite(num)) return fallback; // 若不是有限數字則回傳預設值
  return Math.max(min, Math.min(max, num)); // 限制數值不得低於 min 或高於 max
}

// 輔助函式：清理並限制字串長度（預設最多 12 個字）
function sanitizeText(raw, maxLen = 12) {
  if (typeof raw !== "string") return ""; // 非字串輸入回傳空字串
  return Array.from(raw.trim()).slice(0, maxLen).join(""); // 去除前後空白並以字元為單位截斷至最多 maxLen 個字
}

// 輔助函式：產生目前記憶體中的排行榜陣列
function buildRankList() {
  return Array.from(players.values()) // 取出所有線上玩家物件
    .map((p) => ({ // 整理排行榜所需的欄位
      id: p.id, // 玩家連線 ID
      nickname: p.nickname, // 玩家暱稱
      characterId: p.characterId, // 角色編號
      correctCount: p.correctCount, // 答對題數
      firstTryCount: p.firstTryCount, // 第一次就答對題數
      completed: p.completed, // 是否六題全對完成
      finishOrder: p.finishOrder, // 完成順序（1, 2, 3...，未完成為 null）
      elapsedMs: p.elapsedMs // 完成用時（毫秒，未完成為 null）
    }))
    .sort((a, b) => { // 排序規則：已完成優先 -> 完成順序較前者優先 -> 答對題數高者優先 -> 第一次答對高者優先 -> 用時短者優先
      if (a.completed !== b.completed) return a.completed ? -1 : 1; // 已完成排在未完成前面
      if (a.completed && b.completed) { // 若兩人都已完成
        if (a.finishOrder !== b.finishOrder) return a.finishOrder - b.finishOrder; // 完成順序小的排前面
        return (a.elapsedMs ?? Infinity) - (b.elapsedMs ?? Infinity); // 用時較短者排前面
      }
      if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount; // 答對題數多的排前面
      return b.firstTryCount - a.firstTryCount; // 第一次答對題數多的排前面
    });
}

// 輔助函式：廣播最新排行榜給所有連線中的玩家
function broadcastRank() {
  io.emit("rank", buildRankList()); // 透過 Socket.IO 廣播 rank 事件
}

// 監聽客戶端 Socket 連線事件
io.on("connection", (socket) => {
  console.log(`[連線] 玩家已連線：${socket.id}`); // 在伺服器終端機印出連線記錄

  socket.emit("chat_history", chatHistory); // 新連線玩家立即收到目前聊天室歷史訊息
  socket.emit("rank", buildRankList()); // 新連線玩家立即收到目前排行榜

  // 2. 玩家送出 join（暱稱、角色編號）加入遊戲
  socket.on("join", (payload = {}) => {
    const cleanNick = sanitizeText(payload.nickname, 12) || "旅人"; // 暱稱最多 12 個字，空白則預設為「旅人」
    const charId = Math.round(clampNumber(payload.characterId, 0, 20, 0)); // 角色編號限制在 0 到 20 之間的整數

    const existing = players.get(socket.id); // 檢查此連線是否已存在玩家資料
    players.set(socket.id, { // 建立或更新記憶體中的玩家資料
      id: socket.id, // 儲存 socket ID
      nickname: cleanNick, // 儲存清理後的暱稱
      characterId: charId, // 儲存角色編號
      x: existing ? existing.x : 1.8, // 初始或保留 X 座標（預設南投縣附近）
      z: existing ? existing.z : -1.2, // 初始或保留 Z 座標
      facing: existing ? existing.facing : 0, // 初始或保留面向角度
      correctCount: existing ? existing.correctCount : 0, // 答對題數
      firstTryCount: existing ? existing.firstTryCount : 0, // 第一次就答對題數
      completed: existing ? existing.completed : false, // 是否六題全對
      finishOrder: existing ? existing.finishOrder : null, // 完成順序
      elapsedMs: existing ? existing.elapsedMs : null, // 完成用時（毫秒）
      joinedAt: Date.now() // 記錄加入時間
    });

    socket.emit("joined", { id: socket.id, nickname: cleanNick, characterId: charId, roundStartTime }); // 回傳加入成功資訊給自己
    broadcastRank(); // 玩家加入後排行榜有變化，廣播最新 rank
  });

  // 2. 玩家送出 move（x、z、面向）更新位置
  socket.on("move", (payload = {}) => {
    const player = players.get(socket.id); // 取得目前玩家資料
    if (!player) return; // 若尚未 join 則忽略移動封包

    player.x = clampNumber(payload.x, -120, 120, player.x); // 檢查並限制 X 座標範圍在 -120 到 120 之間
    player.z = clampNumber(payload.z, -120, 120, player.z); // 檢查並限制 Z 座標範圍在 -120 到 120 之間
    player.facing = clampNumber(payload.facing, -Math.PI * 4, Math.PI * 4, player.facing); // 檢查並限制面向弧度範圍
  });

  // 4. 玩家送出 progress（答對題數、第一次就答對題數）
  socket.on("progress", (payload = {}) => {
    const player = players.get(socket.id); // 取得目前玩家資料
    if (!player) return; // 若尚未 join 則忽略進度封包

    const nextCorrect = Math.round(clampNumber(payload.correctCount, 0, TOTAL_QUESTIONS, player.correctCount)); // 限制答對題數在 0 ~ 6
    const maxFirstTry = Math.min(nextCorrect, TOTAL_QUESTIONS); // 第一次答對題數不可能超過總答對題數
    const nextFirstTry = Math.round(clampNumber(payload.firstTryCount, 0, maxFirstTry, player.firstTryCount)); // 限制第一次答對題數範圍

    player.correctCount = nextCorrect; // 更新答對題數
    player.firstTryCount = nextFirstTry; // 更新第一次就答對題數

    if (player.correctCount >= TOTAL_QUESTIONS && !player.completed) { // 若六題全對且尚未記錄完成狀態
      const now = Date.now(); // 取得目前伺服器的時間戳記
      finishCounter += 1; // 完成名次序號遞增
      player.completed = true; // 標記為已完成
      player.finishOrder = finishCounter; // 記下完成順序（第幾位完成）
      player.elapsedMs = Math.max(0, now - roundStartTime); // 用伺服器時間計算從開局到完成的用時（毫秒）
      socket.emit("completed", { // 通知該玩家已完成六題全對
        finishOrder: player.finishOrder, // 完成順序
        elapsedMs: player.elapsedMs // 完成用時
      });
    }

    broadcastRank(); // 分數或完成狀態有變化，立即廣播 rank
  });

  // 聊天室：玩家送出聊天訊息
  socket.on("chat", (payload = {}) => {
    const player = players.get(socket.id); // 取得發送訊息的玩家資料
    const senderName = player ? player.nickname : (sanitizeText(payload.nickname, 12) || "旅人"); // 決定顯示暱稱（最多 12 字）
    const cleanMsg = sanitizeText(payload.message, 120); // 檢查並限制單則聊天訊息最多 120 個字
    if (!cleanMsg) return; // 若訊息為空則不廣播

    const chatItem = { // 建立聊天訊息物件
      id: `${socket.id}-${Date.now()}`, // 訊息唯一識別碼
      senderId: socket.id, // 發送者 socket ID
      nickname: senderName, // 發送者暱稱
      message: cleanMsg, // 訊息內容
      timestamp: Date.now() // 伺服器時間戳記
    };

    chatHistory.push(chatItem); // 將訊息存入記憶體歷史陣列
    if (chatHistory.length > MAX_CHAT_HISTORY) { // 若超過上限數量
      chatHistory.shift(); // 移除最舊的一則訊息
    }

    io.emit("chat", chatItem); // 廣播聊天訊息給所有連線玩家
  });

  // 6. 老師送出 reset 並附上密碼（環境變數 TEACHER_KEY）才能清空開新一局
  socket.on("reset", (payload = {}) => {
    const providedKey = typeof payload === "string" ? payload : payload?.key; // 支援字串或物件格式傳入密碼
    if (typeof providedKey !== "string" || providedKey !== TEACHER_KEY) { // 比對密碼是否與環境變數 TEACHER_KEY 完全相符
      socket.emit("reset_result", { ok: false, message: "老師密碼錯誤，無法重設遊戲！" }); // 密碼錯誤則拒絕重設並回報
      return; // 結束處理
    }

    roundStartTime = Date.now(); // 重設本局開始時間為目前伺服器時間
    finishCounter = 0; // 重設完成順序計數器歸零
    chatHistory.length = 0; // 清空記憶體中的聊天室紀錄

    for (const [id, p] of players.entries()) { // 重設所有線上玩家的答題與完成狀態
      players.set(id, {
        ...p, // 保留基本連線與外觀資訊
        correctCount: 0, // 答對題數歸零
        firstTryCount: 0, // 第一次答對題數歸零
        completed: false, // 完成狀態重設為 false
        finishOrder: null, // 完成順序清空
        elapsedMs: null // 完成用時清空
      });
    }

    io.emit("game_reset", { roundStartTime }); // 通知所有玩家遊戲已重設並開啟新一局
    io.emit("chat_history", chatHistory); // 通知所有玩家聊天室已清空
    broadcastRank(); // 廣播清空後的最新排行榜
    socket.emit("reset_result", { ok: true, message: "已成功清空並開啟新一局！" }); // 回報老師重設成功
  });

  // 監聽玩家斷線事件
  socket.on("disconnect", () => {
    console.log(`[離線] 玩家已斷線：${socket.id}`); // 印出離線記錄
    if (players.has(socket.id)) { // 若該玩家存在於記憶體中
      players.delete(socket.id); // 移除離線玩家資料
      broadcastRank(); // 排行榜人數有變化，廣播最新 rank
    }
  });
});

// 3. 每 0.1 秒（100 毫秒）把所有玩家的位置送給大家
setInterval(() => {
  const snapshot = []; // 建立本週期所有玩家位置的陣列
  for (const p of players.values()) { // 走訪目前所有線上玩家
    snapshot.push({ // 推入單一玩家的位置與基本資訊
      id: p.id, // 玩家 ID
      nickname: p.nickname, // 玩家暱稱
      characterId: p.characterId, // 角色編號
      x: p.x, // X 座標
      z: p.z, // Z 座標
      facing: p.facing, // 面向角度
      completed: p.completed // 是否已完成
    });
  }
  io.emit("players_state", snapshot); // 每 0.1 秒廣播所有玩家的位置給大家
}, 100);

// 啟動伺服器並監聽指定埠號
server.listen(PORT, () => {
  console.log(`多人遊戲伺服器已啟動：http://localhost:${PORT}`); // 印出伺服器啟動網址
});
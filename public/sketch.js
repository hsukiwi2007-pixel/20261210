// 宣告 Three.js 核心物件變數：場景、透視攝影機、WebGL 渲染器
let scene, camera, renderer;
// 宣告由 scene.js 回傳的世界場景控制器
let worldController;
// 宣告 Three.js 光線投射器（Raycaster）與滑鼠標準化座標
let raycaster, pointerNDC;

// 攝影機水平方位角（預設右上方 45 度）
let camAngleY = Math.PI / 4;
// 攝影機垂直俯視角度（預設 35 度，按住滑鼠上下拖曳可在 20° 至 50° 之間調整）
let camPitchDeg = 35;
// 視野縮放基準距離 viewSize（完全由滑鼠滾輪調整）
let viewSize = 48;
// 透視攝影機固定視角 FOV 為 35 度
const fixedFov = 35;

// 記錄上一幀滑鼠 X/Y 座標與按下起始座標（區分點擊移動與拖曳旋轉）
let prevMouseX = 0;
let prevMouseY = 0;
let pressStartX = 0;
let pressStartY = 0;
let didDrag = false;
let modalInitialized = false;
let mpUIInitialized = false;

// 玩家角色放大倍率（比其他原本的人物大一倍：2.0 倍）
const PLAYER_SCALE = 2.0;

// 玩家角色狀態與移動路徑佇列資料
let playerState = {
  active: false,
  nickname: "旅人",
  gender: "male",
  shirtColor: 0xff6b6b,
  hairColor: 0x2d241e,
  hasBackpack: true,
  hasPet: true,
  charObj: null,
  nameSprite: null,
  markerRing: null,
  pathQueue: [],
  walkPhase: 0
};

let activeQuizPoint = null;
let selectedOptionIdx = null;
let lastTriggeredCheckpointId = null;

// ================= 老師全班共用多人伺服器（MP）設定 =================
const SERVER_URL = "https://cfchen58.synology.me:3443";
const remotePlayers = new Map();
let mpCorrectCount = 0;
let mpFirstTryCount = 0;
const mpAttemptedQuestions = new Set();
let lastMoveSentAt = 0;
let mpConnected = false;

function appendChatMessage(senderName, messageText) {
  const box = document.getElementById("mp-chat-messages");
  if (!box || !messageText) return;
  const row = document.createElement("div");
  const nameSpan = document.createElement("strong");
  nameSpan.textContent = `${senderName || "旅人"}：`;
  nameSpan.style.color = "#1d4ed8";
  const textSpan = document.createElement("span");
  textSpan.textContent = messageText;
  row.appendChild(nameSpan);
  row.appendChild(textSpan);
  box.appendChild(row);
  box.scrollTop = box.scrollHeight;
}

function updateOnlineCount(count) {
  const countEl = document.getElementById("mp-online-count");
  if (countEl) {
    countEl.textContent = `線上 ${count} 人`;
  }
}

function syncRemotePlayers(playersData) {
  if (
    typeof scene === "undefined" ||
    !scene ||
    typeof worldController === "undefined" ||
    !worldController
  ) {
    return;
  }

  const list = Array.isArray(playersData)
    ? playersData
    : (playersData && typeof playersData === "object" ? Object.values(playersData) : []);

  updateOnlineCount(list.length);

  const myNick = playerState.nickname;
  const myX = playerState.charObj ? playerState.charObj.mesh.position.x : null;
  const myZ = playerState.charObj ? playerState.charObj.mesh.position.z : null;
  const activeKeys = new Set();

  list.forEach((p, idx) => {
    if (!p || typeof p !== "object") return;
    const key = p.id || p.socketId || p.nickname || `peer_${idx}`;
    const px = Number(p.x);
    const pz = Number(p.z);
    const facing = Number(p.facing || p.rotationY || 0);
    const nick = p.nickname || p.name || "同學";

    // 避開本機自己（若帶 id 且與本機不同，或座標與本機完全重疊且同名）
    if (p.id && playerState.mpId && p.id === playerState.mpId) return;
    if (!p.id && nick === myNick && myX !== null && myZ !== null && Math.hypot(px - myX, pz - myZ) < 0.05) {
      return;
    }
    if (!Number.isFinite(px) || !Number.isFinite(pz)) return;

    activeKeys.add(key);

    let entry = remotePlayers.get(key);
    if (!entry) {
      const charObj = worldController.createCharacterModel({
        shirtColor: 0x4ecdc4,
        hairColor: 0x2d241e,
        gender: idx % 2 === 0 ? "male" : "female",
        hasBackpack: true,
        hasPet: false,
        isCyclist: false,
        scale: PLAYER_SCALE
      });
      const label = createNicknameSprite(nick);
      charObj.mesh.add(label);
      scene.add(charObj.mesh);
      entry = { charObj, label };
      remotePlayers.set(key, entry);
    }

    entry.charObj.mesh.position.set(px, 1.3, pz);
    entry.charObj.mesh.rotation.y = facing;
  });

  for (const [key, entry] of remotePlayers.entries()) {
    if (!activeKeys.has(key)) {
      scene.remove(entry.charObj.mesh);
      remotePlayers.delete(key);
    }
  }
}

function connectToSharedMP() {
  if (mpConnected || typeof MP === "undefined" || !MP || typeof MP.connect !== "function") return;
  mpConnected = true;

  MP.connect(SERVER_URL, {
    nickname: playerState.nickname,
    characterId: playerState.gender === "female" ? 1 : 0
  });

  if (typeof MP.on === "function") {
    MP.on("players", (playersData) => {
      syncRemotePlayers(playersData);
    });
  }

  if (typeof MP.onMessage === "function") {
    MP.onMessage((payload) => {
      if (!payload) return;
      if (typeof payload === "string") {
        appendChatMessage("同學", payload);
        return;
      }
      if (payload.type === "chat" || payload.message || payload.text) {
        appendChatMessage(payload.nickname || payload.sender || "同學", payload.message || payload.text);
      } else if (payload.type === "shout") {
        showToast(`${payload.nickname || "同學"}：${payload.content || ""}`);
        appendChatMessage(`📢 ${payload.nickname || "同學"}`, payload.content || "");
      }
    });
  }
}

function initMultiplayerUI() {
  if (mpUIInitialized) return;
  mpUIInitialized = true;

  const sendBtn = document.getElementById("mp-chat-send");
  const chatInput = document.getElementById("mp-chat-input");
  const sendChat = () => {
    if (!chatInput) return;
    const msg = chatInput.value.trim();
    if (!msg) return;
    connectToSharedMP();
    if (typeof MP !== "undefined" && MP) {
      if (typeof MP.chat === "function") {
        MP.chat(msg);
      } else if (typeof MP.send === "function") {
        MP.send({ type: "chat", nickname: playerState.nickname, message: msg });
      }
    }
    appendChatMessage(playerState.nickname, msg);
    chatInput.value = "";
  };

  if (sendBtn) sendBtn.addEventListener("click", sendChat);
  if (chatInput) {
    chatInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        sendChat();
      }
    });
  }

  const shoutBtn = document.getElementById("mp-shout-send");
  const shoutInput = document.getElementById("mp-shout-input");
  const sendShout = () => {
    if (!shoutInput) return;
    const content = shoutInput.value.trim();
    if (!content) return;
    connectToSharedMP();
    if (typeof MP !== "undefined" && MP && typeof MP.send === "function") {
      MP.send({ type: "shout", nickname: playerState.nickname, content });
    }
    appendChatMessage(`📢 ${playerState.nickname}`, content);
    shoutInput.value = "";
  };

  if (shoutBtn) shoutBtn.addEventListener("click", sendShout);
  if (shoutInput) {
    shoutInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        sendShout();
      }
    });
  }
}
// ===============================================================

function isQuizModalOpen() {
  const m = document.getElementById("quiz-modal");
  return m && m.style.display !== "none";
}

function openQuizModal(cp) {
  if (!cp || cp.solved || isQuizModalOpen()) return;
  activeQuizPoint = cp;
  selectedOptionIdx = null;

  const badge = document.getElementById("quiz-county-badge");
  const qText = document.getElementById("quiz-question-text");
  const optList = document.getElementById("quiz-options-list");
  const fb = document.getElementById("quiz-feedback");
  const modal = document.getElementById("quiz-modal");

  if (badge) badge.textContent = `${cp.county} 數學集章考題`;
  if (qText) qText.textContent = cp.question;
  if (fb) {
    fb.textContent = "";
    fb.className = "quiz-feedback";
  }

  if (optList) {
    optList.innerHTML = "";
    cp.options.forEach((optLabel, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option-btn";
      btn.textContent = optLabel;
      btn.addEventListener("click", () => {
        optList.querySelectorAll(".quiz-option-btn").forEach((b) => b.classList.remove("selected"));
        btn.classList.add("selected");
        selectedOptionIdx = idx;
      });
      optList.appendChild(btn);
    });
  }

  if (modal) {
    modal.style.display = "flex";
  }
}

function closeQuizModal() {
  const modal = document.getElementById("quiz-modal");
  if (modal) {
    modal.style.display = "none";
  }
  activeQuizPoint = null;
  selectedOptionIdx = null;
}

function checkAllCheckpointsSolved() {
  if (!worldController || !Array.isArray(worldController.stampPoints)) return;
  const allDone = worldController.stampPoints.length > 0 &&
    worldController.stampPoints.every((p) => p.solved);
  if (allDone) {
    const banner = document.getElementById("completion-banner");
    if (banner) {
      banner.style.display = "flex";
    }
  }
}

function initQuizUI() {
  const closeBtn = document.getElementById("quiz-close-btn");
  if (closeBtn) {
    closeBtn.addEventListener("click", closeQuizModal);
  }

  const submitBtn = document.getElementById("quiz-submit-btn");
  if (submitBtn) {
    submitBtn.addEventListener("click", () => {
      if (!activeQuizPoint) return;
      const fb = document.getElementById("quiz-feedback");
      if (selectedOptionIdx === null) {
        if (fb) {
          fb.textContent = "請先點選一個選項再送出答案！";
          fb.className = "quiz-feedback wrong";
        }
        return;
      }

      const isFirstAttempt = !mpAttemptedQuestions.has(activeQuizPoint.id);
      mpAttemptedQuestions.add(activeQuizPoint.id);

      if (selectedOptionIdx === activeQuizPoint.answerIndex) {
        if (!activeQuizPoint.solved) {
          mpCorrectCount += 1;
          if (isFirstAttempt) mpFirstTryCount += 1;
        }
        activeQuizPoint.solved = true;
        activeQuizPoint.wrong = false;
        if (worldController && typeof worldController.markCheckpointSolved === "function") {
          worldController.markCheckpointSolved(activeQuizPoint.id);
        }
        if (typeof MP !== "undefined" && MP && typeof MP.progress === "function") {
          MP.progress({
            correctCount: mpCorrectCount,
            firstTryCount: mpFirstTryCount
          });
        }
        if (fb) {
          fb.textContent = `✓ 答對了！${activeQuizPoint.county} 集章點已轉為實心綠色圈圈！`;
          fb.className = "quiz-feedback correct";
        }
        checkAllCheckpointsSolved();
        setTimeout(() => {
          closeQuizModal();
        }, 750);
      } else {
        activeQuizPoint.wrong = true;
        if (fb) {
          fb.textContent = "✗ 答錯了！請再試一次其他選項";
          fb.className = "quiz-feedback wrong";
        }
      }
    });
  }

  const dismissBtn = document.getElementById("completion-dismiss-btn");
  if (dismissBtn) {
    dismissBtn.addEventListener("click", () => {
      const banner = document.getElementById("completion-banner");
      if (banner) banner.style.display = "none";
    });
  }
}

function checkNearbyCheckpoints() {
  if (!playerState.active || !playerState.charObj || !worldController || !worldController.stampPoints) return;
  if (isQuizModalOpen()) return;

  const px = playerState.charObj.mesh.position.x;
  const pz = playerState.charObj.mesh.position.z;

  let nearestUnsolved = null;
  let nearestDist = Infinity;

  worldController.stampPoints.forEach((cp) => {
    if (cp.solved) return;
    const d = Math.hypot(px - cp.x, pz - cp.z);
    if (d < nearestDist) {
      nearestDist = d;
      nearestUnsolved = cp;
    }
  });

  if (nearestUnsolved && nearestDist <= 1.85) {
    if (lastTriggeredCheckpointId !== nearestUnsolved.id) {
      lastTriggeredCheckpointId = nearestUnsolved.id;
      playerState.pathQueue = [];
      openQuizModal(nearestUnsolved);
    }
  } else {
    lastTriggeredCheckpointId = null;
  }
}

function createNicknameSprite(nameText) {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "rgba(22, 50, 79, 0.88)";
  ctx.beginPath();
  ctx.roundRect(16, 10, 224, 42, 18);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px 'Noto Sans TC', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(nameText || "旅人", 128, 32);

  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(1.65, 0.42, 1);
  sprite.position.set(0, 1.56, 0);
  return sprite;
}

function createPlayerMarkerRing() {
  const ringGeo = new THREE.RingGeometry(0.45, 0.62, 24);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xffbe0b,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.85
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  return ring;
}

function showToast(msg) {
  const el = document.getElementById("status-toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.classList.remove("show");
  }, 1800);
}

let playerNeedsSpawn = false;

function ensureColorContainer(preferredId, labelKeyword) {
  let el = document.getElementById(preferredId);
  if (el) return el;

  const modal = document.getElementById("start-modal") || document.body;
  const candidates = modal.querySelectorAll("label, div, p, span");
  for (const node of candidates) {
    if (node.childNodes.length <= 3 && (node.textContent || "").trim().includes(labelKeyword)) {
      const created = document.createElement("div");
      created.id = preferredId;
      created.className = "swatch-row";
      created.style.display = "flex";
      created.style.flexWrap = "wrap";
      created.style.gap = "10px";
      created.style.margin = "8px 0 12px 0";
      node.insertAdjacentElement("afterend", created);
      return created;
    }
  }
  return null;
}

function renderColorSwatches(container, choices, onSelect) {
  if (!container) return;
  container.innerHTML = "";
  choices.forEach((c, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "color-swatch" + (idx === 0 ? " active" : "");
    btn.style.backgroundColor = c.hex;
    btn.style.width = "30px";
    btn.style.height = "30px";
    btn.style.borderRadius = "50%";
    btn.style.border = idx === 0 ? "3px solid #16324f" : "2px solid rgba(0,0,0,0.2)";
    btn.style.cursor = "pointer";
    btn.style.padding = "0";
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      container.querySelectorAll(".color-swatch").forEach((el) => {
        el.classList.remove("active");
        el.style.border = "2px solid rgba(0,0,0,0.2)";
        el.style.transform = "scale(1)";
      });
      btn.classList.add("active");
      btn.style.border = "3px solid #16324f";
      btn.style.transform = "scale(1.12)";
      onSelect(c.val);
    });
    container.appendChild(btn);
  });
}

function triggerStartAdventure() {
  const nickInput =
    document.getElementById("nickname-input") ||
    document.querySelector("#start-modal input[type='text']");
  const nickVal = nickInput ? nickInput.value.trim() : "";
  playerState.nickname = Array.from(nickVal || "旅人").slice(0, 12).join("");
  playerState.active = true;

  if (worldController) {
    spawnPlayerCharacter();
    playerNeedsSpawn = false;
  } else {
    playerNeedsSpawn = true;
  }

  connectToSharedMP();

  if (playerState.charObj && typeof MP !== "undefined" && MP && typeof MP.move === "function") {
    MP.move(
      playerState.charObj.mesh.position.x,
      playerState.charObj.mesh.position.z,
      playerState.charObj.mesh.rotation.y
    );
  }

  const modal = document.getElementById("start-modal");
  if (modal) {
    modal.style.display = "none";
    modal.style.visibility = "hidden";
    modal.style.pointerEvents = "none";
  }

  showToast(`歡迎 ${playerState.nickname}！已連線全班伺服器，點擊道路或橋樑即可移動`);
}

function initStartModalUI() {
  initQuizUI();
  initMultiplayerUI();

  const shirtChoices = [
    { hex: "#ff6b6b", val: 0xff6b6b },
    { hex: "#4ecdc4", val: 0x4ecdc4 },
    { hex: "#ffd166", val: 0xffd166 },
    { hex: "#5c7cfa", val: 0x5c7cfa },
    { hex: "#a29bfe", val: 0xa29bfe },
    { hex: "#26de81", val: 0x26de81 },
    { hex: "#f78fb3", val: 0xf78fb3 }
  ];
  const hairChoices = [
    { hex: "#2d241e", val: 0x2d241e },
    { hex: "#6f4e37", val: 0x6f4e37 },
    { hex: "#d4a373", val: 0xd4a373 },
    { hex: "#1e272e", val: 0x1e272e },
    { hex: "#b5651d", val: 0xb5651d },
    { hex: "#e76f51", val: 0xe76f51 }
  ];

  const shirtContainer = ensureColorContainer("shirt-colors", "上衣顏色");
  renderColorSwatches(shirtContainer, shirtChoices, (val) => {
    playerState.shirtColor = val;
  });

  const hairContainer = ensureColorContainer("hair-colors", "頭髮顏色");
  renderColorSwatches(hairContainer, hairChoices, (val) => {
    playerState.hairColor = val;
  });

  if (!modalInitialized) {
    document.addEventListener("click", (e) => {
      const target = e.target;
      if (!target) return;

      const startBtn = target.closest("#start-game-btn") ||
        (target.closest("button") && (target.closest("button").textContent || "").trim().includes("開始冒險"));
      if (startBtn) {
        e.preventDefault();
        triggerStartAdventure();
        return;
      }

      const choiceBtn = target.closest(".choice-btn");
      if (choiceBtn && choiceBtn.parentElement) {
        const group = choiceBtn.parentElement;
        group.querySelectorAll(".choice-btn").forEach((b) => b.classList.remove("active"));
        choiceBtn.classList.add("active");
        const val = choiceBtn.dataset.val;
        if (group.id === "gender-group") {
          playerState.gender = val || "male";
        } else if (group.id === "backpack-group") {
          playerState.hasBackpack = val === "true";
        } else if (group.id === "pet-group") {
          playerState.hasPet = val === "true";
        }
      }
    });
    modalInitialized = true;
  }
}

function spawnPlayerCharacter() {
  if (!worldController || !scene) return;
  if (playerState.charObj && playerState.charObj.mesh) {
    scene.remove(playerState.charObj.mesh);
  }
  const charObj = worldController.createCharacterModel({
    shirtColor: playerState.shirtColor,
    hairColor: playerState.hairColor,
    gender: playerState.gender,
    hasBackpack: playerState.hasBackpack,
    hasPet: playerState.hasPet,
    isCyclist: false,
    petColor: 0xff9f43,
    scale: PLAYER_SCALE
  });

  const nameSprite = createNicknameSprite(playerState.nickname);
  charObj.mesh.add(nameSprite);

  const markerRing = createPlayerMarkerRing();
  charObj.mesh.add(markerRing);

  const nantouNode = (worldController.cityNodes || []).find((n) => n.name === "南投縣") ||
    (worldController.cityNodes && worldController.cityNodes[0]);
  const spawnX = nantouNode ? nantouNode.pos.x : 1.8;
  const spawnZ = nantouNode ? nantouNode.pos.z : -1.2;

  charObj.mesh.position.set(spawnX, 1.3, spawnZ);
  scene.add(charObj.mesh);

  playerState.charObj = charObj;
  playerState.nameSprite = nameSprite;
  playerState.markerRing = markerRing;
  playerState.pathQueue = [];
}

function handleGroundClickMove(clientX, clientY) {
  if (!playerState.active || !playerState.charObj || !worldController) return;

  pointerNDC.x = (clientX / windowWidth) * 2 - 1;
  pointerNDC.y = -(clientY / windowHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);

  const curX = playerState.charObj.mesh.position.x;
  const curZ = playerState.charObj.mesh.position.z;

  const roadHits = raycaster.intersectObjects(worldController.walkableMeshes || [], false);
  if (roadHits.length > 0) {
    const pt = roadHits[0].point;
    const plan = worldController.planWalkWaypoints(curX, curZ, pt.x, pt.z);
    if (!plan.offRoadClick) {
      playerState.pathQueue = plan.waypoints;
      return;
    }
  }

  showToast("角色只能走在道路上，不可走到綠地或水面！");
}

function tryStepToward(mesh, goalX, goalZ, moveSpeed) {
  const dx = goalX - mesh.position.x;
  const dz = goalZ - mesh.position.z;
  const dist = Math.hypot(dx, dz);
  if (dist <= 0.06) {
    return { arrived: true, blocked: false };
  }

  const step = Math.min(moveSpeed, dist);
  const baseAngle = Math.atan2(dx, dz);

  const angleOffsets = [0, 0.35, -0.35, 0.7, -0.7];
  for (let i = 0; i < angleOffsets.length; i++) {
    const ang = baseAngle + angleOffsets[i];
    const candX = mesh.position.x + Math.sin(ang) * step;
    const candZ = mesh.position.z + Math.cos(ang) * step;

    const canWalk = typeof worldController.isOnRoad === "function"
      ? worldController.isOnRoad(candX, candZ)
      : worldController.isWalkableGround(candX, candZ);

    if (canWalk) {
      mesh.position.x = candX;
      mesh.position.z = candZ;
      mesh.position.y = 1.3;
      mesh.lookAt(candX + Math.sin(ang), 1.3, candZ + Math.cos(ang));
      return { arrived: false, blocked: false };
    }
  }

  return { arrived: false, blocked: true };
}

function updatePlayerMovement(time) {
  if (!playerState.active || !playerState.charObj) return;

  const mesh = playerState.charObj.mesh;
  const { leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot, petGroup } = playerState.charObj;

  let isMoving = false;
  if (playerState.pathQueue.length > 0) {
    const wp = playerState.pathQueue[0];
    const res = tryStepToward(mesh, wp.x, wp.z, 0.11);

    if (res.arrived) {
      playerState.pathQueue.shift();
      isMoving = playerState.pathQueue.length > 0;
    } else if (!res.blocked) {
      isMoving = true;
    } else {
      playerState.pathQueue = [];
      isMoving = false;
    }
  }

  if (isMoving) {
    playerState.walkPhase += 0.22;
    const swing = Math.sin(playerState.walkPhase) * 0.65;
    leftLegPivot.rotation.x = swing;
    rightLegPivot.rotation.x = -swing;
    leftArmPivot.rotation.x = -swing * 0.85;
    rightArmPivot.rotation.x = swing * 0.85;

    if (petGroup) {
      petGroup.position.y = Math.abs(Math.sin(playerState.walkPhase * 1.2)) * 0.09;
    }

    if (Date.now() - lastMoveSentAt >= 100 && typeof MP !== "undefined" && MP && typeof MP.move === "function") {
      lastMoveSentAt = Date.now();
      MP.move(mesh.position.x, mesh.position.z, mesh.rotation.y);
    }
  } else {
    leftLegPivot.rotation.x = 0;
    rightLegPivot.rotation.x = 0;
    leftArmPivot.rotation.x = 0;
    rightArmPivot.rotation.x = 0;
    if (petGroup) {
      petGroup.position.y = Math.abs(Math.sin(time * 3)) * 0.02;
    }
  }

  if (playerState.markerRing) {
    const pulse = 1 + Math.sin(time * 5) * 0.12;
    playerState.markerRing.scale.set(pulse, pulse, 1);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initStartModalUI);
} else {
  initStartModalUI();
}

function setup() {
  initStartModalUI();

  try {
    let p5Canvas = createCanvas(windowWidth, windowHeight);
    p5Canvas.position(0, 0);
    p5Canvas.style("pointer-events", "none");

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xd6f0ff);
    scene.fog = new THREE.FogExp2(0xd6f0ff, 0.006);

    camera = new THREE.PerspectiveCamera(fixedFov, windowWidth / windowHeight, 0.1, 500);

    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(windowWidth, windowHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    document.body.appendChild(renderer.domElement);

    raycaster = new THREE.Raycaster();
    pointerNDC = new THREE.Vector2();

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x89cff0, 0.65);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfff8e7, 0.85);
    dirLight.position.set(35, 55, 30);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    const d = 45;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    dirLight.shadow.camera.near = 1;
    dirLight.shadow.camera.far = 150;
    dirLight.shadow.bias = -0.0005;
    scene.add(dirLight);

    if (typeof buildWorldScene === "function") {
      worldController = buildWorldScene(scene);
    }
  } catch (err) {
    console.error("setup error:", err);
  }

  prevMouseX = mouseX || 0;
  prevMouseY = mouseY || 0;
}

function mousePressed() {
  if (!playerState.active) return;
  pressStartX = mouseX;
  pressStartY = mouseY;
  prevMouseX = mouseX;
  prevMouseY = mouseY;
  didDrag = false;
}

function mouseReleased() {
  if (!playerState.active) return;
  if (!didDrag) {
    handleGroundClickMove(mouseX, mouseY);
  }
}

function draw() {
  clear();

  if (mouseIsPressed && playerState.active) {
    let deltaX = mouseX - prevMouseX;
    let deltaY = mouseY - prevMouseY;
    if (Math.hypot(mouseX - pressStartX, mouseY - pressStartY) > 6) {
      didDrag = true;
    }
    camAngleY -= deltaX * 0.008;
    camPitchDeg += deltaY * 0.15;
    camPitchDeg = constrain(camPitchDeg, 20, 50);
  }
  prevMouseX = mouseX;
  prevMouseY = mouseY;

  if (camera && renderer && scene) {
    let camPitch = radians(camPitchDeg);
    let radius = viewSize * Math.cos(camPitch);
    let camY = viewSize * Math.sin(camPitch);
    let camX = radius * Math.sin(camAngleY);
    let camZ = radius * Math.cos(camAngleY);

    camera.position.set(camX, camY, camZ);
    camera.lookAt(0, 0, 0);

    if (playerNeedsSpawn && worldController) {
      spawnPlayerCharacter();
      playerNeedsSpawn = false;
    }
    if (worldController && typeof worldController.updateTravelers === "function") {
      worldController.updateTravelers(millis() * 0.001);
    }
    updatePlayerMovement(millis() * 0.001);
    checkNearbyCheckpoints();

    renderer.render(scene, camera);
  }

  drawHUD();
}

function drawHUD() {
  const pts = (worldController && worldController.stampPoints) || [];
  const solvedCount = pts.filter((p) => p.solved).length;
  const totalCount = pts.length || 6;

  noStroke();
  fill(255, 255, 255, 225);
  rect(16, 16, 360, 232, 12);

  fill(30, 50, 70);
  textSize(14);
  textStyle(BOLD);
  text(`台灣 22 縣市 3D 浮島｜${playerState.active ? playerState.nickname : "尚未開始"}`, 30, 38);

  fill(21, 128, 61);
  textSize(13);
  text(`數學集章進度：✓ ${solvedCount} / ${totalCount}${solvedCount === totalCount ? "（全部完成！）" : ""}`, 30, 58);

  textStyle(NORMAL);
  textSize(12);
  let yCursor = 78;
  pts.forEach((p) => {
    const mark = p.solved ? "✓" : (p.wrong ? "✗" : "○");
    fill(p.solved ? "#15803d" : (p.wrong ? "#dc2626" : "#475569"));
    text(`${mark} ${p.county}（${p.solved ? "已集章・實心綠圈" : (p.wrong ? "答錯・可再挑戰" : "未作答・空心綠圈")}）`, 30, yCursor);
    yCursor += 18;
  });

  fill(30, 50, 70);
  text("• 點擊道路或橋樑移動・經過集章綠圈作答・滾輪縮放", 30, 204);
  text(`• 俯仰角：${nf(camPitchDeg, 1, 1)}°（20°~50°）｜視距 viewSize：${nf(viewSize, 1, 0)}`, 30, 224);
}

function mouseWheel(event) {
  viewSize += event.delta * 0.03;
  viewSize = constrain(viewSize, 18, 95);
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  if (camera && renderer) {
    camera.aspect = windowWidth / windowHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(windowWidth, windowHeight);
  }
}
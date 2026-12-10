// 定義台灣 22 個縣市的資料陣列（包含縣市名稱、中心 XZ 座標、真實行政區多邊形頂點輪廓）
const TAIWAN_COUNTIES = [
  {
    name: "基隆市", x: 14.5, z: -27.5, r: 1.0,
    shape: [[-0.8, -0.8], [0.5, -1.1], [1.3, -0.3], [1.1, 0.7], [-0.2, 0.9], [-1.0, 0.2]]
  },
  {
    name: "台北市", x: 10.2, z: -25.2, r: 1.0,
    shape: [[-0.5, -1.7], [0.6, -1.5], [1.1, -0.3], [1.2, 0.8], [0.2, 1.3], [-0.9, 0.7], [-1.1, -0.4]]
  },
  {
    name: "新北市", x: 11.8, z: -22.2, r: 1.0,
    shape: [
      [-2.2, -3.5], [0.2, -4.6], [2.4, -3.8], [4.5, -2.5], [5.2, -0.8],
      [3.6, 0.8], [1.8, 2.2], [-0.5, 3.2], [-2.6, 2.4], [-3.8, 0.5],
      [-3.5, -1.6], [-2.0, -2.0], [-1.2, -1.0], [0.2, -1.2], [0.5, -2.5], [-1.5, -2.8]
    ]
  },
  {
    name: "桃園市", x: 5.2, z: -21.5, r: 1.0,
    shape: [[-2.4, -1.6], [0.2, -2.4], [1.8, -1.2], [2.6, 1.2], [1.6, 2.8], [0.1, 2.5], [-1.4, 0.6], [-2.8, -0.4]]
  },
  {
    name: "新竹縣", x: 4.0, z: -16.8, r: 1.0,
    shape: [[-2.0, -1.8], [0.4, -2.2], [2.2, -0.8], [2.6, 1.5], [1.1, 2.6], [-0.6, 2.0], [-1.2, 0.6], [-2.2, -0.3]]
  },
  {
    name: "新竹市", x: 0.8, z: -17.5, r: 1.0,
    shape: [[-0.8, -1.1], [0.8, -0.7], [1.0, 0.5], [-0.3, 1.2], [-1.2, 0.2]]
  },
  {
    name: "苗栗縣", x: -0.2, z: -12.2, r: 1.0,
    shape: [[-2.2, -1.6], [0.4, -2.2], [2.4, -1.0], [2.6, 1.2], [0.8, 2.2], [-1.6, 1.8], [-2.8, 0.2]]
  },
  {
    name: "台中市", x: -1.5, z: -6.8, r: 1.0,
    shape: [[-3.6, -1.4], [-0.5, -1.8], [3.2, -2.2], [4.6, -0.8], [3.8, 1.1], [0.5, 1.5], [-2.8, 1.8], [-4.2, 0.4]]
  },
  {
    name: "彰化縣", x: -7.2, z: -3.2, r: 1.0,
    shape: [[-1.2, -2.0], [1.4, -1.8], [1.8, 0.4], [1.2, 2.1], [-1.6, 1.9], [-2.2, -0.2]]
  },
  {
    name: "南投縣", x: 1.8, z: -1.2, r: 1.0,
    shape: [[-1.6, -3.2], [1.5, -3.0], [2.8, -0.8], [2.4, 2.4], [0.2, 3.6], [-2.0, 2.6], [-2.6, -0.4]]
  },
  {
    name: "雲林縣", x: -8.0, z: 2.5, r: 1.0,
    shape: [[-2.4, -1.4], [1.8, -1.5], [2.4, 0.2], [1.6, 1.6], [-2.2, 1.5], [-2.8, 0.1]]
  },
  {
    name: "嘉義縣", x: -4.8, z: 7.5, r: 1.0,
    shape: [[-3.4, -1.5], [0.6, -1.8], [3.6, -1.2], [3.8, 1.0], [1.2, 1.8], [-2.6, 1.6], [-3.8, 0.3]]
  },
  {
    name: "嘉義市", x: -5.4, z: 7.2, r: 1.0,
    shape: [[-0.8, -0.7], [0.8, -0.8], [1.0, 0.6], [-0.2, 0.9], [-1.0, 0.3]]
  },
  {
    name: "台南市", x: -8.2, z: 13.0, r: 1.0,
    shape: [[-2.4, -2.2], [1.8, -2.4], [2.8, -0.4], [2.2, 2.2], [-1.6, 2.5], [-3.0, 0.4]]
  },
  {
    name: "高雄市", x: -4.6, z: 18.8, r: 1.0,
    shape: [[-1.6, -4.2], [1.6, -4.6], [2.8, -2.2], [1.8, 1.2], [0.4, 4.2], [-2.2, 3.8], [-3.2, 1.0], [-2.4, -1.8]]
  },
  {
    name: "屏東縣", x: -2.6, z: 26.5, r: 1.0,
    shape: [[-1.8, -3.8], [1.6, -3.6], [2.2, -0.8], [1.6, 2.6], [0.8, 4.8], [-0.4, 4.6], [-1.4, 1.8], [-2.4, -1.2]]
  },
  {
    name: "宜蘭縣", x: 13.8, z: -13.5, r: 1.0,
    shape: [[-1.8, -2.6], [1.8, -2.8], [2.4, -0.4], [1.8, 2.8], [-0.8, 3.2], [-2.6, 0.8]]
  },
  {
    name: "花蓮縣", x: 9.8, z: -2.0, r: 1.0,
    shape: [[-1.2, -5.8], [1.6, -5.4], [2.0, -1.5], [1.6, 2.8], [1.0, 5.8], [-1.4, 5.4], [-2.2, 1.2], [-1.8, -2.6]]
  },
  {
    name: "台東縣", x: 5.8, z: 13.5, r: 1.0,
    shape: [[-1.2, -5.6], [1.8, -5.2], [1.6, -1.2], [0.8, 2.6], [-0.4, 5.8], [-2.0, 5.2], [-2.2, 1.0], [-1.8, -2.5]]
  },
  {
    name: "澎湖縣", x: -18.5, z: 5.0, r: 1.0,
    shape: [[-1.2, -1.8], [1.0, -1.6], [1.5, 0.2], [0.8, 1.8], [-1.0, 1.5], [-1.6, -0.3]]
  },
  {
    name: "金門縣", x: -22.5, z: -14.0, r: 1.0,
    shape: [[-2.0, -1.0], [-0.4, -0.6], [1.8, -1.2], [2.2, 0.8], [0.2, 0.6], [-1.8, 1.1]]
  },
  {
    name: "連江縣", x: -16.5, z: -26.0, r: 1.0,
    shape: [[-1.4, -1.2], [1.2, -1.4], [1.6, 0.4], [0.4, 1.4], [-1.5, 0.9]]
  }
];

// 定義 6 個集章點縣市與四選一數學考題（對應六題全對規則）
const STAMP_QUIZ_DATA = [
  {
    id: "taipei",
    county: "台北市",
    question: "【台北市數學題】直角三角形的兩股長分別為 6 與 8，斜邊長是多少？",
    options: ["A. 9", "B. 10", "C. 12", "D. 14"],
    answerIndex: 1
  },
  {
    id: "taichung",
    county: "台中市",
    question: "【台中市數學題】一元一次方程式 3x + 7 = 22，x 的值是多少？",
    options: ["A. 3", "B. 5", "C. 7", "D. 15"],
    answerIndex: 1
  },
  {
    id: "hualien",
    county: "花蓮縣",
    question: "【花蓮縣數學題】一個邊長為 5 的正方形，它的面積是多少？",
    options: ["A. 10", "B. 20", "C. 25", "D. 30"],
    answerIndex: 2
  },
  {
    name: "kaohsiung",
    id: "kaohsiung",
    county: "高雄市",
    question: "【高雄市數學題】等差數列 2, 6, 10, 14, ... 的第 6 項是多少？",
    options: ["A. 18", "B. 20", "C. 22", "D. 24"],
    answerIndex: 2
  },
  {
    id: "penghu",
    county: "澎湖縣",
    question: "【澎湖縣數學題】將 24 顆蘋果平分給 6 位同學，每人可分得幾顆？",
    options: ["A. 3 顆", "B. 4 顆", "C. 5 顆", "D. 6 顆"],
    answerIndex: 1
  },
  {
    id: "nantou",
    county: "南投縣",
    question: "【南投縣數學題】某數的 2 倍加上 5 等於 19，某數是多少？",
    options: ["A. 6", "B. 7", "C. 8", "D. 9"],
    answerIndex: 1
  }
];

// 定義縣市平台之間相連的黃色欄杆橋樑索引配對
const BRIDGE_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [4, 6], [6, 7],
  [7, 8], [7, 9], [8, 10], [9, 10], [10, 11], [11, 12], [11, 13],
  [13, 14], [14, 15], [2, 16], [16, 17], [17, 18], [18, 15], [9, 17],
  [10, 19], [19, 20], [20, 21], [21, 3]
];

function createHazardTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#ffcc00";
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = "#222222";
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 16, 0);
    ctx.lineTo(i - 112, 128);
    ctx.lineTo(i - 128, 128);
    ctx.closePath();
    ctx.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 1);
  return texture;
}

function createTree(isPurple) {
  const treeGroup = new THREE.Group();
  const trunkGeo = new THREE.CylinderGeometry(0.15, 0.25, 1.4, 7);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6e472b, roughness: 0.9 });
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 0.7;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  treeGroup.add(trunk);

  const colors = isPurple
    ? [0x8e44ad, 0x9b59b6, 0x7d3c98]
    : [0x2ecc71, 0x27ae60, 0x58d68d];

  const foliageSpecs = [
    { r: 0.85, x: 0,     y: 1.7, z: 0,    c: colors[0] },
    { r: 0.65, x: 0.45,  y: 2.1, z: 0.3,  c: colors[1] },
    { r: 0.50, x: -0.35, y: 2.4, z: -0.2, c: colors[2] }
  ];

  foliageSpecs.forEach((spec) => {
    const geo = new THREE.IcosahedronGeometry(spec.r, 0);
    const mat = new THREE.MeshStandardMaterial({
      color: spec.c,
      roughness: 0.7,
      flatShading: true
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(spec.x, spec.y, spec.z);
    mesh.rotation.set(Math.random(), Math.random(), Math.random());
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    treeGroup.add(mesh);
  });

  return treeGroup;
}

function createCapsuleMesh(radius, cylinderLength, material) {
  const capsuleGroup = new THREE.Group();
  const cylGeo = new THREE.CylinderGeometry(radius, radius, cylinderLength, 10);
  const cylMesh = new THREE.Mesh(cylGeo, material);
  cylMesh.castShadow = true;
  cylMesh.receiveShadow = true;
  capsuleGroup.add(cylMesh);

  const capGeo = new THREE.SphereGeometry(radius, 10, 10);
  const topCap = new THREE.Mesh(capGeo, material);
  topCap.position.y = cylinderLength * 0.5;
  topCap.castShadow = true;
  capsuleGroup.add(topCap);

  const bottomCap = new THREE.Mesh(capGeo, material);
  bottomCap.position.y = -cylinderLength * 0.5;
  bottomCap.castShadow = true;
  capsuleGroup.add(bottomCap);

  return capsuleGroup;
}

function createBench() {
  const benchGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0xc07a3e, roughness: 0.8 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x333333, roughness: 0.5 });

  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.1, 0.45), woodMat);
  seat.position.y = 0.35;
  seat.castShadow = true;
  seat.receiveShadow = true;
  benchGroup.add(seat);

  const back = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.4, 0.08), woodMat);
  back.position.set(0, 0.58, -0.18);
  back.rotation.x = -0.2;
  back.castShadow = true;
  back.receiveShadow = true;
  benchGroup.add(back);

  [-0.45, 0.45].forEach((xPos) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.35, 0.4), ironMat);
    leg.position.set(xPos, 0.175, 0);
    leg.castShadow = true;
    benchGroup.add(leg);
  });

  return benchGroup;
}

function createStreetLamp() {
  const lampGroup = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x2c3e50, roughness: 0.4 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 2.4, 8), poleMat);
  pole.position.y = 1.2;
  pole.castShadow = true;
  lampGroup.add(pole);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfff3b0,
    emissive: 0xffd166,
    emissiveIntensity: 0.8
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), bulbMat);
  bulb.position.y = 2.45;
  lampGroup.add(bulb);

  return lampGroup;
}

function createCharacterModel(options = {}) {
  const {
    shirtColor = 0xff6b6b,
    hairColor = 0x2d241e,
    gender = "male",
    hasBackpack = false,
    hasPet = false,
    isCyclist = false,
    petColor = 0xf4a261,
    scale = 1.0
  } = options;

  const rootGroup = new THREE.Group();
  const bodyGroup = new THREE.Group();
  rootGroup.add(bodyGroup);

  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.75 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffe0bd, roughness: 0.6 });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: gender === "female" ? 0x5c6bc0 : 0x3b4d61,
    roughness: 0.8
  });

  const headRadius = 0.31;
  const hipY = 0.34;
  const torsoRadius = 0.16;
  const torsoCylinderLen = 0.14;

  const torsoCapsule = createCapsuleMesh(torsoRadius, torsoCylinderLen, shirtMat);
  torsoCapsule.position.set(0, hipY + 0.24, 0);
  bodyGroup.add(torsoCapsule);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(headRadius, 16, 16), skinMat);
  headMesh.position.set(0, hipY + 0.66, 0);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  bodyGroup.add(headMesh);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(headRadius * 1.04, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.66),
    hairMat
  );
  hairCap.position.set(0, hipY + 0.68, -0.02);
  hairCap.castShadow = true;
  bodyGroup.add(hairCap);

  if (gender === "female") {
    [-1, 1].forEach((side) => {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.10, 10, 10), hairMat);
      bun.position.set(side * 0.29, hipY + 0.74, -0.02);
      bun.castShadow = true;
      bodyGroup.add(bun);
    });
  } else {
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), hairMat);
    tuft.position.set(0, hipY + 1.00, 0.03);
    tuft.castShadow = true;
    bodyGroup.add(tuft);
  }

  if (hasBackpack) {
    const bagMat = new THREE.MeshStandardMaterial({ color: 0xe67e22, roughness: 0.75 });
    const backpack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.30, 0.14), bagMat);
    backpack.position.set(0, hipY + 0.26, -0.20);
    backpack.castShadow = true;
    backpack.receiveShadow = true;
    bodyGroup.add(backpack);
  }

  const shoulderY = hipY + 0.36;
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0.22, shoulderY, 0);
  const leftArmMesh = createCapsuleMesh(0.055, 0.16, skinMat);
  leftArmMesh.position.set(0, -0.14, 0);
  leftArmPivot.add(leftArmMesh);
  bodyGroup.add(leftArmPivot);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-0.22, shoulderY, 0);
  const rightArmMesh = createCapsuleMesh(0.055, 0.16, skinMat);
  rightArmMesh.position.set(0, -0.14, 0);
  rightArmPivot.add(rightArmMesh);
  bodyGroup.add(rightArmPivot);

  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(0.10, hipY, 0);
  const leftLegMesh = createCapsuleMesh(0.065, 0.16, pantsMat);
  leftLegMesh.position.set(0, -0.15, 0);
  leftLegPivot.add(leftLegMesh);
  bodyGroup.add(leftLegPivot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(-0.10, hipY, 0);
  const rightLegMesh = createCapsuleMesh(0.065, 0.16, pantsMat);
  rightLegMesh.position.set(0, -0.15, 0);
  rightLegPivot.add(rightLegMesh);
  bodyGroup.add(rightLegPivot);

  if (isCyclist) {
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1f2421, roughness: 0.7 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xff595e, roughness: 0.4 });
    [-0.34, 0.34].forEach((zPos) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 12), wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(0, 0.19, zPos);
      wheel.castShadow = true;
      rootGroup.add(wheel);
    });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.10, 0.68), frameMat);
    frame.position.set(0, 0.31, 0);
    frame.castShadow = true;
    rootGroup.add(frame);
    bodyGroup.position.y = 0.14;
  }

  let petGroup = null;
  if (hasPet) {
    petGroup = new THREE.Group();
    const petMat = new THREE.MeshStandardMaterial({ color: petColor, roughness: 0.7 });

    const petBody = createCapsuleMesh(0.08, 0.14, petMat);
    petBody.rotation.x = Math.PI / 2;
    petBody.position.set(0, 0.14, 0);
    petGroup.add(petBody);

    const petHead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 12), petMat);
    petHead.position.set(0, 0.24, 0.11);
    petHead.castShadow = true;
    petGroup.add(petHead);

    const petTail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.015, 0.14, 6), petMat);
    petTail.position.set(0, 0.24, -0.11);
    petTail.rotation.x = -0.6;
    petTail.castShadow = true;
    petGroup.add(petTail);

    petGroup.position.set(0.45, 0, -0.35);
    rootGroup.add(petGroup);
  }

  rootGroup.scale.set(scale, scale, scale);

  return {
    mesh: rootGroup,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    petGroup,
    isCyclist,
    scale
  };
}

function getPolygonAvgRadius(shapePoints, scale) {
  let sum = 0;
  shapePoints.forEach((pt) => {
    sum += Math.hypot(pt[0] * scale, pt[1] * scale);
  });
  return sum / shapePoints.length;
}

function isPointInPolygon2D(px, pz, polyPoints) {
  let inside = false;
  for (let i = 0, j = polyPoints.length - 1; i < polyPoints.length; j = i++) {
    const xi = polyPoints[i].x, zi = polyPoints[i].z;
    const xj = polyPoints[j].x, zj = polyPoints[j].z;
    const intersect = ((zi > pz) !== (zj > pz)) &&
      (px < ((xj - xi) * (pz - zi)) / ((zj - zi) || 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function distToSegment2D(px, pz, ax, az, bx, bz) {
  const vx = bx - ax;
  const vz = bz - az;
  const lenSq = vx * vx + vz * vz;
  if (lenSq < 1e-6) return Math.hypot(px - ax, pz - az);
  const t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / lenSq));
  return Math.hypot(px - (ax + t * vx), pz - (az + t * vz));
}

function buildWorldScene(scene) {
  const cityNodes = [];
  const travelers = [];
  const placedProps = [];
  const bridgeCorridors = [];
  const walkableMeshes = [];
  const ROAD_NODE_RADIUS = 1.15;

  try {
    const waterGeo = new THREE.PlaneGeometry(300, 300);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x89cff0,
      roughness: 0.25,
      metalness: 0.1
    });
    const water = new THREE.Mesh(waterGeo, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.y = 0;
    water.receiveShadow = true;
    scene.add(water);

    const topMat = new THREE.MeshStandardMaterial({ color: 0x7ec850, roughness: 0.85 });
    const hazardTex = createHazardTexture();
    const sideMat = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.6 });

    TAIWAN_COUNTIES.forEach((county, idx) => {
      const shape = new THREE.Shape();
      const worldPoly = [];
      county.shape.forEach((pt, i) => {
        const lx = pt[0] * county.r;
        const lz = pt[1] * county.r;
        if (i === 0) shape.moveTo(lx, lz);
        else shape.lineTo(lx, lz);
        worldPoly.push({ x: county.x + lx, z: county.z + lz });
      });
      shape.closePath();

      const extrudeSettings = { depth: 1.2, bevelEnabled: false };
      const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
      geo.rotateX(Math.PI / 2);

      const islandMesh = new THREE.Mesh(geo, [topMat, sideMat]);
      islandMesh.position.set(county.x, 1.2, county.z);
      islandMesh.castShadow = true;
      islandMesh.receiveShadow = true;
      scene.add(islandMesh);

      cityNodes.push({
        index: idx,
        name: county.name,
        pos: new THREE.Vector3(county.x, 1.2, county.z),
        worldPoly,
        avgRadius: getPolygonAvgRadius(county.shape, county.r),
        neighbors: []
      });
    });

    const bridgeDeckMat = new THREE.MeshStandardMaterial({ color: 0xd9d9d9, roughness: 0.7 });
    const yellowRailMat = new THREE.MeshStandardMaterial({ color: 0xffd000, roughness: 0.4 });
    const bridgeWidth = 2.2;

    BRIDGE_CONNECTIONS.forEach((pair) => {
      const idxA = pair[0];
      const idxB = pair[1];
      if (!cityNodes[idxA] || !cityNodes[idxB]) return;

      cityNodes[idxA].neighbors.push(idxB);
      cityNodes[idxB].neighbors.push(idxA);

      const posA = cityNodes[idxA].pos;
      const posB = cityNodes[idxB].pos;
      const distance = posA.distanceTo(posB);
      const midPoint = new THREE.Vector3().addVectors(posA, posB).multiplyScalar(0.5);

      const bridgeGroup = new THREE.Group();
      const deck = new THREE.Mesh(new THREE.BoxGeometry(bridgeWidth, 0.16, distance), bridgeDeckMat);
      deck.castShadow = true;
      deck.receiveShadow = true;
      bridgeGroup.add(deck);
      walkableMeshes.push(deck);

      [-1.04, 1.04].forEach((sideX) => {
        const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.10, distance), yellowRailMat);
        topRail.position.set(sideX, 0.38, 0);
        topRail.castShadow = true;
        bridgeGroup.add(topRail);

        const postCount = Math.floor(distance / 1.2);
        for (let p = -postCount / 2; p <= postCount / 2; p++) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.38, 6), yellowRailMat);
          post.position.set(sideX, 0.19, p * 1.2);
          post.castShadow = true;
          bridgeGroup.add(post);
        }
      });

      bridgeGroup.position.set(midPoint.x, 1.22, midPoint.z);
      bridgeGroup.lookAt(posB.x, 1.22, posB.z);
      scene.add(bridgeGroup);

      bridgeCorridors.push({
        fromIdx: idxA,
        toIdx: idxB,
        ax: posA.x,
        az: posA.z,
        bx: posB.x,
        bz: posB.z,
        halfWidth: bridgeWidth * 0.5
      });
    });

    const hubMat = new THREE.MeshStandardMaterial({ color: 0xd9d9d9, roughness: 0.7 });
    cityNodes.forEach((node) => {
      const hubGeo = new THREE.CylinderGeometry(ROAD_NODE_RADIUS, ROAD_NODE_RADIUS, 0.16, 20);
      const hubMesh = new THREE.Mesh(hubGeo, hubMat);
      hubMesh.position.set(node.pos.x, 1.22, node.pos.z);
      hubMesh.receiveShadow = true;
      scene.add(hubMesh);
      walkableMeshes.push(hubMesh);
    });

    function isSafeGreenSpot(x, z, node, minRoadClearance = 1.85) {
      if (!isPointInPolygon2D(x, z, node.worldPoly)) return false;
      for (let i = 0; i < cityNodes.length; i++) {
        if (Math.hypot(x - cityNodes[i].pos.x, z - cityNodes[i].pos.z) < ROAD_NODE_RADIUS + 0.8) {
          return false;
        }
      }
      for (let i = 0; i < bridgeCorridors.length; i++) {
        const b = bridgeCorridors[i];
        if (distToSegment2D(x, z, b.ax, b.az, b.bx, b.bz) < minRoadClearance) {
          return false;
        }
      }
      for (let i = 0; i < placedProps.length; i++) {
        if (Math.hypot(x - placedProps[i].x, z - placedProps[i].z) < 1.1) {
          return false;
        }
      }
      return true;
    }

    function findGreenSpotForProp(node, startAngle, minRoadClearance = 1.85) {
      const radiiFactors = [0.45, 0.6, 0.35, 0.72, 0.25];
      for (let rIdx = 0; rIdx < radiiFactors.length; rIdx++) {
        const dist = node.avgRadius * radiiFactors[rIdx];
        for (let step = 0; step < 16; step++) {
          const ang = startAngle + (step * Math.PI * 2) / 16;
          const cx = node.pos.x + Math.cos(ang) * dist;
          const cz = node.pos.z + Math.sin(ang) * dist;
          if (isSafeGreenSpot(cx, cz, node, minRoadClearance)) {
            return { x: cx, z: cz };
          }
        }
      }
      return null;
    }

    cityNodes.forEach((node, idx) => {
      const treeSpot = findGreenSpotForProp(node, idx * 1.1, 1.9);
      if (treeSpot) {
        const tree = createTree(idx % 3 === 0);
        tree.position.set(treeSpot.x, 1.2, treeSpot.z);
        scene.add(tree);
        placedProps.push({ x: treeSpot.x, z: treeSpot.z });
      }

      if (node.avgRadius >= 1.7) {
        const benchSpot = findGreenSpotForProp(node, idx * 1.1 + 2.1, 1.85);
        if (benchSpot) {
          const bench = createBench();
          bench.position.set(benchSpot.x, 1.2, benchSpot.z);
          bench.lookAt(node.pos.x, 1.2, node.pos.z);
          scene.add(bench);
          placedProps.push({ x: benchSpot.x, z: benchSpot.z });
        }

        const lampSpot = findGreenSpotForProp(node, idx * 1.1 + 4.2, 1.75);
        if (lampSpot) {
          const lamp = createStreetLamp();
          lamp.position.set(lampSpot.x, 1.2, lampSpot.z);
          scene.add(lamp);
          placedProps.push({ x: lampSpot.x, z: lampSpot.z });
        }
      }
    });

    const npcShirts = [0xff6b6b, 0x4ecdc4, 0xffd166, 0x5c7cfa, 0xa29bfe, 0xff9f43, 0x26de81, 0xf78fb3];
    const npcHairs = [0x2d241e, 0x6f4e37, 0xd4a373, 0x1e272e, 0x8d5524, 0xb5651d];

    for (let i = 0; i < 24; i++) {
      const isCyclist = i % 2 === 0;
      const charObj = createCharacterModel({
        shirtColor: npcShirts[i % npcShirts.length],
        hairColor: npcHairs[(i * 3) % npcHairs.length],
        gender: i % 2 === 0 ? "male" : "female",
        hasBackpack: i % 2 === 1,
        hasPet: i % 4 === 0,
        isCyclist,
        petColor: i % 8 === 0 ? 0xf4a261 : 0xe9c46a,
        scale: 1.0
      });

      const startIdx = cityNodes.length > 0 ? (i % cityNodes.length) : 0;
      const neighbors = (cityNodes[startIdx] && cityNodes[startIdx].neighbors) || [];
      const targetIdx = neighbors.length > 0 ? neighbors[0] : ((startIdx + 1) % Math.max(1, cityNodes.length));

      if (cityNodes[startIdx]) {
        charObj.mesh.position.copy(cityNodes[startIdx].pos);
        charObj.mesh.position.y = 1.28;
      }
      scene.add(charObj.mesh);

      travelers.push({
        ...charObj,
        fromIdx: startIdx,
        toIdx: targetIdx,
        progress: Math.random(),
        speed: isCyclist ? 0.008 : 0.004,
        phase: Math.random() * Math.PI * 2
      });
    }
  } catch (err) {
    console.error("buildWorldScene error:", err);
  }

  function isOnRoad(x, z) {
    for (let i = 0; i < cityNodes.length; i++) {
      const node = cityNodes[i];
      if (Math.hypot(x - node.pos.x, z - node.pos.z) <= ROAD_NODE_RADIUS) {
        return true;
      }
    }
    for (let i = 0; i < bridgeCorridors.length; i++) {
      const b = bridgeCorridors[i];
      if (distToSegment2D(x, z, b.ax, b.az, b.bx, b.bz) <= b.halfWidth) {
        return true;
      }
    }
    return false;
  }

  function getNearestRoadCountyIndex(x, z) {
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < cityNodes.length; i++) {
      const d = Math.hypot(x - cityNodes[i].pos.x, z - cityNodes[i].pos.z);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function findCountyPathBFS(startIdx, goalIdx) {
    if (startIdx === -1 || goalIdx === -1) return null;
    if (startIdx === goalIdx) return [startIdx];

    const queue = [[startIdx]];
    const visited = new Set([startIdx]);

    while (queue.length > 0) {
      const path = queue.shift();
      const curr = path[path.length - 1];
      const neighbors = (cityNodes[curr] && cityNodes[curr].neighbors) || [];
      for (let i = 0; i < neighbors.length; i++) {
        const nxt = neighbors[i];
        if (visited.has(nxt)) continue;
        visited.add(nxt);
        const nextPath = path.concat(nxt);
        if (nxt === goalIdx) return nextPath;
        queue.push(nextPath);
      }
    }
    return null;
  }

  function planWalkWaypoints(curX, curZ, clickX, clickZ) {
    const offRoadClick = !isOnRoad(clickX, clickZ);
    if (offRoadClick) {
      return { waypoints: [], offRoadClick: true };
    }

    const startCounty = getNearestRoadCountyIndex(curX, curZ);
    const goalCounty = getNearestRoadCountyIndex(clickX, clickZ);

    if (startCounty === -1 || goalCounty === -1 || startCounty === goalCounty) {
      return {
        waypoints: [{ x: clickX, z: clickZ }],
        offRoadClick: false
      };
    }

    const countyPath = findCountyPathBFS(startCounty, goalCounty);
    if (!countyPath || countyPath.length <= 1) {
      return {
        waypoints: [{ x: clickX, z: clickZ }],
        offRoadClick: false
      };
    }

    const waypoints = [];
    for (let i = 1; i < countyPath.length; i++) {
      const node = cityNodes[countyPath[i]];
      if (node) waypoints.push({ x: node.pos.x, z: node.pos.z });
    }
    waypoints.push({ x: clickX, z: clickZ });

    return { waypoints, offRoadClick: false };
  }

  const stampPoints = [];
  const hollowGreenMat = new THREE.MeshBasicMaterial({
    color: 0x16a34a,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.92
  });
  const solidGreenMat = new THREE.MeshBasicMaterial({
    color: 0x22c55e,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.92
  });

  STAMP_QUIZ_DATA.forEach((q) => {
    const node = cityNodes.find((n) => n.name === q.county);
    if (!node) return;

    const sx = node.pos.x;
    const sz = node.pos.z;

    const group = new THREE.Group();
    group.position.set(sx, 1.31, sz);

    const hollowGeo = new THREE.RingGeometry(0.62, 0.95, 28);
    const hollowMesh = new THREE.Mesh(hollowGeo, hollowGreenMat);
    hollowMesh.rotation.x = -Math.PI / 2;
    group.add(hollowMesh);

    const solidGeo = new THREE.CircleGeometry(0.95, 28);
    const solidMesh = new THREE.Mesh(solidGeo, solidGreenMat);
    solidMesh.rotation.x = -Math.PI / 2;
    solidMesh.visible = false;
    group.add(solidMesh);

    scene.add(group);

    stampPoints.push({
      ...q,
      x: sx,
      z: sz,
      group,
      hollowMesh,
      solidMesh,
      solved: false,
      wrong: false
    });
  });

  function markCheckpointSolved(checkpointId) {
    const cp = stampPoints.find((p) => p.id === checkpointId);
    if (!cp) return;
    cp.solved = true;
    cp.wrong = false;
    if (cp.hollowMesh) cp.hollowMesh.visible = false;
    if (cp.solidMesh) cp.solidMesh.visible = true;
  }

  return {
    cityNodes,
    walkableMeshes,
    stampPoints,
    markCheckpointSolved,
    isOnRoad,
    planWalkWaypoints,
    createCharacterModel,
    updateTravelers: function (time) {
      travelers.forEach((t) => {
        if (!cityNodes[t.fromIdx] || !cityNodes[t.toIdx]) return;
        t.progress += t.speed;
        if (t.progress >= 1) {
          t.progress = 0;
          const prevIdx = t.fromIdx;
          t.fromIdx = t.toIdx;
          const options = cityNodes[t.fromIdx].neighbors || [];
          const nextChoices = options.filter((n) => n !== prevIdx);
          if (nextChoices.length > 0) {
            t.toIdx = nextChoices[Math.floor(Math.random() * nextChoices.length)];
          } else if (options.length > 0) {
            t.toIdx = options[0];
          }
        }

        const startPos = cityNodes[t.fromIdx].pos;
        const endPos = cityNodes[t.toIdx].pos;
        t.mesh.position.lerpVectors(startPos, endPos, t.progress);
        t.mesh.position.y = 1.28;
        t.mesh.lookAt(endPos.x, t.mesh.position.y, endPos.z);

        const swingAngle = t.isCyclist
          ? Math.sin(time * 12 + t.phase) * 0.25
          : Math.sin(time * 9 + t.phase) * 0.65;

        t.leftLegPivot.rotation.x = swingAngle;
        t.rightLegPivot.rotation.x = -swingAngle;
        t.leftArmPivot.rotation.x = -swingAngle * 0.85;
        t.rightArmPivot.rotation.x = swingAngle * 0.85;

        if (t.petGroup) {
          t.petGroup.position.y = Math.abs(Math.sin(time * 12 + t.phase)) * 0.08;
        }
      });
    }
  };
}
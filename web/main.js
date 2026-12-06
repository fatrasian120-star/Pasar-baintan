import * as THREE from './lib/three.module.js';
import {
  Pen, saranjanaFront, OUTFITS,
  fxQuestion, fxCross, fxSoundWave, fxSparkle,
} from './toon.js';
import {
  shotAt, camAt, dofAt, lightFor, worldAt, actorsAt, fxAt, wordAt,
} from './story.js';

const W = 1080, H = 1920;
const canvasEl = document.getElementById('c') || Object.assign(document.body.appendChild(document.createElement('canvas')), { id: 'c' });
const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

// ---------- rich 512x512 procedural painted textures ----------
const makeTex = (w, h, fn, repX = 1, repY = 1) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); fn(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repX, repY);
  return t;
};

const woodTex = makeTex(512, 512, (g, w, h) => {
  g.fillStyle = '#6b4226'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 64) {
    g.fillStyle = (y / 64) % 2 ? '#5e3920' : '#784b2c';
    g.fillRect(0, y, w, 60);
    g.fillStyle = 'rgba(255,220,175,0.14)'; g.fillRect(0, y, w, 4);
    g.fillStyle = '#2b1608'; g.fillRect(0, y + 59, w, 5);
  }
  for (let i = 0; i < 140; i++) {
    g.fillStyle = i % 2 ? 'rgba(30,15,5,0.22)' : 'rgba(180,120,70,0.12)';
    g.fillRect(Math.random() * w, Math.random() * h, 40 + Math.random() * 80, 2);
  }
});

const skyscraperTex = makeTex(512, 512, (g, w, h) => {
  g.fillStyle = '#182438'; g.fillRect(0, 0, w, h);
  // Sleek futuristic vertical ribs
  for (let x = 0; x < w; x += 32) {
    g.fillStyle = '#243654'; g.fillRect(x, 0, 6, h);
  }
  // Glowing golden-amber & cyan high-tech city windows
  for (let y = 16; y < h - 16; y += 28) {
    for (let x = 10; x < w - 10; x += 32) {
      const r = Math.sin(x * 1.7 + y * 2.3);
      if (r > -0.35) {
        g.fillStyle = r > 0.55 ? '#ffe699' : r > 0.1 ? '#ffca57' : '#6be8ff';
        g.fillRect(x, y, 16, 16);
      } else {
        g.fillStyle = '#101826';
        g.fillRect(x, y, 16, 16);
      }
    }
  }
});

const hillRockTex = makeTex(512, 512, (g, w, h) => {
  g.fillStyle = '#2d4f38'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 450; i++) {
    g.fillStyle = i % 3 === 0 ? '#213b29' : i % 3 === 1 ? '#3a6648' : '#35483a';
    g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 6 + Math.random() * 18, 0, Math.PI * 2); g.fill();
  }
});

const palaceStoneTex = makeTex(512, 512, (g, w, h) => {
  g.fillStyle = '#c49b45'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 48) {
    for (let x = 0; x < w; x += 64) {
      const off = ((y / 48) % 2) * 32;
      g.fillStyle = ((x + y) % 96 === 0) ? '#b08835' : '#d6ad54';
      g.fillRect((x + off) % w, y, 60, 44);
      g.strokeStyle = '#6e5019'; g.lineWidth = 3;
      g.strokeRect((x + off) % w, y, 60, 44);
    }
  }
});

const bookshelfTex = makeTex(512, 512, (g, w, h) => {
  g.fillStyle = '#4a2b18'; g.fillRect(0, 0, w, h);
  const cols = ['#8c2d2d', '#2b5876', '#3d6b47', '#a67c37', '#5c3c6e'];
  for (let y = 16; y < h - 32; y += 96) {
    g.fillStyle = '#2e1a0e'; g.fillRect(0, y + 74, w, 12);
    for (let x = 14; x < w - 20; x += 26) {
      const bh = 54 + (x % 18);
      g.fillStyle = cols[(x + y) % cols.length];
      g.fillRect(x, y + 74 - bh, 22, bh);
      g.fillStyle = '#e8c468'; g.fillRect(x + 3, y + 74 - bh + 10, 16, 4);
    }
  }
});

const map1845Tex = (() => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 768;
  const g = c.getContext('2d');
  // Antique parchment
  g.fillStyle = '#ead5a7'; g.fillRect(0, 0, 1024, 768);
  for (let i = 0; i < 600; i++) {
    g.fillStyle = i % 2 ? 'rgba(155,115,60,0.12)' : 'rgba(255,248,225,0.18)';
    g.beginPath(); g.arc(Math.random() * 1024, Math.random() * 768, 4 + Math.random() * 24, 0, Math.PI * 2); g.fill();
  }
  g.strokeStyle = '#5c3a1e'; g.lineWidth = 10; g.strokeRect(24, 24, 976, 720);
  g.lineWidth = 3; g.strokeRect(40, 40, 944, 688);
  // Coastline of Pulau Laut & Borneo
  g.fillStyle = '#d4b882'; g.strokeStyle = '#4a2e16'; g.lineWidth = 4;
  g.beginPath();
  g.moveTo(140, 120); g.bezierCurveTo(320, 160, 380, 420, 260, 620);
  g.lineTo(140, 620); g.closePath(); g.fill(); g.stroke();
  // Pulau Laut island
  g.beginPath();
  g.moveTo(460, 200); g.bezierCurveTo(640, 180, 740, 320, 690, 560);
  g.bezierCurveTo(580, 640, 420, 520, 460, 200); g.closePath(); g.fill(); g.stroke();
  // Compass rose
  g.strokeStyle = '#6b4226'; g.lineWidth = 3;
  g.beginPath(); g.arc(850, 170, 62, 0, Math.PI * 2); g.stroke();
  for (let a = 0; a < 8; a++) {
    const ang = (a * Math.PI) / 4;
    g.beginPath(); g.moveTo(850, 170);
    g.lineTo(850 + Math.cos(ang) * 58, 170 + Math.sin(ang) * 58); g.stroke();
  }
  // Crisp readable historical labels!
  g.fillStyle = '#2b180b'; g.textAlign = 'center';
  g.font = 'bold 36px serif'; g.fillText('KAART VAN BORNEO — 1845', 512, 95);
  g.font = 'italic 26px serif'; g.fillText('Salomon Muller & Isaac Dornseiffen', 512, 135);
  g.font = 'bold 34px serif'; g.fillText('PULAU LAUT', 560, 310);
  // Highlighted SARANJANA marker + red circle clearly centered in lower-mid!
  g.strokeStyle = '#b82525'; g.lineWidth = 7;
  g.beginPath(); g.arc(560, 460, 62, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#b82525'; g.font = 'bold 50px serif'; g.fillText('SARANJANA', 560, 565);
  // Red wax seal
  g.fillStyle = '#9e1c1c'; g.beginPath(); g.arc(860, 610, 44, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#630e0e'; g.lineWidth = 4; g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();

const mistTex = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 64, 14, 128, 64, 122);
  gr.addColorStop(0, 'rgba(225,238,255,0.88)');
  gr.addColorStop(0.5, 'rgba(195,218,248,0.48)');
  gr.addColorStop(1, 'rgba(170,200,238,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();

const texSign = (text, bg = '#151c2e', fg = '#ffd97d') => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(8, 8, 496, 112);
  g.fillStyle = fg; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 66);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

const cloudTex = () => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [x, y, rx, ry] of [[80, 74, 52, 28], [130, 58, 62, 36], [178, 76, 48, 26]]) {
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0c152b');
scene.fog = new THREE.Fog('#1b294a', 25, 220);

const camera = new THREE.PerspectiveCamera(40, W / H, 0.25, 1100);
camera.position.set(0, 2.5, 10);

const rampTex = new THREE.DataTexture(new Uint8Array([135, 255]), 2, 1, THREE.RedFormat);
rampTex.minFilter = rampTex.magFilter = THREE.NearestFilter; rampTex.needsUpdate = true;

const toon = (col, map = null, opts = {}) => {
  const m = new THREE.MeshToonMaterial({ color: col, gradientMap: rampTex, ...opts });
  if (map) { m.map = map; m.needsUpdate = true; }
  return m;
};

const add = (parent, geo, mat, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], cast = true) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.scale.set(sx, sy, sz);
  m.castShadow = cast; m.receiveShadow = true;
  if (parent) parent.add(m);
  return m;
};

const tbox = (parent, [w, h, d], mat, pos, rot = [0, 0, 0], cast = true) => {
  const g = new THREE.BoxGeometry(w, h, d);
  const uv = g.attributes.uv, p = g.attributes.position;
  for (let i = 0; i < uv.count; i++) {
    const nx = Math.abs(g.attributes.normal.getX(i)), ny = Math.abs(g.attributes.normal.getY(i));
    const px = p.getX(i), py = p.getY(i), pz = p.getZ(i);
    if (nx > 0.5) uv.setXY(i, pz * 0.5 + 0.5, py * 0.5 + 0.5);
    else if (ny > 0.5) uv.setXY(i, px * 0.5 + 0.5, pz * 0.5 + 0.5);
    else uv.setXY(i, px * 0.5 + 0.5, py * 0.5 + 0.5);
  }
  return add(parent, g, mat, pos, rot, [1, 1, 1], cast);
};

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD;
    void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0);
    vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD;
    void main(){ vec3 n = normalize(vN) * 0.5 + 0.5; gl_FragColor = vec4(n, vD); }`,
});
const ndCardMat = (tex) => new THREE.ShaderMaterial({
  uniforms: { map: { value: tex } },
  transparent: false, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vUv; varying float vD;
    void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD;
    void main(){ if (texture2D(map, vUv).a < 0.45) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, vD); }`,
});
const waterNdMat = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor = vec4(0.5, 0.99, 0.5, vD); }`,
});

const noInk = [], cardList = [], waterList = [];
const markNoInk = (m) => { noInk.push(m); return m; };

// ---------- sky ----------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  uniforms: {
    top: { value: new THREE.Color('#090f24') }, hor: { value: new THREE.Color('#273963') },
    sunDir: { value: new THREE.Vector3(0.2, 0.4, -0.8) }, sunCol: { value: new THREE.Color('#ffe8a3') }, sunSize: { value: 0.0 },
  },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vD;
    void main(){ float h = clamp(vD.y * 1.4, 0.0, 1.0); vec3 col = mix(hor, top, pow(h, 0.65));
    if (sunSize > 0.0001) { float s = smoothstep(sunSize, sunSize * 0.45, length(vD - normalize(sunDir))); col = mix(col, sunCol, s); }
    gl_FragColor = vec4(col, 1.0); }`,
});
scene.add(markNoInk(new THREE.Mesh(new THREE.SphereGeometry(750, 24, 16), skyMat)));

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#5c73ad', '#1d2438', 0.95); scene.add(hemi);
const sun = new THREE.DirectionalLight('#b5cbff', 1.6);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0005;
sun.shadow.camera.near = 2; sun.shadow.camera.far = 160;
scene.add(sun); scene.add(sun.target);

const boatLight = new THREE.PointLight('#ffb84d', 2.4, 16, 1.4);
scene.add(boatLight);
const cityGlowLight = new THREE.PointLight('#ffd269', 0, 80, 1.1);
cityGlowLight.position.set(0, 14, -36);
scene.add(cityGlowLight);
const archiveLight = new THREE.PointLight('#ffbb66', 3.2, 16, 1.4);
archiveLight.position.set(-26, 2.8, -0.8);
scene.add(archiveLight);

// ---------- Kalimantan Sea & Pulau Laut Coastline ----------
const waterUniforms = {
  uTime: { value: 0 },
  uDeep: { value: new THREE.Color('#0c1e38') },
  uShal: { value: new THREE.Color('#204870') },
  uGlint: { value: new THREE.Color('#ffd97d') },
  uCityGlow: { value: 1.0 },
};
const waterMat = new THREE.ShaderMaterial({
  uniforms: waterUniforms,
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform float uTime, uCityGlow; uniform vec3 uDeep, uShal, uGlint; varying vec3 vW;
    void main(){
      float w1 = sin(vW.x * 0.55 + uTime * 1.6) * cos(vW.z * 0.5 - uTime * 1.3);
      float w2 = sin((vW.x - vW.z) * 1.1 - uTime * 2.1);
      float shore = clamp((vW.z + 60.0) / 80.0, 0.0, 1.0);
      vec3 col = mix(uDeep, uShal, shore * 0.55 + 0.14 * w1);
      // Golden city reflection shimmer along center bay!
      float refl = exp(-abs(vW.x) * 0.065) * smoothstep(-50.0, -4.0, vW.z) * uCityGlow;
      float reflCyan = exp(-abs(vW.x - 4.0) * 0.09) * smoothstep(-48.0, -8.0, vW.z) * uCityGlow * 0.45;
      float gl = pow(max(0.0, 0.5 + 0.5 * w2), 5.0);
      col += uGlint * (refl * (0.4 + 0.7 * gl) + gl * 0.16);
      col += vec3(0.42, 0.91, 1.0) * reflCyan * (0.3 + 0.7 * gl);
      gl_FragColor = vec4(col, 1.0);
    }`,
});
const sea = new THREE.Mesh(new THREE.PlaneGeometry(520, 320), waterMat);
sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.05, -60);
sea.receiveShadow = true;
scene.add(sea); waterList.push(sea);

// Pulau Laut Coastline (empty hills & sandy beach at z = -22..-80)
const hillMat = toon('#2f573d', hillRockTex);
const sandMat = toon('#d9c59c');
add(scene, new THREE.BoxGeometry(240, 0.35, 16), sandMat, [0, -0.1, -24], [0, 0, 0], [1, 1, 1], false);
for (const [hx, hz, rx, ry, rz] of [
  [-42, -48, 28, 12, 22], [0, -72, 38, 15, 24], [44, -50, 30, 13, 22],
  [-82, -62, 34, 14, 24], [85, -64, 34, 14, 24],
  [-60, -115, 52, 22, 34], [55, -125, 56, 24, 36], [0, -145, 70, 26, 40],
]) {
  add(scene, new THREE.SphereGeometry(1, 20, 12), hillMat, [hx, -0.8, hz], [0, 0, 0], [rx, ry, rz], false);
}

// Coastal sign "PULAU LAUT - KOTABARU" on beach
const kotaSign = new THREE.Group(); kotaSign.position.set(-7.5, 0, -18.5);
tbox(kotaSign, [0.2, 2.2, 0.2], toon('#5c3a21', woodTex), [-1.6, 1.1, 0]);
tbox(kotaSign, [0.2, 2.2, 0.2], toon('#5c3a21', woodTex), [1.6, 1.1, 0]);
const ksPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(3.4, 0.85),
  new THREE.MeshBasicMaterial({ map: texSign('PULAU LAUT - KOTABARU', '#1e2c42', '#ffe394') })
);
ksPlane.position.set(0, 1.9, 0.12);
kotaSign.add(markNoInk(ksPlane));
scene.add(kotaSign);
const palmTrunkMat = toon('#6b4c32');
const palmLeafMat = toon('#3a6e32');
for (const [px, pz, sc] of [[-10.2, -19.8, 0.92], [-4.8, -20.0, 0.96], [14, -22, 1.0], [-20, -23, 0.9]]) {
  const pg = new THREE.Group(); pg.position.set(px, 0, pz); pg.scale.setScalar(sc);
  for (let i = 0; i < 5; i++) add(pg, new THREE.CylinderGeometry(0.15, 0.2, 1.1, 8), palmTrunkMat, [i * 0.08, 0.5 + i, 0], [0, 0, -0.08]);
  for (let k = 0; k < 6; k++) {
    const fg = new THREE.Group(); fg.position.set(0.32, 5.2, 0); fg.rotation.y = (k / 6) * Math.PI * 2;
    add(pg, new THREE.BoxGeometry(0.45, 0.08, 1.8), palmLeafMat, [0.32, 5.2, 0], [0.2, (k / 6) * Math.PI * 2, 0]);
  }
  scene.add(pg);
}
const bushMat = toon('#3b7338');
for (const [bx, bz, bs] of [[-9.6, -18.8, 0.65], [-5.4, -18.9, 0.6], [-8.8, -21.0, 0.85], [-6.2, -21.2, 0.9]]) {
  add(scene, new THREE.SphereGeometry(bs, 12, 8), bushMat, [bx, bs * 0.55, bz]);
}
for (const [rx, rz, rs] of [[-10.5, -19.5, 0.7], [-4.8, -19.8, 0.55], [4.5, -20.5, 0.8]]) {
  add(scene, new THREE.DodecahedronGeometry(rs), toon('#5a626a'), [rx, rs * 0.4, rz]);
}

// ---------- SET 1: THE PHANTOM GOLDEN CITY OF SARANJANA (cityGrp) ----------
const cityGrp = new THREE.Group();
scene.add(cityGrp);

const towerMat = new THREE.MeshBasicMaterial({ map: skyscraperTex });
const goldTrimMat = new THREE.MeshBasicMaterial({ color: '#ffd97d' });
const roadMat = toon('#242b38');

// Grand elevated coastal boulevard
tbox(cityGrp, [42, 0.5, 36], roadMat, [0, 0.25, -40]);
// 18 Towering illuminated futuristic skyscrapers with stepped spires!
const towers = [
  [-15, -34, 3.8, 18, 3.8], [-9.5, -31, 4.2, 24, 4.2], [-3.8, -33, 3.6, 21, 3.6],
  [3.8, -33, 3.8, 22, 3.8],   [9.5, -31, 4.4, 26, 4.2],  [15, -34, 3.8, 19, 3.8],
  [-12, -42, 4.5, 30, 4.5],  [-4.5, -44, 5.2, 38, 5.0], [4.5, -44, 5.0, 36, 5.0],
  [12, -42, 4.5, 29, 4.5],   [0, -52, 6.2, 46, 6.2],    [-19, -46, 4.2, 25, 4.2],
  [19, -46, 4.2, 25, 4.2],   [-8, -54, 4.4, 32, 4.4],   [8, -54, 4.4, 33, 4.4],
  [-25, -42, 4.5, 28, 4.5], [25, -42, 4.5, 28, 4.5], [-15, -60, 5.2, 42, 5.2], [15, -60, 5.2, 42, 5.2],
  [0, -65, 7.0, 54, 7.0],
];
for (const [tx, tz, tw, th, td] of towers) {
  add(cityGrp, new THREE.BoxGeometry(tw, th, td), towerMat, [tx, th / 2, tz], [0, 0, 0], [1, 1, 1], false);
  // Stepped crown & glowing spire
  add(cityGrp, new THREE.BoxGeometry(tw * 0.68, th * 0.14, td * 0.68), towerMat, [tx, th + th * 0.07, tz], [0, 0, 0], [1, 1, 1], false);
  add(cityGrp, new THREE.CylinderGeometry(0.08, 0.25, 4.5, 8), goldTrimMat, [tx, th * 1.14 + 2.2, tz], [0, 0, 0], [1, 1, 1], false);
}
// Animated glowing light-vehicles gliding along Saranjana boulevard & skybridges!
const cityTraffic = [];
const trafGold = new THREE.MeshBasicMaterial({ color: '#fff099' });
const trafCyan = new THREE.MeshBasicMaterial({ color: '#7ae8ff' });
for (let i = 0; i < 8; i++) {
  const isHigh = i >= 4;
  const tm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.32, 0.45), i % 2 ? trafGold : trafCyan);
  tm.userData = { y: isHigh ? 16.6 : 1.0, z: isHigh ? -44 : -26 - i * 4.5, dir: i % 2 ? 1 : -1, spd: 0.25 + (i % 3) * 0.08, ph: i * 5 };
  cityGrp.add(markNoInk(tm));
  cityTraffic.push(tm);
}

// Pulsing rooftop beacon lights atop tallest Saranjana towers
const beacons = [];
const beaconMat = new THREE.MeshBasicMaterial({ color: '#ffea85' });
for (const [bx, by, bz, ph] of [[0, 62.5, -65, 0], [0, 52.8, -52, 1.1], [-15, 48.0, -60, 2.2], [15, 48.0, -60, 3.3]]) {
  const bm = new THREE.Mesh(new THREE.SphereGeometry(0.65, 10, 8), beaconMat);
  bm.position.set(bx, by, bz); bm.userData = { ph };
  cityGrp.add(markNoInk(bm)); beacons.push(bm);
}

// Glowing phantom boats gliding in the bay in front of Saranjana boulevard
const bayBoats = [];
for (let i = 0; i < 3; i++) {
  const bg = new THREE.Group();
  add(bg, new THREE.BoxGeometry(1.8, 0.35, 0.7), toon('#ffd97d'), [0, 0.15, 0]);
  add(bg, new THREE.SphereGeometry(0.25, 8, 6), new THREE.MeshBasicMaterial({ color: '#7ae8ff' }), [0, 0.45, 0], [0, 0, 0], [1, 1, 1], false);
  bg.userData = { z0: -16 - i * 2.5, dir: i % 2 ? 1 : -1, ph: i * 9 };
  cityGrp.add(markNoInk(bg)); bayBoats.push(bg);
}

// Dimensional vanish ripple ring at GERBANG SARANJANA
const vanishRingMat = new THREE.MeshBasicMaterial({ color: '#ffe58f', transparent: true, opacity: 0, side: THREE.DoubleSide });
const vanishRing = new THREE.Mesh(new THREE.RingGeometry(2.5, 3.3, 32), vanishRingMat);
vanishRing.position.set(0, 4.5, -20);
scene.add(markNoInk(vanishRing));

// Sweeping golden searchlight beams above Saranjana skyline
const skyBeams = [];
const beamMat = new THREE.MeshBasicMaterial({ color: '#ffe89e', transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
for (const [bx, by, bz, ph] of [[-9.5, 28, -31, 0], [9.5, 30, -31, 1.5], [0, 48, -52, 3.0]]) {
  const bm = new THREE.Mesh(new THREE.ConeGeometry(4.5, 32, 12, 1, true), beamMat);
  bm.position.set(bx, by + 16, bz); bm.rotation.x = Math.PI;
  bm.userData = { ph };
  cityGrp.add(markNoInk(bm)); skyBeams.push(bm);
}

// Glowing skybridges connecting central towers
for (const sy of [16, 25]) {
  add(cityGrp, new THREE.BoxGeometry(9.0, 0.9, 1.6), goldTrimMat, [0, sy, -44], [0, 0, 0], [1, 1, 1], false);
}
// 10 Glowing boulevard streetlamps along central avenue
for (let lz = -24; lz >= -44; lz -= 5) {
  for (const lx of [-2.4, 2.4]) {
    add(cityGrp, new THREE.CylinderGeometry(0.08, 0.1, 3.2, 8), toon('#3a4559'), [lx, 1.8, lz], [0, 0, 0], [1, 1, 1], false);
    const bulb = add(cityGrp, new THREE.SphereGeometry(0.28, 10, 8), goldTrimMat, [lx, 3.45, lz], [0, 0, 0], [1, 1, 1], false);
    markNoInk(bulb);
  }
}

// Monumental Glowing Golden Archway Gate ("SARANJANA") at shoreline entrance (z = -21)
const gateGrp = new THREE.Group();
gateGrp.position.set(0, 0, -21);
add(gateGrp, new THREE.BoxGeometry(1.1, 9.2, 1.1), toon('#2c3a52'), [-3.4, 4.6, 0]);
add(gateGrp, new THREE.BoxGeometry(1.1, 9.2, 1.1), toon('#2c3a52'), [3.4, 4.6, 0]);
add(gateGrp, new THREE.BoxGeometry(8.4, 1.6, 1.4), goldTrimMat, [0, 8.9, 0]);
const gateSign = new THREE.Mesh(
  new THREE.PlaneGeometry(6.4, 1.15),
  new THREE.MeshBasicMaterial({ map: texSign('GERBANG SARANJANA', '#151c2e', '#ffd97d') })
);
gateSign.position.set(0, 8.9, 0.75);
gateGrp.add(markNoInk(gateSign));
cityGrp.add(gateGrp);

// ---------- Sunken Ancient Kingdom Spires (for Shot 10 theory) ----------
const kingdomGrp = new THREE.Group();
scene.add(kingdomGrp);
const stoneGoldMat = toon('#cfa34a', palaceStoneTex);
for (const [kx, kz, kw, kh] of [[-5, -26, 2.6, 7.5], [0, -28, 3.4, 10.5], [5, -26, 2.6, 7.5], [-2.5, -23, 2.0, 5.5], [2.5, -23, 2.0, 5.5]]) {
  add(kingdomGrp, new THREE.BoxGeometry(kw, kh, kw), stoneGoldMat, [kx, kh / 2, kz]);
  add(kingdomGrp, new THREE.ConeGeometry(kw * 0.72, 2.8, 4), stoneGoldMat, [kx, kh + 1.4, kz], [0, Math.PI / 4, 0]);
}

// ---------- Sailing Wooden Ship (boatGrp - curved hull, sails, rigging & helm!) ----------
const boatGrp = new THREE.Group();
scene.add(boatGrp);
const hullMat = toon('#9c442b', woodTex);
const deckMat = toon('#c78d52', woodTex);
const trimGold = toon('#e8b84b');
const sailTex = makeTex(256, 256, (g, w, h) => {
  for (let x = 0; x < w; x += 64) {
    g.fillStyle = (x / 64) % 2 ? '#d94534' : '#f7f2e8';
    g.fillRect(x, 0, 64, h);
  }
});
const sailMat = toon('#ffffff', sailTex, { side: THREE.DoubleSide });

// Curved ship hull via ExtrudeGeometry
const hullShape = new THREE.Shape();
hullShape.moveTo(0, -3.8);
hullShape.quadraticCurveTo(1.55, -2.0, 1.45, 1.8);
hullShape.lineTo(1.1, 3.2);
hullShape.lineTo(-1.1, 3.2);
hullShape.lineTo(-1.45, 1.8);
hullShape.quadraticCurveTo(-1.55, -2.0, 0, -3.8);
const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 0.95, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 2 });
hullGeo.rotateX(Math.PI / 2);
add(boatGrp, hullGeo, hullMat, [0, 0.72, 0]);
add(boatGrp, hullGeo, deckMat, [0, 0.78, 0], [0, 0, 0], [0.92, 0.12, 0.94]);

// Brass portholes along hull sides
for (const side of [-1, 1]) {
  for (const pz of [-1.2, 0.2, 1.6]) {
    add(boatGrp, new THREE.TorusGeometry(0.18, 0.05, 8, 14), trimGold, [side * 1.42, 0.42, pz], [0, Math.PI / 2, 0]);
    add(boatGrp, new THREE.CircleGeometry(0.15, 12), toon('#7ae8ff'), [side * 1.43, 0.42, pz], [0, side > 0 ? Math.PI / 2 : -Math.PI / 2, 0]);
  }
  // Wooden railings
  tbox(boatGrp, [0.1, 0.42, 4.4], deckMat, [side * 1.32, 0.98, 0.2]);
}
// Rear cabin + Ship's Steering Wheel (Helm)
tbox(boatGrp, [2.0, 1.05, 1.6], hullMat, [0, 1.22, 2.1]);
add(boatGrp, new THREE.CylinderGeometry(0.06, 0.08, 0.95, 8), deckMat, [0.65, 1.15, 0.7]);
const helmGrp = new THREE.Group(); helmGrp.position.set(0.65, 1.55, 0.62);
add(helmGrp, new THREE.TorusGeometry(0.38, 0.045, 8, 16), deckMat, [0, 0, 0]);
for (let a = 0; a < 4; a++) {
  add(helmGrp, new THREE.CylinderGeometry(0.025, 0.025, 0.88, 6), deckMat, [0, 0, 0], [0, 0, (a * Math.PI) / 4]);
}
boatGrp.add(helmGrp);

// Tall mast + striped billowing cloth sail + rigging ropes!
add(boatGrp, new THREE.CylinderGeometry(0.09, 0.13, 5.2, 10), deckMat, [0, 3.2, -0.8]);
add(boatGrp, new THREE.CylinderGeometry(0.05, 0.05, 3.2, 8), deckMat, [0, 4.2, -0.8], [0, 0, Math.PI / 2]);
const sailMesh = add(boatGrp, new THREE.PlaneGeometry(2.8, 2.2, 8, 4), sailMat, [0, 3.1, -0.92], [0.12, 0, 0]);
for (const side of [-1, 1]) {
  add(boatGrp, new THREE.CylinderGeometry(0.02, 0.02, 4.4, 6), toon('#261d14'), [side * 0.7, 2.8, -0.8], [0, 0, side * 0.28]);
}
// Bowsprit + amber lantern
add(boatGrp, new THREE.CylinderGeometry(0.05, 0.09, 2.4, 8), deckMat, [0, 1.15, -3.9], [Math.PI / 2 - 0.25, 0, 0]);
const bowLantern = add(boatGrp, new THREE.SphereGeometry(0.24, 12, 8), goldTrimMat, [0, 1.65, -4.6], [0, 0, 0], [1, 1.2, 1], false);
markNoInk(bowLantern);

// Foreground 3D Brass Compass prop on rail (visible in Shot 2 like Ref-5.mp4!)
const fgCompass = new THREE.Group();
fgCompass.position.set(0.85, 1.35, 1.9);
add(fgCompass, new THREE.CylinderGeometry(0.32, 0.34, 0.1, 18), trimGold, [0, 0, 0], [Math.PI / 2 - 0.3, 0.2, 0]);
add(fgCompass, new THREE.CylinderGeometry(0.26, 0.26, 0.11, 18), toon('#fff8e6'), [0, 0, 0], [Math.PI / 2 - 0.3, 0.2, 0]);
const compassNeedle = add(fgCompass, new THREE.BoxGeometry(0.06, 0.04, 0.42), toon('#d92b2b'), [0, 0.04, 0.05], [Math.PI / 2 - 0.3, 0.2, 0]);
boatGrp.add(fgCompass);

// ---------- SET 2: Coastal Pier (x = +26, z = 0) ----------
const pierGrp = new THREE.Group(); pierGrp.position.set(26, 0, 0);
tbox(pierGrp, [3.6, 0.25, 8.5], hullMat, [0, 0.45, -1.5]);
for (const [px, pz] of [[-1.5, -5.2], [1.5, -5.2], [-1.5, -1.5], [1.5, -1.5], [-1.5, 2.0], [1.5, 2.0]]) {
  tbox(pierGrp, [0.28, 1.2, 0.28], hullMat, [px, 0.45, pz]);
}
const pierLantern = add(pierGrp, new THREE.SphereGeometry(0.2, 10, 8), goldTrimMat, [1.5, 1.25, -5.2], [0, 0, 0], [1, 1.2, 1], false);
markNoInk(pierLantern);
scene.add(pierGrp);

// ---------- SET 3: 19th-Century Archive Study (x = -26, z = 0) ----------
const archGrp = new THREE.Group(); archGrp.position.set(-26, 0, 0);
tbox(archGrp, [10.0, 0.3, 8.0], hullMat, [0, 0.1, -1.0]);
tbox(archGrp, [10.0, 4.6, 0.28], toon('#5c3822', bookshelfTex), [0, 2.4, -4.5]);
// Heavy Oak Map Table + Tilted Antique 1845 Map!
tbox(archGrp, [3.6, 0.14, 2.5], hullMat, [0, 1.05, -1.2]);
for (const [lx, lz] of [[-1.5, -2.2], [1.5, -2.2], [-1.5, -0.2], [1.5, -0.2]]) {
  tbox(archGrp, [0.18, 1.0, 0.18], hullMat, [lx, 0.5, lz]);
}
const mapMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(1.75, 1.32),
  new THREE.MeshBasicMaterial({ map: map1845Tex })
);
mapMesh.position.set(-0.42, 1.30, -1.02);
mapMesh.rotation.x = -Math.PI / 2 + 0.44;
archGrp.add(markNoInk(mapMesh));
const archMag = new THREE.Group(); archMag.position.set(-0.35, 1.58, -0.78);
add(archMag, new THREE.TorusGeometry(0.28, 0.045, 8, 18), trimGold, [0, 0, 0], [Math.PI / 2 - 0.4, 0, 0]);
add(archMag, new THREE.CylinderGeometry(0.035, 0.04, 0.42, 8), hullMat, [0.28, -0.15, 0.22], [0, 0, 0.7]);
archGrp.add(archMag);
// Brass Globe & Stacked Books on table corner
add(archGrp, new THREE.SphereGeometry(0.28, 14, 10), toon('#6ca69e'), [-1.4, 1.48, -1.9]);
add(archGrp, new THREE.CylinderGeometry(0.05, 0.2, 0.15, 12), goldTrimMat, [-1.4, 1.18, -1.9]);
tbox(archGrp, [0.45, 0.25, 0.35], toon('#8c2d2d'), [1.35, 1.25, -1.9]);
// Brass candlestick + flickering flame + rolled antique parchment scrolls on archive table!
add(archGrp, new THREE.CylinderGeometry(0.06, 0.14, 0.18, 12), trimGold, [0.85, 1.22, -0.55]);
add(archGrp, new THREE.CylinderGeometry(0.04, 0.04, 0.24, 10), toon('#fff4d9'), [0.85, 1.4, -0.55]);
const candleFlame = add(archGrp, new THREE.SphereGeometry(0.07, 8, 8), new THREE.MeshBasicMaterial({ color: '#ffcb52' }), [0.85, 1.56, -0.55], [0, 0, 0], [0.7, 1.4, 0.7], false);
markNoInk(candleFlame);
// 2 Rolled parchment scrolls tied with red ribbon
for (const [sx, sz, ry] of [[0.95, -1.25, 0.3], [1.12, -1.42, -0.2]]) {
  add(archGrp, new THREE.CylinderGeometry(0.08, 0.08, 0.7, 12), toon('#ebd4a2'), [sx, 1.2, sz], [Math.PI / 2, 0, ry]);
  add(archGrp, new THREE.CylinderGeometry(0.085, 0.085, 0.08, 12), toon('#b82525'), [sx, 1.2, sz], [Math.PI / 2, 0, ry]);
}
scene.add(archGrp);

// Lush multi-lobe tropical hill trees placed along flanks (clear of central GERBANG SARANJANA!)
const hillTreeMat = toon('#3f7a3e');
const trunkMat2 = toon('#6b4c32');
for (const [tx, ty, tz, sc] of [
  [-26, 2.2, -32, 1.1], [-22, 2.8, -36, 1.2], [-18, 2.4, -33, 1.0],
  [-12, 3.6, -42, 1.15], [-7.5, 4.2, -45, 1.25], [-4.5, 3.8, -44, 1.05],
  [18, 2.5, -33, 1.05], [22, 2.9, -36, 1.2], [27, 2.2, -32, 1.1],
]) {
  const tg = new THREE.Group(); tg.position.set(tx, ty, tz); tg.scale.setScalar(sc);
  add(tg, new THREE.CylinderGeometry(0.22, 0.3, 2.2, 7), trunkMat2, [0, 1.1, 0]);
  for (const [ox, oy, oz, r] of [[0, 2.8, 0, 1.4], [-0.8, 2.3, 0.3, 1.05], [0.8, 2.4, -0.3, 1.05]]) {
    add(tg, new THREE.SphereGeometry(r, 10, 8), hillTreeMat, [ox, oy, oz]);
  }
  scene.add(tg);
}
for (const [hx, hz] of [[-16, -26], [16, -26], [22, -28]]) {
  tbox(scene, [2.2, 1.3, 1.8], toon('#8c5a32'), [hx, 0.65, hz]);
  add(scene, new THREE.ConeGeometry(1.8, 1.1, 4), toon('#a8442a'), [hx, 1.85, hz], [0, Math.PI / 4, 0]);
}

const puffMist = [];

// Slanted 3D Night Rain Streaks (Ref-5.mp4 storm feel!)
const rainGrp = new THREE.Group();
const rainMat = new THREE.MeshBasicMaterial({ color: '#a8d4ff', transparent: true, opacity: 0.48 });
for (let i = 0; i < 45; i++) {
  const rm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.1, 0.03), rainMat);
  rm.position.set(((i % 9) - 4) * 2.2, 1.5 + (i % 5) * 2.5, -2 - (i % 4) * 4);
  rm.rotation.z = 0.22;
  rainGrp.add(markNoInk(rm));
}
scene.add(rainGrp);

// Kingdom golden glow + sea-foam rings around sinking spires
const kingdomLight = new THREE.PointLight('#ffd269', 0, 28, 1.2);
kingdomLight.position.set(0, 6.5, -21);
scene.add(kingdomLight);
const foamRingMat = new THREE.MeshBasicMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.72, side: THREE.DoubleSide });
const foamRings = [];
for (let i = 0; i < 3; i++) {
  const fr = new THREE.Mesh(new THREE.RingGeometry(2.8 + i * 2.2, 3.2 + i * 2.2, 28), foamRingMat);
  fr.rotation.x = -Math.PI / 2; fr.position.set(0, 0.05, -25);
  kingdomGrp.add(markNoInk(fr)); foamRings.push(fr);
}

// Twinkling night stars
const starsGrp = new THREE.Group();
const starMat = new THREE.MeshBasicMaterial({ color: '#fff8d6' });
for (let i = 0; i < 48; i++) {
  const ang = (i / 48) * Math.PI * 2;
  const dist = 110 + (i % 5) * 18;
  const st = new THREE.Mesh(new THREE.SphereGeometry(0.32 + (i % 3) * 0.12, 6, 6), starMat);
  st.position.set(Math.sin(ang) * dist, 28 + (i % 7) * 6, -Math.abs(Math.cos(ang)) * dist - 20);
  starsGrp.add(markNoInk(st));
}
scene.add(starsGrp);

// Floating golden embers / fireflies around Saranjana
const embers = [];
const emberMat = new THREE.MeshBasicMaterial({ color: '#ffe078' });
for (let i = 0; i < 24; i++) {
  const em = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), emberMat);
  em.userData = { x0: ((i % 8) - 3.5) * 3.2, y0: 1.5 + (i % 5) * 2.2, z0: -18 - (i % 4) * 5, ph: i * 0.9 };
  scene.add(markNoInk(em)); embers.push(em);
}

// Boat water wake foam behind stern
const wakeMeshes = [];
for (let i = 0; i < 4; i++) {
  const wk = new THREE.Mesh(new THREE.RingGeometry(0.6 + i * 0.5, 0.8 + i * 0.5, 18), foamRingMat);
  wk.rotation.x = -Math.PI / 2; wk.position.set(0, 0.04, 3.2 + i * 0.9);
  boatGrp.add(markNoInk(wk)); wakeMeshes.push(wk);
}

// ---------- Layered 3D Drifting Mist Curtains (Foreground + Shoreline!) ----------
const mistMeshes = [];
for (let i = 0; i < 20; i++) {
  const isFg = i < 6;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(isFg ? 14 : 22 + (i % 3) * 6, isFg ? 5.5 : 8.5),
    new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: 0.62, depthWrite: false, fog: false })
  );
  m.userData = {
    x0: isFg ? ((i % 3) - 1) * 5.5 : ((i % 7) - 3) * 7.0,
    y0: isFg ? 1.1 + (i % 2) * 1.2 : 1.6 + (i % 3) * 1.8,
    z0: isFg ? 2.5 - i * 2.2 : -15 - (i % 4) * 5.5,
    ph: i * 1.1,
    isFg,
  };
  scene.add(markNoInk(m));
  mistMeshes.push(m);
}

// Animated coastal seabirds soaring over Pulau Laut & sea
const birds = [];
const birdMat = toon('#1e2638');
for (let i = 0; i < 6; i++) {
  const bg = new THREE.Group();
  const wL = add(bg, new THREE.BoxGeometry(0.55, 0.05, 0.18), birdMat, [-0.28, 0, 0]);
  const wR = add(bg, new THREE.BoxGeometry(0.55, 0.05, 0.18), birdMat, [0.28, 0, 0]);
  bg.userData = { x0: -14 + i * 3.5, y0: 6.5 + (i % 3) * 1.4, z0: -24 - (i % 2) * 5, ph: i * 1.1, wL, wR };
  scene.add(bg); birds.push(bg);
}

// 3D Puffy Toon Clouds + 3D Rolling Ocean Wave Crests!
const cloudMat = toon('#e8f2ff');
for (const [cx, cy, cz, sc] of [[-38, 22, -75, 1.2], [28, 25, -82, 1.4], [-10, 28, -95, 1.1], [52, 20, -68, 1.0]]) {
  const cg = new THREE.Group(); cg.position.set(cx, cy, cz); cg.scale.setScalar(sc);
  for (const [ox, oy, r] of [[-2.4, 0, 2.2], [0, 1.1, 3.0], [2.6, 0.1, 2.3], [4.4, -0.4, 1.6]]) {
    add(cg, new THREE.SphereGeometry(r, 14, 10), cloudMat, [ox, oy, 0], [0, 0, 0], [1.2, 0.85, 0.9], false);
  }
  scene.add(cg);
}
const waveCrests = [];
const crestMat = toon('#3885b8');
for (let i = 0; i < 8; i++) {
  const wg = add(scene, new THREE.CylinderGeometry(0.45, 0.7, 14, 12), crestMat, [((i % 4) - 1.5) * 16, 0.15, -10 - Math.floor(i / 4) * 12], [0, 0, Math.PI / 2], [1, 1, 1], false);
  wg.userData = { y0: 0.12, ph: i * 0.85 };
  waveCrests.push(wg);
}

// ---------- 2D character cards ----------
const CARD_W = 1.35, CARD_H = 2.25;
const cardGeo = new THREE.PlaneGeometry(CARD_W, CARD_H); cardGeo.translate(0, CARD_H / 2, 0);
const blobGeo = new THREE.CircleGeometry(0.42, 20); blobGeo.rotateX(-Math.PI / 2);
const blobMat = new THREE.MeshBasicMaterial({ color: '#0c0814', transparent: true, opacity: 0.3, depthWrite: false });
const fxGeo = new THREE.PlaneGeometry(1.4, 1.4);

const pool = [], fxPool = [];
const allocCard = () => {
  const c = document.createElement('canvas'); c.width = 600; c.height = 1000;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.45, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(cardGeo, mat); mesh.castShadow = true;
  const blob = new THREE.Mesh(blobGeo, blobMat);
  scene.add(markNoInk(mesh)); scene.add(markNoInk(blob));
  const entry = { c, ctx: c.getContext('2d'), pen: new Pen(c.getContext('2d'), 600, 1000), tex, mesh, blob, ndMat: ndCardMat(tex), key: '' };
  cardList.push(entry); return entry;
};
const allocFx = () => {
  const c = document.createElement('canvas'); c.width = 600; c.height = 1000;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(fxGeo, mat);
  scene.add(markNoInk(mesh));
  const entry = { c, ctx: c.getContext('2d'), pen: new Pen(c.getContext('2d'), 600, 1000), tex, mesh, key: '' };
  fxPool.push(entry); return entry;
};
for (let i = 0; i < 6; i++) pool.push(allocCard());
for (let i = 0; i < 8; i++) allocFx();

// ---------- render targets & post ----------
const rtCol = new THREE.WebGLRenderTarget(W, H, { samples: 0, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };

const inkMat = new THREE.ShaderMaterial({
  uniforms: {
    col: { value: rtCol.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) },
    px: { value: 2.3 }, sat: { value: 1.12 }, lift: { value: new THREE.Color(0, 0, 0) },
    gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 }, mistAmt: { value: 0 },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash, mistAmt; uniform vec3 lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    float dFog = texture2D(nd, vUv).a; float fogMix = smoothstep(14.0, 75.0, dFog > 0.0 ? dFog : 90.0) * mistAmt * 0.42;
    c = mix(c, vec3(0.62, 0.74, 0.90), fogMix);
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }`
});
const inkScene = fs(inkMat);

const dofMat = new THREE.ShaderMaterial({
  uniforms: { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<24;i++){ float fi = float(i); float r = sqrt((fi+.5)/24.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }`
});
const dofScene = fs(dofMat);
dofScene.children[0].material.toneMapped = false;

// Rick's Clips Word-by-Word Pop Caption HUD
const hudCanvas = document.createElement('canvas'); hudCanvas.width = W; hudCanvas.height = H;
const hudCtx = hudCanvas.getContext('2d');
const hudTex = new THREE.CanvasTexture(hudCanvas); hudTex.colorSpace = THREE.SRGBColorSpace;
const hudMat = new THREE.MeshBasicMaterial({ map: hudTex, transparent: true, depthTest: false, depthWrite: false });
const hudScene = fs(hudMat);
hudScene.children[0].material.toneMapped = false;
let lastHudWord = null;

// ---------- per-frame state ----------
const applyLight = (L, f, S, Wstate) => {
  const az = (L.az * Math.PI) / 180, el = (L.el * Math.PI) / 180;
  const dir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  const tgt = S.id === 'coastal_rumors' || S.id === 'myth_skeptics' ? new THREE.Vector3(26, 0.5, -2)
    : S.id === 'archive_1845_map' || S.id === 'pulau_laut_proof' ? new THREE.Vector3(-26, 1.0, -1.2)
    : new THREE.Vector3(0, 1.0, Wstate.boatZ || 0);
  sun.target.position.copy(tgt); sun.position.copy(tgt).addScaledVector(dir, 55);
  const ext = L.shadowExt || 30;
  sun.shadow.camera.left = -ext; sun.shadow.camera.right = ext;
  sun.shadow.camera.top = ext; sun.shadow.camera.bottom = -ext;
  sun.shadow.camera.updateProjectionMatrix();
  sun.color.set(L.sun); sun.intensity = L.sunI;
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  scene.background.set(L.fog); scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyMat.uniforms.top.value.set(L.skyTop); skyMat.uniforms.hor.value.set(L.skyHor);
  skyMat.uniforms.sunDir.value.copy(dir); skyMat.uniforms.sunSize.value = L.sunSize || 0.0;
  waterUniforms.uDeep.value.set(L.waterDeep); waterUniforms.uShal.value.set(L.waterShal);
  waterUniforms.uGlint.value.set(L.glint); waterUniforms.uCityGlow.value = Wstate.cityVis;
  inkMat.uniforms.sat.value = L.sat; inkMat.uniforms.gain.value.set(L.gain || '#ffffff');
  inkMat.uniforms.lift.value.set(L.lift || '#000000'); inkMat.uniforms.vig.value = L.vig;
};

const drawActors = (list, f) => {
  const camP = camera.position;
  for (let i = 0; i < pool.length; i++) {
    const e = pool[i], a = list[i];
    if (!a) { e.mesh.visible = e.blob.visible = false; continue; }
    e.mesh.visible = true; e.blob.visible = !a.noBlob;
    e.mesh.position.set(a.x, a.y, a.z);
    e.mesh.rotation.set(0, Math.atan2(camP.x - a.x, camP.z - a.z), a.roll || 0);
    const s = a.scale || 1;
    e.mesh.scale.set(s, s, 1);
    e.blob.position.set(a.x, a.groundY ?? 0.03, a.z);
    e.blob.scale.setScalar(s);
    const k = JSON.stringify([a.who, a.expr, a.blink, a.look, a.facing, a.L, a.R, a.tilt, a.headTilt, a.bob, a.step, a.sit, a.prop]);
    if (k !== e.key) {
      e.key = k; e.ctx.clearRect(0, 0, 600, 1000);
      saranjanaFront(e.pen, a.who, a);
      e.tex.needsUpdate = true;
    }
  }
};

const drawFx = (list, f) => {
  const camP = camera.position;
  const fns = { question: fxQuestion, cross: fxCross, sound: fxSoundWave, sparkle: fxSparkle };
  for (let i = 0; i < fxPool.length; i++) {
    const e = fxPool[i], x = list[i];
    if (!x) { e.mesh.visible = false; continue; }
    e.mesh.visible = true; e.mesh.position.set(x.x, x.y, x.z);
    e.mesh.rotation.set(0, Math.atan2(camP.x - x.x, camP.z - x.z), 0);
    e.mesh.scale.setScalar(x.scale || 1);
    const k = `${x.kind}_${Math.round((x.t || 0) * 30)}`;
    if (k !== e.key) {
      e.key = k; e.ctx.clearRect(0, 0, 600, 1000);
      if (fns[x.kind]) fns[x.kind](e.pen, x.t || 0);
      e.tex.needsUpdate = true;
    }
  }
};

const savedMats = new Map();
const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (noInk.includes(o)) {
      const c = cardList.find((e) => e.mesh === o);
      if (c) {
        if (on) { savedMats.set(o, o.material); o.material = c.ndMat; }
        else if (savedMats.has(o)) { o.material = savedMats.get(o); }
      } else {
        if (on) { savedMats.set(o, o.visible); o.visible = false; }
        else if (savedMats.has(o)) { o.visible = savedMats.get(o); }
      }
      return;
    }
    if (waterList.includes(o)) {
      if (on) { savedMats.set(o, o.material); o.material = waterNdMat; }
      else if (savedMats.has(o)) { o.material = savedMats.get(o); }
      return;
    }
    if (on) { savedMats.set(o, o.material); o.material = ndMat; }
    else if (savedMats.has(o)) { o.material = savedMats.get(o); }
  });
  if (!on) savedMats.clear();
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), Wstate = worldAt(f);
  waterUniforms.uTime.value = f / 30;

  // Dynamic 3D Boat gliding & rocking
  boatGrp.position.set(Wstate.boatX || 0, 0.04 * Math.sin(f * 0.12), Wstate.boatZ);
  helmGrp.rotation.z = Math.sin(f * 0.09) * 0.75;
  sailMesh.scale.set(1, 1 + 0.06 * Math.sin(f * 0.14), 1);
  compassNeedle.rotation.y = f * 0.18;
  archMag.position.x = -0.42 + Math.sin(f * 0.06) * 0.28;
  rainGrp.visible = S.light.startsWith('night') || S.light === 'fog_blue';
  rainGrp.position.set(camera.position.x, (camera.position.y - 2) + ((f * -0.45) % 3), camera.position.z - 6);
  puffMist.forEach((pm, i) => { pm.visible = Wstate.mistAmt > 0.4; const sc = 0.7 + 0.4 * Math.sin(f * 0.05 + pm.userData.ph); pm.scale.set(1.4 * sc, 0.75 * sc, sc); });
  boatGrp.rotation.set(0.02 * Math.sin(f * 0.1), 0, 0.03 * Math.sin(f * 0.13));
  boatLight.position.set(Wstate.boatX || 0, 1.65, Wstate.boatZ - 4.6);
  fgCompass.visible = S.id === 'map_compass_empty';
  waveCrests.forEach((w) => { w.position.y = w.userData.y0 + 0.25 * Math.sin(f * 0.12 + w.userData.ph); });

  // Dynamic 3D Phantom City of Saranjana rise/vanish!
  cityGrp.visible = Wstate.cityVis > 0.01;
  cityGrp.position.y = (1 - Wstate.cityVis) * -45;
  cityGlowLight.intensity = Wstate.cityVis * 4.2;
  skyBeams.forEach((bm) => { bm.rotation.z = 0.25 * Math.sin(f * 0.04 + bm.userData.ph); });
  beacons.forEach((bm) => { const s = 0.7 + 0.55 * Math.sin(f * 0.22 + bm.userData.ph); bm.scale.setScalar(s); });
  bayBoats.forEach((bg) => {
    const x = ((((f * 0.12 * bg.userData.dir + bg.userData.ph + 16) % 32) + 32) % 32) - 16;
    bg.position.set(x, 0.05 * Math.sin(f * 0.1 + bg.userData.ph), bg.userData.z0);
  });
  if (S.id === 'city_vanish_approach' && f >= 905 && f <= 995) {
    const u = (f - 905) / 90;
    vanishRing.visible = true; vanishRing.scale.setScalar(1 + u * 6.5);
    vanishRingMat.opacity = Math.sin(Math.PI * u) * 0.85;
  } else { vanishRing.visible = false; }
  candleFlame.scale.set(0.7, 1.3 + 0.35 * Math.sin(f * 0.45), 0.7);
  archiveLight.intensity = 3.2 + 0.55 * Math.sin(f * 0.38);
  birds.forEach((bg) => {
    const t = f / 30, u = bg.userData;
    bg.position.set(((u.x0 + t * 1.6 + 22) % 44) - 22, u.y0 + 0.4 * Math.sin(t * 2 + u.ph), u.z0);
    const fl = 0.5 * Math.sin(t * 7 + u.ph);
    u.wL.rotation.z = fl; u.wR.rotation.z = -fl;
  });
  cityTraffic.forEach((tm) => { tm.position.set((((f * tm.userData.spd * tm.userData.dir + tm.userData.ph + 18) % 36) + 36) % 36 - 18, tm.userData.y, tm.userData.z); });

  // Animate stars, golden embers, boat wake & kingdom glow!
  starsGrp.visible = S.light.startsWith('night') || S.light === 'fog_blue' || S.light === 'golden_city';
  for (const em of embers) {
    em.visible = Wstate.cityVis > 0.05;
    em.position.set(em.userData.x0 + Math.sin(f * 0.05 + em.userData.ph) * 1.2, em.userData.y0 + ((f * 0.04 + em.userData.ph) % 5), em.userData.z0);
  }
  kingdomLight.intensity = Wstate.kingdomVis * 4.5;
  foamRings.forEach((fr, i) => {
    const sc = 0.85 + 0.3 * ((f * 0.03 + i * 0.33) % 1);
    fr.scale.setScalar(sc);
  });
  wakeMeshes.forEach((wk, i) => {
    wk.scale.setScalar(0.8 + 0.35 * ((f * 0.06 + i * 0.25) % 1));
  });

  // Dynamic 3D Sunken Kingdom spires
  kingdomGrp.visible = Wstate.kingdomVis > 0.01;
  kingdomGrp.position.y = Wstate.kingdomY;

  // Drifting 3D Mist Curtains
  for (const m of mistMeshes) {
    m.visible = Wstate.mistAmt > 0.01;
    m.material.opacity = Wstate.mistAmt * (m.userData.isFg ? 0.36 : 0.64);
    m.position.set(m.userData.x0 + Math.sin(f * 0.015 + m.userData.ph) * 4.5, m.userData.y0, m.userData.z0);
    m.rotation.set(0, Math.atan2(camera.position.x - m.position.x, camera.position.z - m.position.z), 0);
  }

  applyLight(L, f, S, Wstate);
  const cam = camAt(f);
  camera.fov = cam.fov || 40; camera.updateProjectionMatrix();
  camera.position.set(...cam.pos); camera.lookAt(...cam.look);
  if (cam.roll) camera.rotateZ((cam.roll * Math.PI) / 180);

  drawActors(actorsAt(f, Wstate), f);
  drawFx(fxAt(f, Wstate), f);

  inkMat.uniforms.flash.value = Wstate.flash || 0;
  inkMat.uniforms.mistAmt.value = Wstate.mistAmt || 0;
  const dof = dofAt(f);
  dofMat.uniforms.focus.value = dof.focus; dofMat.uniforms.cinf.value = dof.cinf;

  renderer.setRenderTarget(rtCol); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const prevFog = scene.fog; scene.fog = null;
  const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = prevFog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;

  renderer.setRenderTarget(rtInk); renderer.render(inkScene, postCam);
  renderer.setRenderTarget(null); renderer.autoClear = true; renderer.render(dofScene, postCam);
  const wObj = wordAt(f, true);
  const w = wObj ? wObj.w : '';
  const age = wObj ? Math.max(0, f - wObj.a) : 99;
  const popSc = age < 4 ? 1.18 - 0.045 * age : 1.0;
  const hudKey = `${w}_${popSc.toFixed(2)}`;
  if (hudKey !== lastHudWord) {
    lastHudWord = hudKey;
    hudCtx.clearRect(0, 0, W, H);
    if (w) {
      hudCtx.save();
      hudCtx.translate(W / 2, 1490);
      hudCtx.scale(popSc, popSc);
      hudCtx.font = '900 78px sans-serif'; hudCtx.textAlign = 'center'; hudCtx.textBaseline = 'middle';
      hudCtx.lineJoin = 'round'; hudCtx.lineWidth = 18; hudCtx.strokeStyle = '#0d0914';
      hudCtx.strokeText(w, 0, 0);
      hudCtx.fillStyle = '#ffffff';
      hudCtx.fillText(w, 0, 0);
      hudCtx.restore();
    }
    hudTex.needsUpdate = true;
  }
  renderer.autoClear = false; renderer.render(hudScene, postCam); renderer.autoClear = true;
};
window.ready = true;

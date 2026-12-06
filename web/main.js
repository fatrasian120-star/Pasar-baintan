import * as THREE from './lib/three.module.js';
import {
  Pen, maduraFront, OUTFITS,
  fxDust, fxDrip, fxSparkle, fxCool, fxQuestion, fxZzz, fxCross,
} from './toon.js';
import {
  shotAt, camAt, dofAt, lightFor, worldAt, actorsAt, fxAt,
} from './story.js';

const W = 1080, H = 1920;
const canvasEl = document.getElementById('c') || Object.assign(document.body.appendChild(document.createElement('canvas')), { id: 'c' });
const renderer = new THREE.WebGLRenderer({ canvas: canvasEl, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const cloudTex = () => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,0.92)';
  for (const [x, y, rx, ry] of [[80, 74, 52, 28], [130, 58, 62, 36], [178, 76, 48, 26]]) {
    g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};
const texSign = (text, bg = '#2b1b10', fg = '#ffe394') => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 128);
  g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(8, 8, 496, 112);
  g.fillStyle = fg; g.font = 'bold 46px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 66);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

// ---------- rich procedural painted textures ----------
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
  g.fillStyle = '#996237'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 64) {
    g.fillStyle = (y / 64) % 2 ? '#8a562f' : '#a86d3f';
    g.fillRect(0, y, w, 60);
    g.fillStyle = 'rgba(255,215,170,0.12)'; g.fillRect(0, y, w, 4);
    g.fillStyle = '#472812'; g.fillRect(0, y + 60, w, 4);
    for (let x = 32; x < w; x += 128) {
      g.fillStyle = '#3d220e';
      g.beginPath(); g.arc(x, y + 12, 3, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(x, y + 48, 3, 0, Math.PI * 2); g.fill();
    }
  }
  for (let i = 0; i < 160; i++) {
    g.fillStyle = i % 3 === 0 ? 'rgba(55,25,8,0.18)' : 'rgba(220,165,110,0.12)';
    g.fillRect(Math.random() * w, Math.random() * h, 35 + Math.random() * 85, 2 + Math.random() * 2);
  }
});

const bambooWallTex = makeTex(512, 512, (g, w, h) => {
  g.fillStyle = '#d4b279'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 24) {
    for (let x = 0; x < w; x += 48) {
      const off = ((y / 24) % 2) * 24;
      const sx = (x + off) % w;
      g.fillStyle = ((x + y) % 96 === 0) ? '#c29c60' : '#e0c088';
      g.fillRect(sx, y, 44, 20);
      g.fillStyle = 'rgba(255,240,205,0.22)'; g.fillRect(sx + 2, y + 2, 40, 4);
      g.strokeStyle = 'rgba(85,55,22,0.34)'; g.lineWidth = 2;
      g.strokeRect(sx, y, 44, 20);
    }
  }
});

const roofTileTex = makeTex(512, 512, (g, w, h) => {
  g.fillStyle = '#b54c32'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 36) {
    g.fillStyle = (y / 36) % 2 ? '#9e4029' : '#c7583c';
    g.fillRect(0, y, w, 33);
    for (let x = 0; x < w; x += 42) {
      const ox = ((y / 36) % 2) * 21;
      g.fillStyle = ((x + y) % 84 === 0) ? 'rgba(95,120,55,0.14)' : 'rgba(255,190,140,0.10)';
      g.fillRect((x + ox) % w, y + 4, 34, 24);
      g.strokeStyle = '#5c2012'; g.lineWidth = 3;
      g.beginPath(); g.arc((x + ox) % w, y + 30, 21, 0, Math.PI); g.stroke();
    }
  }
});

const sandTex = makeTex(512, 512, (g, w, h) => {
  g.fillStyle = '#f6eedb'; g.fillRect(0, 0, w, h);
  // Soft coastal sand ripples
  for (let y = 0; y < h; y += 32) {
    g.strokeStyle = 'rgba(218,198,162,0.38)'; g.lineWidth = 6;
    g.beginPath();
    for (let x = 0; x <= w; x += 32) {
      const yy = y + Math.sin(x * 0.04 + y * 0.1) * 5;
      if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.stroke();
  }
  for (let i = 0; i < 1800; i++) {
    g.fillStyle = i % 4 === 0 ? 'rgba(255,255,255,0.85)' : 'rgba(198,176,138,0.40)';
    g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.2, 0, Math.PI * 2); g.fill();
  }
});

const foamSheetTex = makeTex(512, 512, (g, w, h) => {
  g.fillStyle = '#7bb9e8'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.82)'; g.lineWidth = 4;
  for (let i = -h; i < w + h; i += 48) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke();
    g.beginPath(); g.moveTo(i + h, 0); g.lineTo(i, h); g.stroke();
  }
  for (let y = 24; y < h; y += 48) {
    for (let x = 24; x < w; x += 48) {
      g.fillStyle = '#fff3b0';
      g.beginPath(); g.arc(x, y, 5, 0, Math.PI * 2); g.fill();
    }
  }
});

const tikarTex = makeTex(512, 512, (g, w, h) => {
  g.fillStyle = '#e6cf95'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 16) {
    g.fillStyle = (y / 16) % 2 ? '#d9be7e' : '#edd7a1';
    g.fillRect(0, y, w, 14);
  }
  for (let x = 0; x < w; x += 32) {
    g.fillStyle = 'rgba(140,100,45,0.16)'; g.fillRect(x, 0, 4, h);
  }
  g.strokeStyle = '#b83b3b'; g.lineWidth = 24; g.strokeRect(12, 12, w - 24, h - 24);
  g.strokeStyle = '#2e7d47'; g.lineWidth = 10; g.strokeRect(32, 32, w - 64, h - 64);
});

const grassTex = makeTex(512, 512, (g, w, h) => {
  g.fillStyle = '#659c47'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 850; i++) {
    g.fillStyle = i % 2 ? '#518538' : '#7ab357';
    g.fillRect(Math.random() * w, Math.random() * h, 5, 14);
  }
}, 4, 4);

const mudTex = makeTex(256, 256, (g, w, h) => {
  g.fillStyle = '#5c4938'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 320; i++) {
    g.fillStyle = i % 2 ? '#453629' : '#705944';
    g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 6, 0, Math.PI * 2); g.fill();
  }
});

const scene = new THREE.Scene();
scene.background = new THREE.Color('#cce2f7');
scene.fog = new THREE.Fog('#cce2f7', 75, 850);

const camera = new THREE.PerspectiveCamera(40, W / H, 0.25, 1100);
camera.position.set(0, 2.2, 8);

// 2-step toon ramp
const rampTex = new THREE.DataTexture(new Uint8Array([140, 255]), 2, 1, THREE.RedFormat);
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
    void main(){ vec3 n = normalize(vN) * 0.5 + 0.5; float d = clamp(vD / 260.0, 0.0, 1.0);
    gl_FragColor = vec4(n.xy, d, 1.0); }`,
});
const ndCardMat = (tex) => new THREE.ShaderMaterial({
  uniforms: { map: { value: tex } },
  transparent: false, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vUv; varying float vD;
    void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD;
    void main(){ if (texture2D(map, vUv).a < 0.45) discard; gl_FragColor = vec4(0.0, 0.0, 0.0, clamp(vD / 260.0, 0.0, 1.0)); }`,
});
const waterNdMat = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor = vec4(0.5, 0.99, clamp(vD / 260.0, 0.0, 1.0), 1.0); }`,
});

const noInk = [], cardList = [], waterList = [];
const markNoInk = (m) => { noInk.push(m); return m; };

// ---------- sky ----------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false,
  uniforms: {
    top: { value: new THREE.Color('#4589d6') }, hor: { value: new THREE.Color('#cce2f7') },
    sunDir: { value: new THREE.Vector3(0.2, 0.4, -0.8) }, sunCol: { value: new THREE.Color('#fff2cc') }, sunSize: { value: 0.0 },
  },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vD;
    void main(){ float h = clamp(vD.y * 1.4, 0.0, 1.0); vec3 col = mix(hor, top, pow(h, 0.65));
    if (sunSize > 0.0001) { float s = smoothstep(sunSize, sunSize * 0.45, length(vD - normalize(sunDir))); col = mix(col, sunCol, s); }
    gl_FragColor = vec4(col, 1.0); }`,
});
scene.add(markNoInk(new THREE.Mesh(new THREE.SphereGeometry(750, 24, 16), skyMat)));

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#c4daf5', '#808060', 1.18); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff2db', 2.5);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0005;
sun.shadow.camera.near = 2; sun.shadow.camera.far = 140;
scene.add(sun); scene.add(sun.target);

const lanternLight = new THREE.PointLight('#ffaa44', 0, 14, 1.4);
lanternLight.position.set(1.8, 3.1, -1.2);
scene.add(lanternLight);

// ---------- Madura Coastline, Sea & Village Terrain ----------
const waterUniforms = {
  uTime: { value: 0 },
  uDeep: { value: new THREE.Color('#206b8f') },
  uShal: { value: new THREE.Color('#4eb5c9') },
  uGlint: { value: new THREE.Color('#ffffff') },
  uSunDir: { value: new THREE.Vector3(0.3, 0.5, -0.7) },
};
const waterMat = new THREE.ShaderMaterial({
  uniforms: waterUniforms,
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `uniform float uTime; uniform vec3 uDeep, uShal, uGlint, uSunDir; varying vec3 vW;
    void main(){
      float w1 = sin(vW.x * 0.65 + uTime * 1.8) * cos(vW.z * 0.55 - uTime * 1.4);
      float w2 = sin((vW.x + vW.z) * 1.3 - uTime * 2.4);
      float shore = clamp((vW.z + 210.0) / 195.0, 0.0, 1.0);
      vec3 col = mix(uDeep, uShal, shore * 0.72 + 0.14 * w1);
      float foam = smoothstep(0.75, 0.96, w1 * 0.5 + w2 * 0.5) * smoothstep(-32.0, -13.0, vW.z);
      col = mix(col, uGlint, foam * 0.55);
      float gl = pow(max(0.0, 0.5 + 0.5 * w2), 10.0) * 0.25;
      col += uGlint * gl;
      gl_FragColor = vec4(col, 1.0);
    }`,
});
const sea = new THREE.Mesh(new THREE.PlaneGeometry(520, 220), waterMat);
sea.rotation.x = -Math.PI / 2; sea.position.set(0, -0.05, -123);
sea.receiveShadow = true;
scene.add(sea); waterList.push(sea);

// Sandy white beach strip + inland village ground
const beachMat = toon('#f4ead4', sandTex);
add(scene, new THREE.BoxGeometry(220, 0.3, 18), beachMat, [0, -0.14, -14], [0, 0, 0], [1, 1, 1], false);
const groundMat = toon('#6ea34e', grassTex);
add(scene, new THREE.BoxGeometry(220, 0.3, 120), groundMat, [0, -0.16, 55], [0, 0, 0], [1, 1, 1], false);

// Village dirt path along z = 8..11
const pathMat = toon('#d9be91', sandTex);
add(scene, new THREE.BoxGeometry(110, 0.06, 3.6), pathMat, [0, 0.01, 8.8], [0, 0, 0], [1, 1, 1], false);

// Distant coastal hills & islands for 3D depth
const hillMat = toon('#4f8249');
const farHillMat = toon('#5b8fa6');
for (const [hx, hz, rx, ry, rz, m] of [
  [-65, 58, 28, 12, 22, hillMat], [0, 72, 36, 15, 24, hillMat], [68, 60, 30, 13, 22, hillMat],
  [-85, -135, 32, 11, 20, farHillMat], [75, -148, 38, 14, 24, farHillMat], [5, -175, 45, 16, 26, farHillMat],
]) {
  add(scene, new THREE.SphereGeometry(1, 20, 12), m, [hx, -0.5, hz], [0, 0, 0], [rx, ry, rz], false);
}

// Painted cloud billboards
const cTex = cloudTex();
for (const [cx, cy, cz, cs] of [
  [-55, 34, -110, 26], [28, 40, -130, 32], [85, 32, -100, 24], [-30, 36, 90, 28], [60, 38, 85, 26],
]) {
  const cm = new THREE.Mesh(new THREE.PlaneGeometry(cs, cs * 0.48), new THREE.MeshBasicMaterial({ map: cTex, transparent: true, depthWrite: false, fog: false }));
  cm.position.set(cx, cy, cz);
  if (cz > 0) cm.rotation.y = Math.PI;
  scene.add(markNoInk(cm));
}

// ---------- Hero Open-Wall Madurese House (centered at x=0, z=-1) ----------
const houseGrp = new THREE.Group();
scene.add(houseGrp);

const teakMat = toon('#6b3f20', woodTex);
const plankMat = toon('#9c663a', woodTex);
const bambooMat = toon('#d9ba84', bambooWallTex);
const roofMat = toon('#b84e32', roofTileTex);
const trimMat = toon('#e8d2a6');

// Raised wooden platform (y = 0.25) + front steps
tbox(houseGrp, [10.6, 0.35, 7.8], plankMat, [0, 0.08, -1.0]);
for (let s = 0; s < 3; s++) {
  tbox(houseGrp, [2.6, 0.12, 0.45], teakMat, [0, 0.05 + s * 0.08, 3.35 - s * 0.35]);
}

// Back wall (z = -4.7) with open seaside window
tbox(houseGrp, [3.6, 3.8, 0.22], bambooMat, [-3.3, 2.15, -4.7]);
tbox(houseGrp, [3.6, 3.8, 0.22], bambooMat, [3.3, 2.15, -4.7]);
tbox(houseGrp, [3.2, 1.3, 0.22], bambooMat, [0, 0.9, -4.7]);
tbox(houseGrp, [3.2, 1.1, 0.22], bambooMat, [0, 3.5, -4.7]);
// Window frame
tbox(houseGrp, [3.2, 0.12, 0.28], teakMat, [0, 1.56, -4.7]);
tbox(houseGrp, [3.2, 0.12, 0.28], teakMat, [0, 2.95, -4.7]);

// 4 corner posts + high open-view terracotta gable roof (y = 4.0..6.3 so camera never clips!)
for (const [px, pz] of [[-5.0, -4.6], [5.0, -4.6], [-5.0, 2.7], [5.0, 2.7]]) {
  tbox(houseGrp, [0.28, 3.9, 0.28], teakMat, [px, 2.15, pz]);
}
tbox(houseGrp, [10.8, 0.22, 0.3], teakMat, [0, 4.05, 2.7]);
// Pitched roof slopes
add(houseGrp, new THREE.BoxGeometry(11.6, 0.22, 4.8), roofMat, [0, 5.0, -2.9], [0.42, 0, 0]);
add(houseGrp, new THREE.BoxGeometry(11.6, 0.22, 4.8), roofMat, [0, 5.0, 1.0], [-0.42, 0, 0]);
tbox(houseGrp, [11.7, 0.22, 0.32], trimMat, [0, 6.02, -0.95]);

// Hanging amber lantern above sand bed
const lanternMat = new THREE.MeshBasicMaterial({ color: '#ffd97d' });
add(houseGrp, new THREE.CylinderGeometry(0.03, 0.03, 0.9, 8), teakMat, [1.8, 3.7, -1.2]);
const lanternBulb = add(houseGrp, new THREE.SphereGeometry(0.22, 14, 10), lanternMat, [1.8, 3.15, -1.2], [0, 0, 0], [1, 1.2, 1], false);
markNoInk(lanternBulb);

// Living room furniture: Lemari Kayu (wardrobe) + Kursi & Meja
const lemari = new THREE.Group();
lemari.position.set(-0.3, 0.25, -3.7);
tbox(lemari, [1.4, 2.2, 0.65], teakMat, [0, 1.1, 0]);
tbox(lemari, [0.62, 1.8, 0.06], plankMat, [-0.33, 1.15, 0.34]);
tbox(lemari, [0.62, 1.8, 0.06], plankMat, [0.33, 1.15, 0.34]);
houseGrp.add(lemari);

// Table + 2 chairs near center-left
const tableGrp = new THREE.Group();
tableGrp.position.set(-0.4, 0.25, -1.6);
tbox(tableGrp, [1.0, 0.08, 0.75], teakMat, [0, 0.62, 0]);
for (const [lx, lz] of [[-0.4, -0.28], [0.4, -0.28], [-0.4, 0.28], [0.4, 0.28]]) {
  tbox(tableGrp, [0.08, 0.6, 0.08], teakMat, [lx, 0.3, lz]);
}
// Teapot & cups on table
add(tableGrp, new THREE.CylinderGeometry(0.11, 0.14, 0.18, 12), toon('#e05a47'), [-0.15, 0.75, 0]);
add(tableGrp, new THREE.CylinderGeometry(0.06, 0.05, 0.1, 10), toon('#fff5e6'), [0.18, 0.71, 0.08]);
houseGrp.add(tableGrp);

// 1) UNUSED NEAT FOAM BED (left side x = -3.1, z = -1.6)
const foamBed = new THREE.Group();
foamBed.position.set(-3.1, 0.25, -1.6);
tbox(foamBed, [1.9, 0.34, 2.5], teakMat, [0, 0.17, 0]);
tbox(foamBed, [1.9, 1.1, 0.15], teakMat, [0, 0.55, -1.2]);
// Crisp blue/white foam mattress + folded blanket + 2 pillows
tbox(foamBed, [1.75, 0.28, 2.3], toon('#7ebce8', foamSheetTex), [0, 0.45, 0]);
tbox(foamBed, [1.78, 0.08, 1.1], toon('#f59a87'), [0, 0.61, 0.55]);
add(foamBed, new THREE.SphereGeometry(0.28, 14, 10), toon('#fff9eb'), [-0.4, 0.66, -0.82], [0, 0.1, 0], [1.2, 0.55, 0.85]);
add(foamBed, new THREE.SphereGeometry(0.28, 14, 10), toon('#fff9eb'), [0.4, 0.66, -0.82], [0, -0.1, 0], [1.2, 0.55, 0.85]);
houseGrp.add(foamBed);

// 2) HERO BAK KASUR PASIR (right side x = +2.1, z = -1.2)
const sandBed = new THREE.Group();
sandBed.position.set(2.1, 0.25, -1.2);
// Raised carved teak box frame (open top)
tbox(sandBed, [3.1, 0.46, 0.18], teakMat, [0, 0.23, 1.15]);
tbox(sandBed, [3.1, 0.46, 0.18], teakMat, [0, 0.23, -1.15]);
tbox(sandBed, [0.18, 0.46, 2.48], teakMat, [-1.46, 0.23, 0]);
tbox(sandBed, [0.18, 0.46, 2.48], teakMat, [1.46, 0.23, 0]);
// Sculpted white beach sand fill inside box
tbox(sandBed, [2.76, 0.36, 2.14], beachMat, [0, 0.19, 0]);
for (const [sx, sz, rx, rz] of [[-0.5, 0.1, 1.1, 0.9], [0.55, -0.15, 1.15, 0.95], [0, 0.35, 1.2, 0.7]]) {
  add(sandBed, new THREE.SphereGeometry(1, 18, 12), beachMat, [sx, 0.28, sz], [0, 0, 0], [rx, 0.14, rz], false);
}
// Colorful pillows & bolster on the sand!
add(sandBed, new THREE.SphereGeometry(0.32, 14, 10), toon('#ffe082'), [-0.7, 0.46, -0.65], [0, 0.15, 0], [1.25, 0.52, 0.85]);
add(sandBed, new THREE.SphereGeometry(0.32, 14, 10), toon('#ffab91'), [0.55, 0.46, -0.65], [0, -0.15, 0], [1.25, 0.52, 0.85]);
add(sandBed, new THREE.CylinderGeometry(0.15, 0.15, 0.95, 12), toon('#80cbc4'), [0.05, 0.46, 0.15], [0, 0.35, Math.PI / 2]);
houseGrp.add(sandBed);

// Woven Tikar Pandan Floor Mat in center of living room
tbox(houseGrp, [3.0, 0.03, 2.2], toon('#e8d094', tikarTex), [-0.4, 0.27, -0.3]);

// 2 Wooden Living Room Chairs flanking the coffee table + banana plate
for (const [cx, cz, ry] of [[-1.35, -1.6, 1.3], [0.55, -1.6, -1.3]]) {
  const ch = new THREE.Group(); ch.position.set(cx, 0.25, cz); ch.rotation.y = ry;
  tbox(ch, [0.58, 0.08, 0.56], teakMat, [0, 0.44, 0]);
  tbox(ch, [0.58, 0.65, 0.08], teakMat, [0, 0.8, -0.24]);
  for (const [lx, lz] of [[-0.24, -0.22], [0.24, -0.22], [-0.24, 0.22], [0.24, 0.22]]) {
    tbox(ch, [0.07, 0.44, 0.07], teakMat, [lx, 0.22, lz]);
  }
  houseGrp.add(ch);
}
add(tableGrp, new THREE.CylinderGeometry(0.18, 0.14, 0.04, 14), toon('#ffe082'), [0.08, 0.68, -0.18]);
add(tableGrp, new THREE.SphereGeometry(0.08, 10, 8), toon('#f5c73d'), [0.08, 0.73, -0.18], [0, 0, 0], [1.4, 0.7, 0.9]);

// Wall Decor on back wall (z = -4.55): Framed Painting + Wall Clock + Open Shutters
tbox(houseGrp, [1.25, 0.9, 0.06], teakMat, [-2.4, 2.55, -4.56]);
const paintPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(1.05, 0.72),
  new THREE.MeshBasicMaterial({ map: texSign('PESISIR MADURA', '#3e7bb6', '#ffe8a3') })
);
paintPlane.position.set(-2.4, 2.55, -4.52);
houseGrp.add(markNoInk(paintPlane));

// Carved wooden wall clock (jam dinding)
add(houseGrp, new THREE.CylinderGeometry(0.32, 0.32, 0.08, 18), teakMat, [2.4, 2.75, -4.55], [Math.PI / 2, 0, 0]);
add(houseGrp, new THREE.CylinderGeometry(0.25, 0.25, 0.09, 18), toon('#fff8eb'), [2.4, 2.75, -4.54], [Math.PI / 2, 0, 0]);
tbox(houseGrp, [0.04, 0.18, 0.03], toon('#221810'), [2.4, 2.82, -4.48]);
tbox(houseGrp, [0.14, 0.04, 0.03], toon('#221810'), [2.46, 2.75, -4.48]);

// Open wooden window shutters flanking center seaside window
tbox(houseGrp, [0.55, 1.32, 0.08], teakMat, [-1.85, 2.25, -4.55], [0, 0.35, 0]);
tbox(houseGrp, [0.55, 1.32, 0.08], teakMat, [1.85, 2.25, -4.55], [0, -0.35, 0]);

// Bedside table + ceramic lamp next to foam bed (x=-4.3, z=-2.2)
tbox(houseGrp, [0.65, 0.58, 0.65], teakMat, [-4.35, 0.54, -2.2]);
add(houseGrp, new THREE.CylinderGeometry(0.12, 0.16, 0.22, 12), toon('#e07a5f'), [-4.35, 0.94, -2.2]);
add(houseGrp, new THREE.ConeGeometry(0.22, 0.24, 14), toon('#fff1c2'), [-4.35, 1.14, -2.2]);

// Wooden step stool + bamboo sand rake + spare clean sand basket beside Bak Kasur Pasir!
tbox(houseGrp, [0.85, 0.22, 0.45], teakMat, [2.1, 0.36, 0.25]);
add(houseGrp, new THREE.CylinderGeometry(0.03, 0.03, 1.45, 8), teakMat, [3.75, 0.96, -0.2], [0, 0, 0.2]);
tbox(houseGrp, [0.38, 0.06, 0.12], bambooMat, [3.62, 0.35, -0.2], [0, 0, 0.2]);
add(houseGrp, new THREE.CylinderGeometry(0.42, 0.32, 0.45, 14), toon('#c2914b', bambooWallTex), [4.15, 0.48, -1.6]);
add(houseGrp, new THREE.SphereGeometry(0.38, 12, 8), beachMat, [4.15, 0.68, -1.6], [0, 0, 0], [1, 0.35, 1]);

// Overhead ceiling beams (kaso kayu)
for (const bx of [-3.5, -1.75, 0, 1.75, 3.5]) {
  tbox(houseGrp, [0.16, 0.18, 7.6], teakMat, [bx, 4.02, -1.0]);
}

// ---------- Desa Legung Timur Surrounding Houses, Arch Sign, Palms & Boats ----------
const makeVillageHouse = (x, z, rotY, roofCol, wallCol) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY;
  tbox(g, [4.8, 0.3, 4.0], teakMat, [0, 0.15, 0]);
  tbox(g, [4.3, 2.3, 3.5], toon(wallCol, bambooWallTex), [0, 1.4, 0]);
  tbox(g, [0.95, 1.65, 0.1], teakMat, [0, 1.05, 1.76]);
  add(g, new THREE.ConeGeometry(3.6, 1.9, 4), toon(roofCol, roofTileTex), [0, 3.45, 0], [0, Math.PI / 4, 0]);
  scene.add(g);
};

for (const [hx, hz, ry, rc, wc] of [
  [-12, 4, 0.2, '#b84e32', '#e0c48e'], [-19, 12, -0.15, '#a8442a', '#d4b886'],
  [12, 5, -0.22, '#c2583a', '#e8cfa0'], [18, 13, 0.18, '#b84e32', '#d9bc88'],
  [-14, 21, 0.3, '#9e3e26', '#dfc390'], [14, 22, -0.25, '#b84e32', '#e4ca98'],
  [-28, 18, 0.4, '#c2583a', '#d4b886'], [29, 20, -0.35, '#a8442a', '#e0c48e'],
]) makeVillageHouse(hx, hz, ry, rc, wc);

// Diegetic Village Welcome Arch Sign ("DESA LEGUNG TIMUR") at x=0, z=10.5 facing +z
const archGrp = new THREE.Group(); archGrp.position.set(0, 0, 10.5);
tbox(archGrp, [0.28, 3.5, 0.28], teakMat, [-2.4, 1.75, 0]);
tbox(archGrp, [0.28, 3.5, 0.28], teakMat, [2.4, 1.75, 0]);
tbox(archGrp, [5.4, 0.95, 0.24], teakMat, [0, 3.3, 0]);
const signPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(4.8, 0.78),
  new THREE.MeshBasicMaterial({ map: texSign('DESA LEGUNG TIMUR', '#2b1b10', '#ffe394') })
);
signPlane.position.set(0, 3.3, 0.13);
archGrp.add(markNoInk(signPlane));
scene.add(archGrp);

// 2-segment Coconut Palms & Tropical Trees
const palmTrunkMat = toon('#7d5c3e');
const palmLeafMat = toon('#4f8c3a');
const palms = [];
const makePalm = (x, z, sc = 1, lean = 0.12) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc);
  for (let i = 0; i < 6; i++) {
    add(g, new THREE.CylinderGeometry(0.16 - i * 0.015, 0.2 - i * 0.015, 1.1, 8), palmTrunkMat,
      [Math.sin(i * 0.25) * lean * i, 0.5 + i * 1.02, 0], [0, 0, -lean * 0.5]);
  }
  const crown = new THREE.Group(); crown.position.set(Math.sin(1.25) * lean * 5, 6.2, 0);
  for (let k = 0; k < 7; k++) {
    const fg = new THREE.Group(); fg.rotation.y = (k / 7) * Math.PI * 2;
    add(fg, new THREE.BoxGeometry(0.55, 0.08, 1.7), palmLeafMat, [0, 0.18, 0.8], [-0.22, 0, 0]);
    add(fg, new THREE.BoxGeometry(0.42, 0.07, 1.5), palmLeafMat, [0, -0.25, 2.2], [0.42, 0, 0]);
    crown.add(fg);
  }
  g.add(crown); scene.add(g); palms.push(crown);
};
for (const [px, pz, ps, pl] of [
  [-8.5, -10.5, 1.05, 0.15], [8.5, -11.0, 1.1, -0.14], [-18, -12.5, 0.95, 0.1], [17, -12.0, 1.0, -0.12],
  [-26, -13.0, 1.15, 0.14], [34, -12.5, 1.05, -0.1], [-10, 14, 0.9, 0.08], [10, 15, 0.95, -0.08],
]) makePalm(px, pz, ps, pl);

// Moored traditional Madurese fishing boats along shoreline
const boats = [];
const makeCoastalBoat = (x, z, ry, col) => {
  const g = new THREE.Group(); g.position.set(x, 0.02, z); g.rotation.y = ry;
  add(g, new THREE.BoxGeometry(3.2, 0.45, 1.0), toon(col, woodTex), [0, 0.15, 0]);
  add(g, new THREE.ConeGeometry(0.52, 0.9, 4), toon('#f2c14e'), [1.95, 0.22, 0], [0, Math.PI / 4, -Math.PI / 2]);
  add(g, new THREE.ConeGeometry(0.52, 0.9, 4), toon('#f2c14e'), [-1.95, 0.22, 0], [0, Math.PI / 4, Math.PI / 2]);
  scene.add(g); boats.push(g);
};
makeCoastalBoat(-11, -24, 0.25, '#2b6cb0');
makeCoastalBoat(-2, -26, -0.15, '#d94e34');
makeCoastalBoat(10, -25, 0.1, '#2f855a');
makeCoastalBoat(21, -27, -0.3, '#d69e2e');

// ---------- Beach Sieve Vignette (x = 26, z = -14) ----------
const basketGrp = new THREE.Group(); basketGrp.position.set(26, 0, -14);
add(basketGrp, new THREE.CylinderGeometry(0.75, 0.55, 0.65, 16), toon('#b88746', bambooWallTex), [0, 0.32, 0]);
add(basketGrp, new THREE.SphereGeometry(0.68, 16, 10), beachMat, [0, 0.62, 0], [0, 0, 0], [1, 0.38, 1]);
scene.add(basketGrp);

// Contrasting muddy roadside pile (x = 30.2, z = -11.2)
const mudPile = new THREE.Group(); mudPile.position.set(30.2, 0, -11.2);
add(mudPile, new THREE.SphereGeometry(0.95, 14, 10), toon('#5c4938', mudTex), [0, 0.2, 0], [0, 0, 0], [1.2, 0.55, 1.0]);
add(mudPile, new THREE.DodecahedronGeometry(0.32), toon('#4a4a4a'), [-0.5, 0.25, 0.4]);
add(mudPile, new THREE.DodecahedronGeometry(0.28), toon('#3d3d3d'), [0.55, 0.22, -0.3]);
scene.add(mudPile);

// ---------- City Luxury Mattress Showroom Vignette (x = -26, z = 0) ----------
const cityGrp = new THREE.Group(); cityGrp.position.set(-26, 0, 0);
tbox(cityGrp, [9.0, 0.3, 7.0], toon('#d5dbe3'), [0, 0.1, 0]);
tbox(cityGrp, [9.0, 4.5, 0.25], toon('#eef2f7'), [0, 2.35, -3.4]);
// Towering luxury mattress with gold frame + price sign
tbox(cityGrp, [3.0, 0.45, 2.4], toon('#d4af37'), [0, 0.45, -1.0]);
tbox(cityGrp, [2.85, 0.55, 2.25], toon('#ffffff'), [0, 0.95, -1.0]);
tbox(cityGrp, [2.9, 0.12, 1.3], toon('#2b4c7e'), [0, 1.24, -0.5]);
add(cityGrp, new THREE.SphereGeometry(0.36, 14, 10), toon('#fff8e6'), [-0.7, 1.35, -1.7], [0, 0, 0], [1.3, 0.5, 0.85]);
add(cityGrp, new THREE.SphereGeometry(0.36, 14, 10), toon('#fff8e6'), [0.7, 1.35, -1.7], [0, 0, 0], [1.3, 0.5, 0.85]);
// Price tag sign "Rp 9.900.000"
tbox(cityGrp, [2.4, 0.78, 0.12], toon('#d93b3b'), [0, 3.15, -2.5]);
const priceSign = new THREE.Mesh(
  new THREE.PlaneGeometry(2.0, 0.58),
  new THREE.MeshBasicMaterial({ map: texSign('Rp 9.900.000', '#d93b3b', '#ffffff') })
);
priceSign.position.set(0, 3.15, -2.42);
cityGrp.add(markNoInk(priceSign));
scene.add(cityGrp);

// ---------- 2D character cards ----------
const CARD_W = 1.35, CARD_H = 2.25;
const cardGeo = new THREE.PlaneGeometry(CARD_W, CARD_H); cardGeo.translate(0, CARD_H / 2, 0);
const blobGeo = new THREE.CircleGeometry(0.42, 20); blobGeo.rotateX(-Math.PI / 2);
const blobMat = new THREE.MeshBasicMaterial({ color: '#140c1c', transparent: true, opacity: 0.28, depthWrite: false });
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
for (let i = 0; i < 8; i++) pool.push(allocCard());
for (let i = 0; i < 10; i++) allocFx();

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
    gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.18 }, flash: { value: 0 },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 lift, gain; varying vec2 vUv;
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

// ---------- per-frame state ----------
const applyLight = (L, f, S) => {
  const az = (L.az * Math.PI) / 180, el = (L.el * Math.PI) / 180;
  const dir = new THREE.Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
  const tgt = S.id === 'sieve_clean_sand' ? new THREE.Vector3(26, 0.5, -13)
    : S.id === 'city_vs_village_twist' && f < 2775 ? new THREE.Vector3(-26, 1.0, -1.0)
    : new THREE.Vector3(0, 0.8, -1.0);
  sun.target.position.copy(tgt); sun.position.copy(tgt).addScaledVector(dir, 55);
  const ext = L.shadowExt || 28;
  sun.shadow.camera.left = -ext; sun.shadow.camera.right = ext;
  sun.shadow.camera.top = ext; sun.shadow.camera.bottom = -ext;
  sun.shadow.camera.updateProjectionMatrix();
  sun.color.set(L.sun); sun.intensity = L.sunI;
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  scene.background.set(L.fog); scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyMat.uniforms.top.value.set(L.skyTop); skyMat.uniforms.hor.value.set(L.skyHor);
  skyMat.uniforms.sunDir.value.copy(dir); skyMat.uniforms.sunSize.value = L.sunSize || 0.0;
  waterUniforms.uDeep.value.set(L.waterDeep); waterUniforms.uShal.value.set(L.waterShal);
  waterUniforms.uGlint.value.set(L.glint); waterUniforms.uSunDir.value.copy(dir);
  inkMat.uniforms.sat.value = L.sat; inkMat.uniforms.gain.value.set(L.gain || '#ffffff');
  inkMat.uniforms.lift.value.set(L.lift || '#000000'); inkMat.uniforms.vig.value = L.vig;
  lanternLight.intensity = L.lantern || 0;
  lanternBulb.visible = (L.lantern || 0) > 0.1;
};

const drawActors = (list, f) => {
  const camP = camera.position;
  for (let i = 0; i < pool.length; i++) {
    const e = pool[i], a = list[i];
    if (!a) { e.mesh.visible = e.blob.visible = false; continue; }
    e.mesh.visible = true; e.blob.visible = !a.noBlob && !a.lie;
    e.mesh.position.set(a.x, a.y, a.z);
    const yaw = Math.atan2(camP.x - a.x, camP.z - a.z);
    e.mesh.rotation.set(a.lie ? -0.22 : 0, yaw, a.roll || 0);
    const s = a.scale || 1;
    e.mesh.scale.set(s, s, 1);
    e.blob.position.set(a.x, a.groundY ?? 0.26, a.z);
    e.blob.scale.setScalar(s);
    const k = JSON.stringify([a.who, a.expr, a.blink, a.look, a.facing, a.L, a.R, a.tilt, a.headTilt, a.bob, a.step, a.sit, a.lie, Math.round((a.breathe || 0) * 6), a.prop]);
    if (k !== e.key) {
      e.key = k; e.ctx.clearRect(0, 0, 600, 1000);
      maduraFront(e.pen, a.who, a);
      e.tex.needsUpdate = true;
    }
  }
};

const drawFx = (list, f) => {
  const camP = camera.position;
  const fns = { dust: fxDust, drip: fxDrip, sparkle: fxSparkle, cool: fxCool, question: fxQuestion, zzz: fxZzz, cross: fxCross };
  for (let i = 0; i < fxPool.length; i++) {
    const e = fxPool[i], x = list[i];
    if (!x) { e.mesh.visible = false; continue; }
    e.mesh.visible = true; e.mesh.position.set(x.x, x.y, x.z);
    e.mesh.rotation.set(0, Math.atan2(camP.x - x.x, camP.z - x.z), 0);
    e.mesh.scale.setScalar(x.scale || 1);
    const k = `${x.kind}_${Math.round((x.t || 0) * 30)}`;
    if (k !== e.key) {
      e.key = k; e.ctx.clearRect(0, 0, 600, 1000);
      if (fns[x.kind]) fns[x.kind](e.pen, x.t || 0, x.col);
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
  palms.forEach((p, i) => { p.rotation.z = 0.04 * Math.sin(f * 0.06 + i * 1.3); });
  boats.forEach((b, i) => { b.position.y = 0.02 + 0.04 * Math.sin(f * 0.1 + i); b.rotation.z = 0.03 * Math.sin(f * 0.08 + i * 1.5); });

  applyLight(L, f, S);
  const cam = camAt(f);
  camera.fov = cam.fov || 40; camera.updateProjectionMatrix();
  camera.position.set(...cam.pos); camera.lookAt(...cam.look);
  if (cam.roll) camera.rotateZ((cam.roll * Math.PI) / 180);

  drawActors(actorsAt(f, Wstate), f);
  drawFx(fxAt(f, Wstate), f);

  inkMat.uniforms.flash.value = Wstate.flash || 0;
  const dof = dofAt(f);
  dofMat.uniforms.focus.value = dof.focus; dofMat.uniforms.cinf.value = dof.cInf;

  renderer.setRenderTarget(rtCol); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const prevFog = scene.fog; scene.fog = null;
  const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = prevFog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;

  renderer.setRenderTarget(rtInk); renderer.render(inkScene, postCam);
  renderer.setRenderTarget(null); renderer.render(dofScene, postCam);
};
window.ready = true;

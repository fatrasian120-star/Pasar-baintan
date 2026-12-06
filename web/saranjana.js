// Saranjana 2D bean-head cast + narrative 2D effects, built on toonbase.js.
FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };
FACE.frown = { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" };

const CAPING = "#d9b974", SONGKOK = "#1e1a24";
export const OUTFITS = {
  pelaut:    { shirt: "#284b6e", stripe: "#e8eef5", sarung: "#1d2b3a", check: null, skin: "#d9a477", hat: "sailor", moustache: "#261b16" },
  warga:     { shirt: "#d97b38", sarung: "#5e2c24", check: "#f2c14e", skin: "#e5b68a", hat: "caping", stout: true },
  visitor:   { shirt: "#455a64", sarung: "#263238", check: null, skin: "#f2cba4", hat: "hair", hair: "#1e1714", glasses: true },
  sejarawan: { shirt: "#5c4033", sarung: "#2b211b", check: null, skin: "#f0c8a0", hat: "hair", hair: "#4a3b32", glasses: true, moustache: "#4a3b32", vest: "#8c6239" },
};

const drawHat = (p, O, H, cx, hc, light, thick, ow, u) => {
  const topY = hc - H.b * 0.72;
  if (O.hat === "sailor") {
    const w = H.a * 0.96, h = H.b * 0.45;
    const pts = [[cx - w, topY + h * 0.3], [cx - w * 0.85, topY - h * 0.55], [cx + w * 0.85, topY - h * 0.55], [cx + w, topY + h * 0.3]];
    p.gradFill(pts, "#f2f6fa", "#c8d6e5", light);
    p.inkRing(pts, ow * 0.85, thick);
    p.stroke([[cx - w * 1.05, topY + h * 0.3], [cx + w * 1.15, topY + h * 0.35]], 5 * u, "#1b2838");
  } else if (O.hat === "caping") {
    const pts = [[cx - H.a * 1.45, topY + 0.18 * H.b], [cx, topY - 0.78 * H.b], [cx + H.a * 1.45, topY + 0.18 * H.b]];
    p.gradFill(pts, CAPING, mul(CAPING, [0.7, 0.65, 0.6]), light);
    p.inkRing(pts, ow * 0.85, thick);
  } else if (O.hat === "hair") {
    const hp = ellPts(cx, topY + 6 * u, H.a * 0.98, H.b * 0.58, 180, 360, 0, 28);
    p.poly(hp, O.hair || "#1e1714", ow * 0.7);
  }
};

export const saranjanaFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const {
    expr = "neutral", blink = 0, look = 0, facing = 0, seed = 5,
    L = "hang", R = "hang", tilt = 0, headTilt = 0, bob = 0,
    light = rad(-120), step = 0, sit = false, prop = null
  } = opts;
  const lid = lidOf(blink), skin = O.skin || SKIN;
  const H = headBlob(seed, 116, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.06;
  const legsL = sit ? 0.28 : 1.32;
  const sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH;
  const chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.sarung, INK, 0.55), armCol = mix(O.shirt, INK, 0.3);
  p.rot = null;

  if (sit) {
    p.ell(cx, sole - 12 * u, 42 * u, 14 * u, O.sarung, ow * 0.85);
  } else {
    for (const side of [-1, 1]) {
      const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 28 * (step ? 1 : 0);
      const sw = Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0))) * 14 * (step ? 1 : 0);
      const lx = cx + side * 14 * u + sw * u, fy = sole - up * u;
      p.stroke([[lx, torsoBot - 22 * u], [lx, fy - 12 * u]], 13 * u, legCol);
      p.ell(lx + side * 4 * u, fy - 7 * u, 11 * u, 6.5 * u, mix(O.sarung, INK, 0.65), ow * 0.75);
    }
  }

  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = {
    a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1),
    b: 0.5 * (torsoBot - (chin - 0.22 * HH)),
    nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.16 : 0.12,
    asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7
  };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.84 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "point": return { pts: [s, [X(26), s[1] - 0.02 * HH], [X(58), s[1] - 0.1 * HH]], front: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(20), s[1] - 0.72 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(28 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(20), s[1] + 0.28 * HH], [tcx + side * T.a * 0.92, torsoBot - 0.3 * HH]], front: false };
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: true };
      case "reach": return { pts: [s, [X(28), s[1] + 0.02 * HH], [X(56), s[1] + 0.08 * HH]], front: true };
      case "ear": return { pts: [s, [X(24), s[1] - 0.15 * HH], [cx + side * (H.a * 1.05), hc + 0.05 * H.b]], front: true };
      default: return { pts: [s, [X(4), s[1] + 0.46 * HH], [X(3), chin + 1.0 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.4 * u, skin, ow * 0.7);
  };
  arms.filter(a => !a.front).forEach(drawArm);

  p.shadedFill(tp, O.shirt, mul(O.shirt, [0.9, 0.85, 0.85]), light, T.a, 0.35);
  p.clip(tp, () => {
    if (O.vest) {
      p.poly([[tcx - 1.1 * T.a, chin], [tcx - 0.2 * T.a, chin], [tcx - 0.2 * T.a, torsoBot], [tcx - 1.1 * T.a, torsoBot]], O.vest, 0);
      p.poly([[tcx + 0.2 * T.a, chin], [tcx + 1.1 * T.a, chin], [tcx + 1.1 * T.a, torsoBot], [tcx + 0.2 * T.a, torsoBot]], O.vest, 0);
    }
    const sarY = sit ? torsoBot - 0.45 * HH : torsoBot - 0.65 * HH;
    p.poly([[tcx - 1.2 * T.a, sarY], [tcx + 1.2 * T.a, sarY], [tcx + 1.2 * T.a, torsoBot + 20], [tcx - 1.2 * T.a, torsoBot + 20]], O.sarung, 0);
    if (O.check) {
      for (let gx = -1; gx <= 1; gx++) p.stroke([[tcx + gx * 18 * u, sarY], [tcx + gx * 18 * u, torsoBot + 10]], 3 * u, O.check);
      p.stroke([[tcx - 1.1 * T.a, sarY + 18 * u], [tcx + 1.1 * T.a, sarY + 18 * u]], 3 * u, O.check);
    }
    p.stroke([[tcx - 1.1 * T.a, sarY], [tcx + 1.1 * T.a, sarY]], 4 * u, INK);
  });
  p.inkRing(tp, ow * 0.95, thick);
  arms.filter(a => a.front).forEach(drawArm);

  if (prop === "compass") {
    const px = tcx + (facing || 1) * 56 * u, py = chin + 0.1 * HH;
    p.dot(px, py, 24 * u, "#f2c14e", 4 * u);
    p.dot(px, py, 17 * u, "#fff8e6", 2.5 * u);
    p.poly([[px, py - 14 * u], [px + 5 * u, py], [px, py + 14 * u], [px - 5 * u, py]], "#d92b2b", 1.5 * u);
  } else if (prop === "magnifier") {
    const px = tcx + (facing || 1) * 60 * u, py = chin + 0.1 * HH;
    p.stroke([[px - 20 * u, py + 22 * u], [px - 4 * u, py + 6 * u]], 6 * u, "#5c3a21");
    p.dot(px + 10 * u, py - 8 * u, 22 * u, "#bfe6ff", 4.5 * u);
  } else if (prop === "map") {
    const px = tcx + (facing || 1) * 50 * u, py = chin + 0.15 * HH;
    p.poly([[px - 28 * u, py - 20 * u], [px + 28 * u, py - 15 * u], [px + 24 * u, py + 22 * u], [px - 32 * u, py + 18 * u]], "#f5e3b8", 4 * u);
    p.stroke([[px - 18 * u, py - 5 * u], [px + 14 * u, py + 5 * u]], 3 * u, "#9e6b3b");
  } else if (prop === "lantern") {
    const px = tcx + (facing || 1) * 58 * u, py = chin + 0.25 * HH;
    p.poly([[px - 14 * u, py - 18 * u], [px + 14 * u, py - 18 * u], [px + 18 * u, py + 16 * u], [px - 18 * u, py + 16 * u]], "#ffd54f", 4 * u);
  }

  p.rot = tilt || headTilt ? [rad(tilt), cx, hipY] : null;
  if (headTilt) p.rot = p.rot ? [p.rot[0] + rad(headTilt), cx, chin] : [rad(headTilt), cx, chin];

  const hp = blobPts(cx, hc, H);
  p.shadedFill(hp, skin, mul(skin, [0.96, 0.86, 0.84]), light, H.a, 0.35);
  p.inkRing(hp, ow, thick);
  faceFront(p, cx, hc, W, FACE[expr] ? expr : "smile", facing, look, lid, false, skin, O.moustache, O.stout);
  if (O.glasses) {
    const gx = cx + 7 * u * facing;
    for (const s of [-1, 1]) p.ell(gx + s * 13 * u, hc, 9.5 * u, 9.5 * u, null, 3.2 * u);
    p.stroke([[gx - 3.5 * u, hc], [gx + 3.5 * u, hc]], 3 * u, INK);
  }
  drawHat(p, O, H, cx, hc, light, thick, ow, u);
  p.rot = null;
};

export const fxQuestion = (p, t) => {
  const g = p.g; g.save(); g.globalAlpha = Math.min(1, t * 3);
  p.ell(300, 450, 90, 80, "#ffffff", 7);
  p.arc(298, 425, 34, 34, 170, 410, 16, "#ffd54f");
  p.stroke([[316, 448], [298, 470], [298, 485]], 16, "#ffd54f");
  p.dot(298, 508, 10, "#ffd54f");
  g.restore();
};
export const fxCross = (p, t) => {
  const g = p.g; g.save(); g.globalAlpha = Math.min(1, t * 3);
  p.stroke([[220, 380], [380, 540]], 24, "#e02b2b");
  p.stroke([[380, 380], [220, 540]], 24, "#e02b2b");
  g.restore();
};
export const fxSoundWave = (p, t) => {
  const g = p.g; g.save(); g.globalAlpha = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * 0.9;
  for (let i = 0; i < 3; i++) {
    const r = 45 + i * 45 + t * 55;
    p.arc(300, 500, r, r, -45, 45, 10, "#9be7ff");
  }
  g.restore();
};
export const fxSparkle = (p, t) => {
  const g = p.g; g.save(); g.globalAlpha = Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
  const r = 65 * Math.sin(Math.PI * t);
  p.poly([[300, 500 - r], [300 + r * 0.25, 500 - r * 0.25], [300 + r, 500], [300 + r * 0.25, 500 + r * 0.25],
          [300, 500 + r], [300 - r * 0.25, 500 + r * 0.25], [300 - r, 500], [300 - r * 0.25, 500 - r * 0.25]], "#ffe885", 4);
  g.restore();
};

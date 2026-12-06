// Madura / Kampung Kasur Pasir 2D bean-head cast + narrative 2D effects, built on toonbase.js.
FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };
FACE.frown = { eye: ["lid", "lid"], brow: [3, -2], mouth: "frown" };

const CAPING = "#d9b974", SONGKOK = "#1e1a24";
export const OUTFITS = {
  manA:    { shirt: "#d93b3b", stripe: "#fff5ee", sarung: "#262836", check: "#d95b4e", skin: "#d9a477", hat: "songkok", moustache: "#261b16" },
  manB:    { shirt: "#357699", sarung: "#2c543e", check: "#d8c468", skin: "#c99067", hat: "caping", stout: true },
  womanA:  { shirt: "#e8687a", sarung: "#6b2648", check: "#f2c14e", skin: "#f0c8a0", hat: "hijab", hijab: "#f7dfa1", dress: true },
  womanB:  { shirt: "#3ea18c", sarung: "#244e5e", check: "#f4e2a8", skin: "#e5b68a", hat: "hijab", hijab: "#f5b8a8", dress: true },
  kidA:    { shirt: "#f08a2c", sarung: "#3b5b9a", check: null, skin: "#ebc299", hat: "songkok", kid: true },
  visitor: { shirt: "#2c3440", sarung: "#3a4559", check: null, skin: "#f2cba4", hat: "hair", hair: "#1e1714", glasses: true },
};

const drawHat = (p, O, H, cx, hc, light, thick, ow, u) => {
  const topY = hc - H.b * 0.72;
  if (O.hijab) {
    const hj = ellPts(cx, hc + 0.05 * H.b, H.a * 1.08, H.b * 1.12, 160, 380, 0, 36);
    p.poly(hj, O.hijab, ow * 0.8);
  }
  if (O.hat === "songkok") {
    const w = H.a * 0.92, h = H.b * 0.62;
    const pts = [[cx - w, topY + h * 0.25], [cx - w * 0.94, topY - h * 0.65], [cx + w * 0.94, topY - h * 0.65], [cx + w, topY + h * 0.25]];
    p.gradFill(pts, SONGKOK, "#110e15", light);
    p.inkRing(pts, ow * 0.85, thick);
  } else if (O.hat === "caping") {
    const pts = [[cx - H.a * 1.45, topY + 0.18 * H.b], [cx, topY - 0.78 * H.b], [cx + H.a * 1.45, topY + 0.18 * H.b]];
    p.gradFill(pts, CAPING, mul(CAPING, [0.7, 0.65, 0.6]), light);
    p.inkRing(pts, ow * 0.85, thick);
  } else if (O.hat === "hair") {
    const hp = ellPts(cx, topY + 6 * u, H.a * 0.98, H.b * 0.58, 180, 360, 0, 28);
    p.poly(hp, O.hair || "#1e1714", ow * 0.7);
  }
};

export const maduraFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const {
    expr = "neutral", blink = 0, look = 0, facing = 0, seed = 5,
    L = "hang", R = "hang", tilt = 0, headTilt = 0, bob = 0,
    light = rad(-120), step = 0, sit = false, prop = null
  } = opts;
  const lid = lidOf(blink), skin = O.skin || SKIN;
  const sc = O.kid ? 0.76 : 1;
  const H = headBlob(seed, 116 * sc, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : O.kid ? 0.92 : 1.06;
  const legsL = sit ? 0.28 : (O.kid ? 1.05 : 1.32);
  const sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH;
  const chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.sarung, INK, 0.55), armCol = mix(O.shirt, INK, 0.3);
  p.rot = null;


  if (opts.lie) {
    // Horizontal sleeping / lounging pose on pillow & sand with animated breathing!
    const br = Math.sin(opts.breathe || 0) * 9 * u;
    const py = sole - 95 * u;
    // Plump pillow under head on the left
    p.ell(cx - 115 * u, py - 12 * u, 48 * u, 30 * u, opts.pillowCol || "#fff3c4", ow * 0.85, 0, 360, -0.15);
    // Horizontal legs peeking out on the right
    p.stroke([[cx + 95 * u, py + 8 * u], [cx + 150 * u, py + 4 * u]], 12 * u, legCol);
    p.ell(cx + 154 * u, py + 2 * u, 10 * u, 13 * u, mix(O.sarung, INK, 0.65), ow * 0.75);
    // Horizontal torso + cozy blanket/sarung rising & falling with breath!
    const bx = cx + 25 * u, bw = 88 * u, bh = 38 * u + br * 0.45;
    const bPts = ellPts(bx, py - br * 0.3, bw, bh, 0, 360, 0, 36);
    p.shadedFill(bPts, O.sarung, mul(O.sarung, [0.85, 0.82, 0.82]), light, bw, 0.35);
    p.clip(bPts, () => {
      if (O.check) {
        for (let gx = -2; gx <= 2; gx++) p.stroke([[bx + gx * 26 * u, py - 50 * u], [bx + gx * 26 * u, py + 50 * u]], 3.5 * u, O.check);
        p.stroke([[bx - bw, py], [bx + bw, py]], 3.5 * u, O.check);
      }
      // Shirt collar peeking near head
      p.poly([[cx - 75 * u, py - 45 * u], [cx - 42 * u, py - 45 * u], [cx - 42 * u, py + 45 * u], [cx - 75 * u, py + 45 * u]], O.shirt, 0);
    });
    p.inkRing(bPts, ow * 0.95, thick);
    // Relaxed arm resting on blanket
    p.stroke(curve([cx - 42 * u, py - 15 * u], [cx + 5 * u, py - 32 * u - br * 0.4], [cx + 45 * u, py - 10 * u - br * 0.3]), 5.2 * u, armCol);
    p.dot(cx + 45 * u, py - 10 * u - br * 0.3, 5.4 * u, skin, ow * 0.7);
    // Head tilted comfortably on pillow
    const hcx = cx - 102 * u, hcy = py - 24 * u + (opts.headTilt || 0) * 0.6;
    p.rot = [rad(-75 + (opts.headTilt || 0)), hcx, hcy];
    if (O.hijab) drawHat(p, O, H, hcx, hcy, light, thick, ow, u);
    const hp = blobPts(hcx, hcy, H);
    p.shadedFill(hp, skin, mul(skin, [0.96, 0.86, 0.84]), light, H.a, 0.35);
    p.inkRing(hp, ow, thick);
    faceFront(p, hcx, hcy, W, FACE[expr] ? expr : "snore", 0, look, lid, false, skin, O.moustache, O.stout);
    if (O.glasses) {
      for (const s of [-1, 1]) p.ell(hcx + s * 13 * u, hcy, 9.5 * u, 9.5 * u, null, 3.2 * u);
      p.stroke([[hcx - 3.5 * u, hcy], [hcx + 3.5 * u, hcy]], 3 * u, INK);
    }
    if (!O.hijab) drawHat(p, O, H, hcx, hcy, light, thick, ow, u);
    p.rot = null;
    return;
  }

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
      case "temple": return { pts: [s, [X(22), s[1] - 0.2 * HH], [cx + side * (H.a * 0.9), hc - 0.45 * H.b]], front: true };
      case "thumb": return { pts: [s, [X(20), s[1] - 0.08 * HH], [X(42), s[1] - 0.35 * HH]], front: true };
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
    if (O.stripe) {
      for (let sy = chin; sy <= torsoBot; sy += 22 * u) {
        p.stroke([[tcx - 1.3 * T.a, sy], [tcx + 1.3 * T.a, sy]], 9 * u, O.stripe);
      }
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

  if (prop === "sieve") {
    const px = tcx + (facing || 1) * 65 * u, py = chin + 0.35 * HH;
    p.ell(px, py, 44 * u, 16 * u, "#c49652", 4.5 * u);
    p.ell(px, py, 36 * u, 11 * u, "#f7efe0", 2.5 * u);
    for (let sx = -24; sx <= 24; sx += 12) p.stroke([[px + sx * u, py - 8 * u], [px + sx * u, py + 8 * u]], 2 * u, "#9e7438");
  } else if (prop === "baby") {
    const px = tcx + (facing || 1) * 44 * u, py = chin + 0.36 * HH;
    p.ell(px, py, 34 * u, 18 * u, "#ffd9e2", 4 * u, 0, 360, -0.25);
    p.dot(px - 18 * u, py - 8 * u, 14 * u, skin, 3.5 * u);
    p.arc(px - 20 * u, py - 9 * u, 5 * u, 4 * u, 0, 180, 2 * u, INK);
  } else if (prop === "pillow") {
    const px = tcx + (facing || 1) * 52 * u, py = chin + 0.25 * HH;
    p.poly([[px - 28 * u, py - 18 * u], [px + 28 * u, py - 18 * u], [px + 26 * u, py + 18 * u], [px - 26 * u, py + 18 * u]], "#ffe082", 4 * u);
  } else if (prop === "money") {
    const px = tcx + (facing || 1) * 58 * u, py = chin + 0.1 * HH;
    p.poly([[px - 24 * u, py - 14 * u], [px + 24 * u, py - 14 * u], [px + 24 * u, py + 14 * u], [px - 24 * u, py + 14 * u]], "#e05a6d", 4 * u);
    p.dot(px, py, 7 * u, "#fff2e6");
  }

  p.rot = tilt || headTilt ? [rad(tilt), cx, hipY] : null;
  if (headTilt) p.rot = p.rot ? [p.rot[0] + rad(headTilt), cx, chin] : [rad(headTilt), cx, chin];

  if (O.hijab) drawHat(p, O, H, cx, hc, light, thick, ow, u);
  const hp = blobPts(cx, hc, H);
  p.shadedFill(hp, skin, mul(skin, [0.96, 0.86, 0.84]), light, H.a, 0.35);
  p.inkRing(hp, ow, thick);
  faceFront(p, cx, hc, W, FACE[expr] ? expr : "smile", facing, look, lid, false, skin, O.moustache, O.stout);
  if (O.glasses) {
    const gx = cx + 7 * u * facing;
    for (const s of [-1, 1]) p.ell(gx + s * 13 * u, hc, 9.5 * u, 9.5 * u, null, 3.2 * u);
    p.stroke([[gx - 3.5 * u, hc], [gx + 3.5 * u, hc]], 3 * u, INK);
  }
  if (!O.hijab) drawHat(p, O, H, cx, hc, light, thick, ow, u);
  p.rot = null;
};

export const fxDust = (p, t, col = "#f7f0e1") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - t) * 0.8;
  for (let i = 0; i < 7; i++) {
    const a = i * 0.95, r = 35 + t * 145, sz = (32 + (i % 3) * 16) * (1 - t * 0.35);
    p.ell(300 + Math.cos(a) * r, 500 + Math.sin(a) * r * 0.45 - t * 65, sz, sz * 0.75, col, 3);
  }
  g.restore();
};
export const fxDrip = (p) => { p.poly([[300, 320], [322, 385], [300, 415], [278, 385]], "#8fd8ff", 5); };
export const fxSparkle = (p, t) => {
  const g = p.g; g.save(); g.globalAlpha = Math.sin(Math.PI * Math.min(1, Math.max(0, t)));
  const r = 65 * Math.sin(Math.PI * t);
  p.poly([[300, 500 - r], [300 + r * 0.25, 500 - r * 0.25], [300 + r, 500], [300 + r * 0.25, 500 + r * 0.25],
          [300, 500 + r], [300 - r * 0.25, 500 + r * 0.25], [300 - r, 500], [300 - r * 0.25, 500 - r * 0.25]], "#fff5a8", 4);
  g.restore();
};
export const fxCool = (p, t) => {
  const g = p.g; g.save(); g.globalAlpha = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * 0.9;
  const dy = -t * 70;
  p.stroke([[190, 520 + dy], [270, 470 + dy], [350, 510 + dy], [420, 450 + dy]], 12, "#7ae8ff");
  p.arc(410, 440 + dy, 28, 28, -90, 180, 12, "#7ae8ff");
  p.stroke([[210, 590 + dy], [290, 550 + dy], [370, 580 + dy]], 10, "#bdf4ff");
  g.restore();
};
export const fxQuestion = (p, t) => {
  const g = p.g; g.save(); g.globalAlpha = Math.min(1, t * 3);
  p.ell(300, 450, 90, 80, "#ffffff", 7);
  p.arc(298, 425, 34, 34, 170, 410, 16, "#d93b3b");
  p.stroke([[316, 448], [298, 470], [298, 485]], 16, "#d93b3b");
  p.dot(298, 508, 10, "#d93b3b");
  g.restore();
};
export const fxZzz = (p, t) => {
  const g = p.g; g.save(); g.globalAlpha = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * 0.95;
  const dy = -t * 95;
  const drawZ = (cx, cy, s) => p.stroke([[cx - s, cy - s], [cx + s, cy - s], [cx - s, cy + s], [cx + s, cy + s]], 10, "#ffe885");
  drawZ(250, 520 + dy, 24);
  drawZ(315, 450 + dy * 1.15, 32);
  drawZ(380, 370 + dy * 1.3, 40);
  g.restore();
};
export const fxCross = (p, t) => {
  const g = p.g; g.save(); g.globalAlpha = Math.min(1, t * 3);
  p.stroke([[220, 380], [380, 540]], 24, "#e02b2b");
  p.stroke([[380, 380], [220, 540]], 24, "#e02b2b");
  g.restore();
};

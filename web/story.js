import { camFromKeys, idle, blinkAt, lerp, ramp, M, q } from './motion.js';

export const SHOTS = [
  { id: 'hook_jump',            a: 0,    b: 225,  light: 'morning' },
  { id: 'village_reveal',       a: 226,  b: 415,  light: 'morning' },
  { id: 'living_room_tour',     a: 416,  b: 748,  light: 'day' },
  { id: 'city_guest_doubt',     a: 749,  b: 905,  light: 'day' },
  { id: 'unused_foam_bed',      a: 906,  b: 1232, light: 'day' },
  { id: 'family_sand_joy',      a: 1233, b: 1478, light: 'warm' },
  { id: 'why_sand_question',    a: 1479, b: 1612, light: 'warm' },
  { id: 'sieve_clean_sand',     a: 1613, b: 1812, light: 'morning' },
  { id: 'cool_breeze_relief',   a: 1813, b: 2162, light: 'day' },
  { id: 'ancestral_philosophy', a: 2163, b: 2488, light: 'golden' },
  { id: 'night_closeness',      a: 2489, b: 2625, light: 'night' },
  { id: 'city_vs_village_twist',a: 2626, b: 2931, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const LIGHTS = {
  morning: { az: 125, el: 34, sky: '#c4daf5', ground: '#858062', hemi: 1.18, sun: '#fff2db', sunI: 2.5, fog: '#d2e4f5', fogNear: 75, fogFar: 850,
    skyTop: '#4589d6', skyHor: '#cce2f7', sat: 1.12, waterDeep: '#206b8f', waterShal: '#4eb5c9', glint: '#f5fcff', vig: 0.16, shadowExt: 30, lantern: 0 },
  day: { az: 142, el: 54, sky: '#c8def5', ground: '#807e5e', hemi: 1.22, sun: '#fff6e3', sunI: 2.6, fog: '#cfe4f7', fogNear: 80, fogFar: 900,
    skyTop: '#387ad4', skyHor: '#c4dff7', sat: 1.14, waterDeep: '#247296', waterShal: '#55bbd1', glint: '#ffffff', vig: 0.15, shadowExt: 32, lantern: 0 },
  warm: { az: 105, el: 28, sky: '#e6d0b8', ground: '#856d52', hemi: 1.15, sun: '#ffd9a8', sunI: 2.65, fog: '#ebd2b7', fogNear: 75, fogFar: 820,
    skyTop: '#4f7fc4', skyHor: '#ffd7ad', sat: 1.15, waterDeep: '#276787', waterShal: '#62b3bf', glint: '#fff2cc', vig: 0.18, shadowExt: 30, lantern: 0.4 },
  golden: { az: 12, el: 14, sky: '#c4a8c9', ground: '#7a5d48', hemi: 1.08, sun: '#ffc078', sunI: 2.85, fog: '#f5c796', fogNear: 65, fogFar: 780,
    skyTop: '#5f68ab', skyHor: '#ffd08f', sunDisc: '#fff5cc', sunSize: 0.0045, sat: 1.16, gain: '#fff4e4', waterDeep: '#315875', waterShal: '#c49668', glint: '#ffe8b0', vig: 0.22, shadowExt: 28, lantern: 1.6 },
  night: { az: 30, el: 18, sky: '#36446e', ground: '#20263b', hemi: 0.82, sun: '#8aa4e6', sunI: 1.05, fog: '#2b3659', fogNear: 50, fogFar: 650,
    skyTop: '#10152e', skyHor: '#394875', sat: 1.04, gain: '#dce5ff', lift: '#040610', waterDeep: '#132742', waterShal: '#2b4a6e', glint: '#9fb8f0', vig: 0.28, shadowExt: 26, lantern: 3.4 },
};

export const lightFor = (S, f) => {
  if (S.id === 'city_vs_village_twist' && f >= 2775) {
    const L = { ...LIGHTS.night };
    L.vig = lerp(0.24, 0.34, ramp(f, 2775, 2931));
    return L;
  }
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'village_reveal') L.shadowExt = 42;
  return L;
};

const CAM_KEYS = [
  // Shot 1: hook_jump (0..225)
  { f: 0,    pos: [-1.2, 2.1, 4.8],  look: [-0.6, 1.1, -1.2], fov: 40, ease: 'smooth' },
  { f: 115,  pos: [0.5, 2.1, 5.0],   look: [0.8, 1.1, -1.1],  fov: 40, ease: 'smooth' },
  { f: 225,  pos: [1.9, 2.4, 4.6],   look: [1.9, 1.1, -1.0],  fov: 38, ease: 'easeOut' },
  // Shot 2: village_reveal (226..415) - wide coastal aerial framing full arch + village + sea
  { f: 230,  pos: [1.5, 3.0, 7.5],   look: [0.2, 1.8, 0.0],   fov: 42, ease: 'smooth' },
  { f: 340,  pos: [0.0, 9.2, 31.0],  look: [0.0, 2.0, -1.0],  fov: 44, ease: 'easeOut' },
  { f: 415,  pos: [2.5, 9.8, 33.0],  look: [0.0, 2.0, -2.0],  fov: 44, ease: 'smooth' },
  // Shot 3: living_room_tour (416..748) - pans past table/lemari to womanA smoothing sand
  { f: 430,  pos: [-0.2, 2.2, 5.8],  look: [-0.3, 1.2, -2.2], fov: 40, ease: 'smooth' },
  { f: 600,  pos: [1.4, 2.2, 4.8],   look: [1.7, 1.1, -0.8],  fov: 39, ease: 'smooth' },
  { f: 748,  pos: [1.8, 2.1, 4.2],   look: [1.9, 1.0, -1.0],  fov: 38, ease: 'smooth' },
  // Shot 4: city_guest_doubt (749..905) - tight two-shot centered at x=0.55
  { f: 755,  pos: [0.55, 2.0, 4.6],  look: [0.55, 1.2, -0.8], fov: 38, ease: 'smooth' },
  { f: 905,  pos: [0.55, 2.0, 4.3],  look: [0.55, 1.2, -0.8], fov: 38, ease: 'smooth' },
  // Shot 5: unused_foam_bed (906..1232) - both foam bed (-3.1) & visitor (-2.0) framed!
  { f: 930,  pos: [-2.4, 2.2, 4.9],  look: [-2.5, 1.1, -1.3], fov: 40, ease: 'smooth' },
  { f: 1232, pos: [-2.5, 2.1, 4.3],  look: [-2.6, 1.1, -1.4], fov: 39, ease: 'smooth' },
  // Shot 6: family_sand_joy (1233..1478) - pulled back so all 3 fit cleanly!
  { f: 1255, pos: [2.1, 2.3, 5.6],   look: [2.1, 1.1, -1.1],  fov: 40, ease: 'smooth' },
  { f: 1478, pos: [2.1, 2.2, 4.9],   look: [2.1, 1.1, -1.1],  fov: 39, ease: 'smooth' },
  // Shot 7: why_sand_question (1479..1612)
  { f: 1485, pos: [0.8, 1.9, 3.6],   look: [0.9, 1.3, -0.9],  fov: 36, ease: 'smooth' },
  { f: 1612, pos: [0.9, 1.9, 3.3],   look: [1.0, 1.3, -0.9],  fov: 36, ease: 'smooth' },
  // Shot 8: sieve_clean_sand (1613..1812) - beach vignette at x=26, wider to show both + mud pile
  { f: 1614, pos: [26.1, 2.3, -4.2], look: [26.3, 1.1, -13.2], fov: 42, ease: 'smooth' },
  { f: 1812, pos: [26.5, 2.3, -4.6], look: [26.4, 1.1, -13.2], fov: 42, ease: 'smooth' },
  // Shot 9: cool_breeze_relief (1813..2162) - visitor relaxing on sand + manB stretching
  { f: 1814, pos: [1.2, 2.3, 5.4],   look: [1.3, 1.1, -1.0],  fov: 40, ease: 'smooth' },
  { f: 2020, pos: [1.6, 2.2, 4.8],   look: [1.6, 1.1, -1.0],  fov: 39, ease: 'smooth' },
  { f: 2162, pos: [1.8, 2.1, 4.5],   look: [1.7, 1.1, -1.0],  fov: 38, ease: 'smooth' },
  // Shot 10: ancestral_philosophy (2163..2488)
  { f: 2170, pos: [1.2, 2.1, 4.5],   look: [1.6, 1.1, -1.3],  fov: 38, roll: 2.0, ease: 'smooth' },
  { f: 2488, pos: [1.5, 2.0, 3.8],   look: [1.6, 1.1, -1.4],  fov: 37, roll: 2.6, ease: 'smooth' },
  // Shot 11: night_closeness (2489..2625)
  { f: 2495, pos: [2.1, 2.5, 4.8],   look: [2.1, 1.1, -1.0],  fov: 39, ease: 'smooth' },
  { f: 2625, pos: [2.2, 2.7, 5.4],   look: [2.1, 1.1, -1.0],  fov: 40, ease: 'smooth' },
  // Shot 12a: city showroom (2626..2774) at x=-26
  { f: 2627, pos: [-25.8, 2.6, 6.4], look: [-26.0, 1.7, -1.2], fov: 42, ease: 'smooth' },
  { f: 2774, pos: [-25.9, 2.5, 5.8], look: [-26.0, 1.7, -1.2], fov: 41, ease: 'smooth' },
  // Shot 12b: twist sting back to village night (2775..2931)
  { f: 2776, pos: [2.1, 2.4, 4.4],   look: [2.1, 1.1, -1.0],  fov: 38, roll: 3.2, ease: 'easeOut' },
  { f: 2845, pos: [2.0, 2.8, 5.8],   look: [1.5, 1.2, -1.1],  fov: 40, roll: 0.0, ease: 'smooth' },
  { f: 2931, pos: [1.6, 4.4, 11.5],  look: [0.4, 1.6, -1.0],  fov: 42, roll: 0.0, ease: 'smooth' },
];

export const camAt = (f) => camFromKeys(CAM_KEYS, f, {
  kicks: [
    { f: 165, a: 0.14 },
    { f: 2775, a: 0.22 },
  ],
});

export const dofAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'village_reveal' || (S.id === 'city_vs_village_twist' && f > 2860)) return { focus: 18, cInf: 0 };
  if (S.id === 'why_sand_question' || S.id === 'ancestral_philosophy') return { focus: 4.5, cInf: 8 };
  return { focus: 5.8, cInf: 4 };
};

export const worldAt = (f) => {
  let flash = 0;
  for (const cut of [1613, 1813, 2626, 2775]) {
    if (f >= cut && f < cut + 6) flash = 1 - (f - cut) / 6;
  }
  return { flash };
};

const bobAt = (f, seed) => 0.015 * Math.sin(f * 0.18 + seed);

export const actorsAt = (f) => {
  const S = shotAt(f);
  const b0 = blinkAt(f, 3), b1 = blinkAt(f, 7), b2 = blinkAt(f, 11), b3 = blinkAt(f, 17);

  if (S.id === 'hook_jump') {
    const walkU = ramp(f, 0, 120);
    const jumpU = ramp(f, 120, 165);
    const x = f < 120 ? lerp(-2.2, 0.3, walkU) : f < 165 ? lerp(0.3, 1.9, jumpU) : 1.9;
    const y = f < 120 ? 0.25 : f < 165 ? 0.25 + 1.35 * Math.sin(Math.PI * jumpU) : 0.72;
    const step = f < 120 ? (f * 0.05) % 1 : 0;
    const lie = f >= 166;
    return [
      { who: 'manA', x, y: lie ? 0.48 : y, z: lie ? -0.75 : -1.1, groundY: 0.26, facing: 1, expr: f >= 165 ? 'happy' : 'smile', breathe: f * 0.14,
        L: f < 120 ? 'hang' : f < 165 ? 'up' : 'wave', R: f < 120 ? 'hang' : f < 165 ? 'up' : 'wave',
        step, lie, blink: b0, bob: lie ? 0 : bobAt(f, 1), tilt: f >= 120 && f < 165 ? -10 : 0 },
    ];
  }

  if (S.id === 'village_reveal') {
    return [
      { who: 'manA', x: 1.9, y: 0.48, z: -0.75, groundY: 0.26, expr: 'happy', lie: true, breathe: f * 0.14, blink: b0 },
      { who: 'womanA', x: -5.8, y: 0.0, z: 5.5, groundY: 0.02, expr: 'smile', L: 'wave', blink: b1, bob: bobAt(f, 2) },
      { who: 'kidA', x: 5.4, y: 0.0, z: 6.2, groundY: 0.02, expr: 'happy', R: 'up', blink: b2, bob: Math.abs(Math.sin(f * 0.2)) * 0.08 },
    ];
  }

  if (S.id === 'living_room_tour') {
    const smoothX = 1.65 + 0.3 * Math.sin(f * 0.08);
    return [
      { who: 'womanA', x: smoothX, y: 0.25, z: 0.45, groundY: 0.26, facing: 0, expr: 'smile',
        L: 'reach', R: 'reach', blink: b1, bob: bobAt(f, 3), tilt: 6 * Math.sin(f * 0.08) },
    ];
  }

  if (S.id === 'city_guest_doubt') {
    return [
      { who: 'visitor', x: 0.05, y: 0.25, z: -0.65, groundY: 0.26, facing: 1, expr: 'squint',
        L: 'cheek', R: 'hip', prop: 'money', blink: b3, headTilt: -6, bob: bobAt(f, 4) },
      { who: 'manA', x: 1.05, y: 0.25, z: -0.45, groundY: 0.26, facing: -1, expr: 'smile',
        L: 'point', R: 'hip', blink: b0, bob: bobAt(f, 1) },
    ];
  }

  if (S.id === 'unused_foam_bed') {
    const poke = Math.sin(f * 0.14) * 0.1;
    return [
      { who: 'visitor', x: -1.95 + poke, y: 0.25, z: -0.95, groundY: 0.26, facing: -1, expr: 'surprised',
        L: 'reach', R: 'hip', blink: b3, headTilt: 5, bob: bobAt(f, 4) },
    ];
  }

  if (S.id === 'family_sand_joy') {
    const bounce = Math.abs(Math.sin(f * 0.24)) * 0.35;
    return [
      { who: 'kidA', x: 1.45, y: 0.65 + bounce, z: -0.75, groundY: 0.62, facing: 1, expr: 'happy', L: 'up', R: 'up', blink: b2 },
      { who: 'womanB', x: 2.1, y: 0.64, z: -1.15, groundY: 0.62, facing: 0, expr: 'happy', sit: true, prop: 'baby', blink: b1 },
      { who: 'manA', x: 2.75, y: 0.62, z: -0.8, groundY: 0.62, facing: -1, expr: 'smile', sit: true, L: 'wave', blink: b0 },
    ];
  }

  if (S.id === 'why_sand_question') {
    return [
      { who: 'visitor', x: 0.8, y: 0.25, z: -0.7, groundY: 0.26, facing: 1, expr: 'squint',
        L: 'cheek', R: 'point', blink: b3, tilt: 8, headTilt: -8, bob: bobAt(f, 4) },
    ];
  }

  if (S.id === 'sieve_clean_sand') {
    const shake = Math.sin(f * 0.5) * 6;
    return [
      { who: 'manB', x: 25.4, y: 0.0, z: -13.3, groundY: 0.02, facing: 1, expr: 'happy',
        L: 'reach', R: 'reach', prop: 'sieve', tilt: shake, blink: b0, bob: bobAt(f, 2) },
      { who: 'womanA', x: 26.8, y: 0.0, z: -13.3, groundY: 0.02, facing: -1, expr: 'smile',
        L: 'thumb', R: 'hip', blink: b1, bob: bobAt(f, 3) },
    ];
  }

  if (S.id === 'cool_breeze_relief') {
    const u = ramp(f, 1813, 1890);
    return [
      { who: 'visitor', x: 2.0, y: 0.48, z: -0.75, groundY: 0.62, facing: 0, expr: 'happy', lie: true, breathe: f * 0.14, pillowCol: '#ffab91', blink: b3 },
      { who: 'manB', x: 0.55, y: 0.25, z: -0.7, groundY: 0.26, facing: 1, expr: u > 0.5 ? 'happy' : 'tired',
        L: 'up', R: 'up', blink: b0, bob: bobAt(f, 2) },
    ];
  }

  if (S.id === 'ancestral_philosophy') {
    return [
      { who: 'manA', x: 1.55, y: 0.62, z: -1.1, groundY: 0.62, facing: 0, expr: 'smile', sit: true,
        L: 'reach', R: 'temple', blink: b0, headTilt: 4 },
    ];
  }

  if (S.id === 'night_closeness') {
    return [
      { who: 'womanA', x: 1.55, y: 0.48, z: -0.75, groundY: 0.62, expr: 'snore', lie: true, breathe: f * 0.12, pillowCol: '#ffe082', blink: 1 },
      { who: 'kidA', x: 2.65, y: 0.48, z: -0.65, groundY: 0.62, expr: 'snore', lie: true, breathe: f * 0.12 + 1.5, pillowCol: '#80cbc4', blink: 1 },
    ];
  }

  if (f < 2775) {
    const toss = Math.sin(f * 0.25) * 6;
    return [
      { who: 'visitor', x: -26.0, y: 1.05, z: -0.55, groundY: 1.26, facing: 0, expr: 'frown',
        lie: true, breathe: f * 0.25, headTilt: toss, pillowCol: '#fff8e6', blink: b3 },
    ];
  }
  return [
    { who: 'manA', x: 1.35, y: 0.48, z: -1.1, groundY: 0.62, expr: 'snore', lie: true, breathe: f * 0.12, pillowCol: '#ffe082', blink: 1 },
    { who: 'womanA', x: 2.15, y: 0.48, z: -0.65, groundY: 0.62, expr: 'snore', lie: true, breathe: f * 0.12 + 1.2, pillowCol: '#ffab91', blink: 1 },
    { who: 'kidA', x: 2.75, y: 0.48, z: -1.35, groundY: 0.62, expr: 'snore', lie: true, breathe: f * 0.12 + 2.4, pillowCol: '#80cbc4', blink: 1 },
  ];
};

export const fxAt = (f) => {
  const S = shotAt(f);
  const out = [];
  if (S.id === 'hook_jump' && f >= 164 && f <= 200) {
    out.push({ kind: 'dust', x: 1.9, y: 0.9, z: -0.6, t: (f - 164) / 36, scale: 1.4 });
  }
  if (S.id === 'city_guest_doubt' || S.id === 'why_sand_question') {
    out.push({ kind: 'question', x: S.id === 'city_guest_doubt' ? 0.05 : 0.8, y: 2.45, z: -0.6, t: (f % 45) / 45, scale: 0.65 });
  }
  if (S.id === 'unused_foam_bed') {
    out.push({ kind: 'sparkle', x: -3.1, y: 1.3, z: -1.4, t: (f % 36) / 36, scale: 0.8 });
  }
  if (S.id === 'sieve_clean_sand') {
    out.push({ kind: 'dust', x: 26.0, y: 0.9, z: -13.6, t: (f % 24) / 24, scale: 1.1 });
    out.push({ kind: 'cross', x: 29.8, y: 1.15, z: -11.5, t: (f % 45) / 45, scale: 0.95 });
  }
  if (S.id === 'cool_breeze_relief') {
    out.push({ kind: 'cool', x: 2.0, y: 1.5, z: -0.6, t: (f % 38) / 38, scale: 1.0 });
    out.push({ kind: 'sparkle', x: 0.55, y: 1.8, z: -0.6, t: ((f + 15) % 40) / 40, scale: 0.75 });
  }
  if (S.id === 'night_closeness' || (S.id === 'city_vs_village_twist' && f >= 2775)) {
    out.push({ kind: 'zzz', x: 2.1, y: 1.65, z: -0.6, t: (f % 54) / 54, scale: 0.95 });
  }
  if (S.id === 'city_vs_village_twist' && f < 2775) {
    out.push({ kind: 'drip', x: -25.4, y: 2.1, z: -0.7, t: (f % 30) / 30, scale: 0.55 });
  }
  return out;
};

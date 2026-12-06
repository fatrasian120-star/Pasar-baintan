import { camFromKeys, idle, blinkAt, lerp, ramp, M, q } from './motion.js';

export const SHOTS = [
  { id: 'night_sail_reveal',      a: 0,    b: 245,  light: 'night_mist' },
  { id: 'map_compass_empty',      a: 246,  b: 435,  light: 'night_empty' },
  { id: 'kotabaru_title_wide',    a: 436,  b: 600,  light: 'dusk' },
  { id: 'grand_city_vision',      a: 601,  b: 890,  light: 'golden_city' },
  { id: 'city_vanish_approach',   a: 891,  b: 1065, light: 'night_mist' },
  { id: 'coastal_rumors',         a: 1066, b: 1260, light: 'dusk' },
  { id: 'myth_skeptics',          a: 1261, b: 1575, light: 'day' },
  { id: 'archive_1845_map',       a: 1576, b: 1990, light: 'archive' },
  { id: 'pulau_laut_proof',       a: 1991, b: 2180, light: 'archive' },
  { id: 'vanished_kingdom_theory',a: 2181, b: 2670, light: 'fog_blue' },
  { id: 'no_answer_yet',          a: 2671, b: 2795, light: 'night_empty' },
  { id: 'gate_twist',             a: 2796, b: 3015, light: 'night_gate' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const LIGHTS = {
  night_mist: { az: 30, el: 16, sky: '#4b6cb8', ground: '#2a3554', hemi: 1.12, sun: '#c7d9ff', sunI: 1.85, fog: '#1b294a', fogNear: 18, fogFar: 135,
    skyTop: '#070c1c', skyHor: '#233661', sat: 1.24, gain: '#e3ebff', lift: '#03050d', waterDeep: '#09182e', waterShal: '#1b3f66', glint: '#ffd97d', vig: 0.28, shadowExt: 34 },
  night_empty: { az: 35, el: 14, sky: '#394f8a', ground: '#1f2842', hemi: 1.0, sun: '#a8c0f0', sunI: 1.45, fog: '#141c36', fogNear: 18, fogFar: 120,
    skyTop: '#050814', skyHor: '#192547', sat: 1.15, gain: '#d6e0fa', lift: '#02040a', waterDeep: '#081426', waterShal: '#152e4a', glint: '#7a95cc', vig: 0.32, shadowExt: 30 },
  dusk: { az: 18, el: 12, sky: '#8a6f9e', ground: '#473640', hemi: 1.05, sun: '#ffaa70', sunI: 2.2, fog: '#8f749c', fogNear: 35, fogFar: 240,
    skyTop: '#26295c', skyHor: '#e89d82', sunDisc: '#ffe4ad', sunSize: 0.004, sat: 1.12, gain: '#fff0e6', waterDeep: '#183254', waterShal: '#4a6b8a', glint: '#ffd29e', vig: 0.22, shadowExt: 36 },
  golden_city: { az: 25, el: 18, sky: '#384b82', ground: '#242b47', hemi: 1.05, sun: '#ffd875', sunI: 2.1, fog: '#283661', fogNear: 28, fogFar: 220,
    skyTop: '#0b122b', skyHor: '#3c4d85', sat: 1.22, gain: '#fff6e0', waterDeep: '#0d2240', waterShal: '#285282', glint: '#ffe38f', vig: 0.24, shadowExt: 42 },
  day: { az: 135, el: 48, sky: '#b8d6f5', ground: '#6e7356', hemi: 1.18, sun: '#fff4de', sunI: 2.4, fog: '#c4def5', fogNear: 60, fogFar: 450,
    skyTop: '#3a7cd4', skyHor: '#c4e0f7', sat: 1.24, waterDeep: '#1c6387', waterShal: '#4ba3bd', glint: '#ffffff', vig: 0.16, shadowExt: 32 },
  archive: { az: 110, el: 38, sky: '#5c432e', ground: '#2e1e12', hemi: 0.92, sun: '#ffd194', sunI: 1.85, fog: '#2b1c12', fogNear: 14, fogFar: 90,
    skyTop: '#1c120b', skyHor: '#3b2618', sat: 1.08, gain: '#fff0db', waterDeep: '#1a120c', waterShal: '#2e1e12', glint: '#ffd194', vig: 0.30, shadowExt: 22 },
  fog_blue: { az: 30, el: 15, sky: '#364d7a', ground: '#1a2338', hemi: 0.88, sun: '#9cb8ed', sunI: 1.35, fog: '#2e436e', fogNear: 14, fogFar: 110,
    skyTop: '#0d162e', skyHor: '#395285', sat: 1.02, gain: '#e3ecff', waterDeep: '#0c203d', waterShal: '#224773', glint: '#b5ceff', vig: 0.28, shadowExt: 34 },
  night_gate: { az: 25, el: 15, sky: '#4a64a6', ground: '#242e4a', hemi: 1.08, sun: '#ffe08f', sunI: 2.1, fog: '#1a284a', fogNear: 18, fogFar: 150,
    skyTop: '#060b1a', skyHor: '#253866', sat: 1.26, gain: '#fff2d6', waterDeep: '#09182e', waterShal: '#224a78', glint: '#ffd97d', vig: 0.34, shadowExt: 36 },
};

export const lightFor = (S, f) => {
  if (S.id === 'gate_twist' && f < 2926) return { ...LIGHTS.night_empty };
  return { ...LIGHTS[S.light] };
};

const CAM_KEYS = [
  // Shot 1: night_sail_reveal (0..245) - boat glides z=8 -> z=2, camera tracks boat & tilts up to glowing city!
  { f: 0,    pos: [3.2, 2.5, 11.5],  look: [0.2, 2.4, -10.0],  fov: 43, ease: 'smooth' },
  { f: 110,  pos: [3.0, 2.8, 8.8],   look: [0.5, 5.2, -25.0],  fov: 43, ease: 'smooth' },
  { f: 245,  pos: [2.8, 3.4, 6.2],   look: [0.4, 8.5, -34.0],  fov: 44, ease: 'easeOut' },
  // Shot 2: map_compass_empty (246..435) - MCU on pelaut on boat deck, then look to dark empty hill
  { f: 250,  pos: [0.2, 2.1, 5.6],   look: [0.0, 1.5, 1.8],    fov: 40, ease: 'smooth' },
  { f: 340,  pos: [0.2, 2.1, 5.4],   look: [0.0, 1.5, 1.8],    fov: 40, ease: 'smooth' },
  { f: 435,  pos: [1.4, 2.6, 4.2],   look: [0.0, 2.4, -30.0],  fov: 40, ease: 'smooth' },
  // Shot 3: kotabaru_title_wide (436..600) - wide coastal Pulau Laut reveal
  { f: 445,  pos: [-7.5, 3.3, 0.5],  look: [-7.5, 2.0, -19.5], fov: 44, ease: 'smooth' },
  { f: 600,  pos: [-7.5, 4.2, 2.0],  look: [-7.5, 2.1, -20.5], fov: 44, ease: 'smooth' },
  // Shot 4: grand_city_vision (601..890) - panoramic aerial sweep over entire golden Saranjana skyline!
  { f: 610,  pos: [-8.0, 14.0, -10.0], look: [0.0, 12.0, -44.0], fov: 48, roll: -2.5, ease: 'smooth' },
  { f: 760,  pos: [7.5, 22.0, -14.0],  look: [0.0, 14.0, -46.0], fov: 48, roll: 2.0, path: [[0.0, 18.5, -11.5]], ease: 'smooth' },
  { f: 890,  pos: [0.0, 16.0, -18.0],  look: [0.0, 11.5, -44.0], fov: 46, roll: 0.0, ease: 'smooth' },
  // Shot 5: city_vanish_approach (891..1065) - boat approaches shore, city vanishes into fog!
  { f: 895,  pos: [0.8, 2.5, 6.8],   look: [0.0, 3.8, -26.0],  fov: 44, ease: 'smooth' },
  { f: 1065, pos: [0.9, 2.4, 5.2],   look: [0.0, 2.4, -28.0],  fov: 42, ease: 'smooth' },
  // Shot 6: coastal_rumors (1066..1260) - wooden pier at x=26, listening to empty sea
  { f: 1070, pos: [26.0, 2.3, 5.4],  look: [26.0, 1.5, -2.5],  fov: 42, ease: 'smooth' },
  { f: 1260, pos: [26.2, 2.3, 4.9],  look: [26.0, 1.5, -2.5],  fov: 41, ease: 'smooth' },
  // Shot 7: myth_skeptics (1261..1575) - sunny pier skeptic mocks, then freeze on "Masalahnya..."
  { f: 1265, pos: [26.0, 2.3, 4.8],  look: [26.0, 1.5, -2.2],  fov: 41, ease: 'smooth' },
  { f: 1455, pos: [26.0, 2.2, 4.2],  look: [26.0, 1.5, -2.2],  fov: 39, ease: 'smooth' },
  { f: 1575, pos: [26.0, 2.0, 2.4],  look: [26.0, 1.4, -2.5],  fov: 34, ease: 'easeOut' },
  // Shot 8: archive_1845_map (1576..1990) - crane over 1845 antique map table at x=-26!
  { f: 1577, pos: [-25.9, 2.75, 3.8], look: [-25.9, 1.4, -1.2], fov: 44, ease: 'smooth' },
  { f: 1780, pos: [-25.9, 2.65, 3.5], look: [-25.9, 1.4, -1.2], fov: 43, ease: 'smooth' },
  { f: 1990, pos: [-25.9, 2.6, 3.2],  look: [-25.9, 1.4, -1.2], fov: 42, ease: 'smooth' },
  // Shot 9: pulau_laut_proof (1991..2180) - push-in on sejarawan & SARANJANA map circle
  { f: 1995, pos: [-25.9, 2.6, 3.3],  look: [-25.9, 1.4, -1.2], fov: 42, ease: 'smooth' },
  { f: 2180, pos: [-25.9, 2.55, 3.0], look: [-25.9, 1.4, -1.2], fov: 41, ease: 'smooth' },
  // Shot 10: vanished_kingdom_theory (2181..2670) - sunken golden kingdom spires & sweeping mist
  { f: 2182, pos: [0.0, 5.5, 4.0],   look: [0.0, 2.6, -26.0],  fov: 44, ease: 'smooth' },
  { f: 2450, pos: [1.5, 6.8, 5.5],   look: [0.0, 2.0, -25.0],  fov: 44, ease: 'smooth' },
  { f: 2670, pos: [2.5, 4.6, 1.5],   look: [0.0, 2.2, -26.0],  fov: 44, ease: 'smooth' },
  // Shot 11: no_answer_yet (2671..2795) - eerie push-in on pelaut on dark boat deck
  { f: 2675, pos: [0.4, 2.2, 5.6],   look: [0.0, 1.65, 1.5],   fov: 40, ease: 'smooth' },
  { f: 2795, pos: [0.3, 2.1, 5.0],   look: [0.0, 1.65, 1.5],   fov: 39, ease: 'smooth' },
  // Shot 12: gate_twist (2796..3015) - dark horizon, then at f=2926 GERBANG SARANJANA blazes back!
  { f: 2800, pos: [0.0, 3.8, 8.5],   look: [0.0, 5.5, -24.0],  fov: 46, ease: 'smooth' },
  { f: 2925, pos: [0.0, 4.0, 7.5],   look: [0.0, 6.5, -24.0],  fov: 46, ease: 'smooth' },
  { f: 2945, pos: [0.0, 4.6, 9.0],   look: [0.0, 6.8, -23.0],  fov: 46, roll: 2.6, ease: 'easeOut' },
  { f: 3015, pos: [0.0, 5.5, 6.5],   look: [0.0, 7.2, -24.0],  fov: 46, roll: 0.0, ease: 'smooth' },
];

export const camAt = (f) => camFromKeys(CAM_KEYS, f, {
  kicks: [
    { f: 1455, a: 0.14 },
    { f: 2926, a: 0.24 },
  ],
});

export const dofAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'grand_city_vision' || S.id === 'kotabaru_title_wide' || S.id === 'gate_twist') return { focus: 22, cInf: 0 };
  if (S.id === 'archive_1845_map' || S.id === 'pulau_laut_proof') return { focus: 4.0, cInf: 6 };
  return { focus: 6.5, cInf: 3 };
};

export const worldAt = (f) => {
  const S = shotAt(f);
  let flash = 0;
  for (const cut of [601, 1066, 1576, 2181]) {
    if (f >= cut && f < cut + 6) flash = 1 - (f - cut) / 6;
  }

  let boatZ = 2.0, boatX = 0;
  if (S.id === 'night_sail_reveal') boatZ = lerp(8.5, 2.0, ramp(f, 0, 245));
  else if (S.id === 'city_vanish_approach') boatZ = lerp(2.0, -3.0, ramp(f, 891, 1065));
  else if (S.id === 'gate_twist') boatX = -5.5;

  let cityVis = 0;
  if (S.id === 'night_sail_reveal') cityVis = ramp(f, 80, 175);
  else if (S.id === 'grand_city_vision') cityVis = 1;
  else if (S.id === 'city_vanish_approach') cityVis = 1 - ramp(f, 905, 995);
  else if (S.id === 'gate_twist' && f >= 2926) cityVis = ramp(f, 2926, 2965);

  let kingdomVis = 0, kingdomY = 0;
  if (S.id === 'vanished_kingdom_theory') {
    kingdomVis = 1 - ramp(f, 2530, 2575);
    kingdomY = f < 2410 ? lerp(-6, 0, ramp(f, 2181, 2260)) : lerp(0, -11, ramp(f, 2410, 2550));
  }

  let mistAmt = 0.25;
  if (S.id === 'night_sail_reveal' || S.id === 'city_vanish_approach' || S.id === 'gate_twist') mistAmt = 0.85;
  else if (S.id === 'vanished_kingdom_theory') mistAmt = lerp(0.5, 1.0, ramp(f, 2520, 2660));
  else if (S.id === 'day' || S.id === 'archive') mistAmt = 0;

  return { flash, boatX, boatZ, cityVis, kingdomVis, kingdomY, mistAmt };
};

const bobAt = (f, seed) => 0.015 * Math.sin(f * 0.18 + seed);

export const actorsAt = (f, Wstate) => {
  const S = shotAt(f);
  const b0 = blinkAt(f, 3), b1 = blinkAt(f, 7), b2 = blinkAt(f, 11);

  if (S.id === 'night_sail_reveal') {
    return [
      { who: 'pelaut', x: -0.2, y: 0.58, z: Wstate.boatZ + 0.2, groundY: 0.58, facing: 1, expr: f > 120 ? 'surprised' : 'smile',
        L: 'point', R: 'hip', prop: 'lantern', blink: b0, bob: bobAt(f, 1) },
    ];
  }
  if (S.id === 'map_compass_empty') {
    return [
      { who: 'pelaut', x: 0.0, y: 0.58, z: 1.8, groundY: 0.58, facing: -1, expr: 'squint',
        L: 'reach', R: 'cheek', prop: 'compass', blink: b0, headTilt: -6, bob: bobAt(f, 1) },
    ];
  }
  if (S.id === 'city_vanish_approach') {
    return [
      { who: 'pelaut', x: 0.0, y: 0.58, z: Wstate.boatZ, groundY: 0.58, facing: 0, expr: f > 960 ? 'surprised' : 'squint',
        L: 'cheek', R: 'point', blink: b0, bob: bobAt(f, 1) },
    ];
  }
  if (S.id === 'coastal_rumors') {
    return [
      { who: 'pelaut', x: 25.55, y: 0.58, z: -2.2, groundY: 0.58, facing: 1, expr: 'squint', L: 'ear', R: 'hip', blink: b0, bob: bobAt(f, 1) },
      { who: 'warga',  x: 26.45, y: 0.58, z: -2.3, groundY: 0.58, facing: -1, expr: 'surprised', L: 'ear', R: 'point', blink: b1, bob: bobAt(f, 2) },
    ];
  }
  if (S.id === 'myth_skeptics') {
    const freeze = f >= 1455;
    return [
      { who: 'visitor', x: 25.55, y: 0.58, z: -2.0, groundY: 0.58, facing: 1, expr: freeze ? 'surprised' : 'happy',
        L: freeze ? 'cheek' : 'wave', R: 'hip', blink: b2, bob: freeze ? 0 : bobAt(f, 3) },
      { who: 'pelaut',  x: 26.45, y: 0.58, z: -2.1, groundY: 0.58, facing: -1, expr: 'stubborn',
        L: 'point', R: 'hip', prop: 'map', blink: b0, bob: freeze ? 0 : bobAt(f, 1) },
    ];
  }
  if (S.id === 'archive_1845_map' || S.id === 'pulau_laut_proof') {
    return [
      { who: 'sejarawan', x: -25.45, y: 0.25, z: -2.2, groundY: 0.26, facing: 0,
        expr: S.id === 'pulau_laut_proof' ? 'surprised' : 'squint',
        L: 'reach', R: 'point', prop: 'magnifier', blink: b1, headTilt: -5, bob: bobAt(f, 4) },
    ];
  }
  if (S.id === 'no_answer_yet') {
    return [
      { who: 'pelaut', x: 0.0, y: 0.58, z: 1.5, groundY: 0.58, facing: 0, expr: 'squint',
        L: 'hip', R: 'cheek', prop: 'lantern', blink: b0, bob: bobAt(f, 1) },
    ];
  }
  return [];
};

export const fxAt = (f, Wstate) => {
  const S = shotAt(f);
  const out = [];
  if ((S.id === 'map_compass_empty' && f > 310) || (S.id === 'city_vanish_approach' && f > 970)) {
    out.push({ kind: 'question', x: 0.0, y: 2.8, z: Wstate.boatZ, t: (f % 45) / 45, scale: 0.7 });
  }
  if (S.id === 'coastal_rumors') {
    out.push({ kind: 'sound', x: 26.0, y: 2.2, z: -4.2, t: (f % 36) / 36, scale: 1.1 });
  }
  if (S.id === 'myth_skeptics' && f < 1455) {
    out.push({ kind: 'cross', x: 26.0, y: 2.4, z: -1.8, t: (f % 40) / 40, scale: 0.75 });
  }
  if (S.id === 'pulau_laut_proof') {
    out.push({ kind: 'sparkle', x: -25.8, y: 1.4, z: -0.9, t: (f % 34) / 34, scale: 0.7 });
  }
  return out;
};

export const WORDS = [{"w": "Bayangkan", "a": 0, "b": 14}, {"w": "berlayar", "a": 14, "b": 27}, {"w": "malam", "a": 27, "b": 41}, {"w": "hari", "a": 41, "b": 54}, {"w": "melewati", "a": 54, "b": 68}, {"w": "pantai", "a": 68, "b": 82}, {"w": "gelap", "a": 82, "b": 95}, {"w": "Kalimantan,", "a": 95, "b": 109}, {"w": "lalu", "a": 115, "b": 124}, {"w": "tiba-tiba", "a": 124, "b": 133}, {"w": "di", "a": 133, "b": 142}, {"w": "balik", "a": 142, "b": 151}, {"w": "kabut", "a": 151, "b": 160}, {"w": "muncul", "a": 160, "b": 170}, {"w": "siluet", "a": 170, "b": 179}, {"w": "gedung", "a": 179, "b": 188}, {"w": "pencakar", "a": 188, "b": 197}, {"w": "langit", "a": 197, "b": 206}, {"w": "yang", "a": 206, "b": 215}, {"w": "menyala", "a": 215, "b": 224}, {"w": "terang!", "a": 224, "b": 234}, {"w": "Kamu", "a": 255, "b": 267}, {"w": "mengecek", "a": 267, "b": 279}, {"w": "peta", "a": 279, "b": 291}, {"w": "dan", "a": 291, "b": 303}, {"w": "kompas,", "a": 303, "b": 315}, {"w": "tapi", "a": 319, "b": 328}, {"w": "di", "a": 328, "b": 337}, {"w": "titik", "a": 337, "b": 345}, {"w": "itu", "a": 345, "b": 354}, {"w": "seharusnya", "a": 354, "b": 363}, {"w": "cuma", "a": 363, "b": 371}, {"w": "ada", "a": 371, "b": 380}, {"w": "bukit", "a": 380, "b": 388}, {"w": "kosong", "a": 388, "b": 397}, {"w": "dan", "a": 397, "b": 406}, {"w": "laut", "a": 406, "b": 414}, {"w": "lepas.", "a": 414, "b": 423}, {"w": "Itulah", "a": 439, "b": 452}, {"w": "kisah", "a": 452, "b": 466}, {"w": "misteri", "a": 466, "b": 479}, {"w": "Kota", "a": 479, "b": 492}, {"w": "Saranjana", "a": 492, "b": 505}, {"w": "di", "a": 505, "b": 519}, {"w": "Kabupaten", "a": 519, "b": 532}, {"w": "Kotabaru,", "a": 532, "b": 545}, {"w": "Kalimantan", "a": 549, "b": 563}, {"w": "Selatan.", "a": 563, "b": 577}, {"w": "Menurut", "a": 601, "b": 612}, {"w": "cerita", "a": 612, "b": 622}, {"w": "rakyat", "a": 622, "b": 633}, {"w": "setempat,", "a": 633, "b": 643}, {"w": "Saranjana", "a": 652, "b": 664}, {"w": "adalah", "a": 664, "b": 675}, {"w": "kota", "a": 675, "b": 687}, {"w": "gaib", "a": 687, "b": 698}, {"w": "yang", "a": 698, "b": 709}, {"w": "dihuni", "a": 709, "b": 721}, {"w": "peradaban", "a": 721, "b": 732}, {"w": "jauh", "a": 732, "b": 744}, {"w": "lebih", "a": 744, "b": 755}, {"w": "maju", "a": 755, "b": 766}, {"w": "daripada", "a": 766, "b": 778}, {"w": "kota", "a": 778, "b": 789}, {"w": "biasa.", "a": 789, "b": 801}, {"w": "Bangunannya", "a": 812, "b": 828}, {"w": "menjulang", "a": 828, "b": 844}, {"w": "tinggi,", "a": 844, "b": 860}, {"w": "jalanannya", "a": 865, "b": 876}, {"w": "rapi,", "a": 876, "b": 887}, {"w": "dan", "a": 891, "b": 904}, {"w": "cahaya", "a": 904, "b": 917}, {"w": "lampunya", "a": 917, "b": 930}, {"w": "berkilau—namun", "a": 930, "b": 942}, {"w": "mendadak", "a": 942, "b": 955}, {"w": "hilang", "a": 955, "b": 968}, {"w": "tanpa", "a": 968, "b": 981}, {"w": "jejak", "a": 981, "b": 994}, {"w": "begitu", "a": 994, "b": 1006}, {"w": "orang", "a": 1006, "b": 1019}, {"w": "awam", "a": 1019, "b": 1032}, {"w": "mencoba", "a": 1032, "b": 1045}, {"w": "mendekat.", "a": 1045, "b": 1058}, {"w": "Banyak", "a": 1070, "b": 1081}, {"w": "pelaut", "a": 1081, "b": 1091}, {"w": "dan", "a": 1091, "b": 1101}, {"w": "warga", "a": 1101, "b": 1112}, {"w": "pesisir", "a": 1112, "b": 1122}, {"w": "bersumpah", "a": 1122, "b": 1133}, {"w": "pernah", "a": 1133, "b": 1143}, {"w": "mendengar", "a": 1143, "b": 1153}, {"w": "suara", "a": 1153, "b": 1164}, {"w": "keramaian", "a": 1164, "b": 1174}, {"w": "kota", "a": 1174, "b": 1185}, {"w": "dari", "a": 1185, "b": 1195}, {"w": "arah", "a": 1195, "b": 1206}, {"w": "pantai", "a": 1206, "b": 1216}, {"w": "yang", "a": 1216, "b": 1226}, {"w": "sunyi", "a": 1226, "b": 1237}, {"w": "itu.", "a": 1237, "b": 1247}, {"w": "Awalnya", "a": 1261, "b": 1273}, {"w": "semua", "a": 1273, "b": 1284}, {"w": "orang", "a": 1284, "b": 1295}, {"w": "berpikir", "a": 1295, "b": 1306}, {"w": "Saranjana", "a": 1306, "b": 1317}, {"w": "hanyalah", "a": 1317, "b": 1328}, {"w": "dongeng", "a": 1328, "b": 1340}, {"w": "mistis", "a": 1340, "b": 1351}, {"w": "yang", "a": 1351, "b": 1362}, {"w": "dibesar-besarkan", "a": 1362, "b": 1373}, {"w": "dari", "a": 1373, "b": 1384}, {"w": "mulut", "a": 1384, "b": 1395}, {"w": "ke", "a": 1395, "b": 1407}, {"w": "mulut.", "a": 1407, "b": 1418}, {"w": "Masalahnya,", "a": 1429, "b": 1455}, {"w": "fakta", "a": 1459, "b": 1470}, {"w": "sejarah", "a": 1470, "b": 1481}, {"w": "justru", "a": 1481, "b": 1492}, {"w": "memunculkan", "a": 1492, "b": 1503}, {"w": "tanda", "a": 1503, "b": 1514}, {"w": "tanya", "a": 1514, "b": 1525}, {"w": "baru", "a": 1525, "b": 1536}, {"w": "yang", "a": 1536, "b": 1547}, {"w": "lebih", "a": 1547, "b": 1557}, {"w": "aneh!", "a": 1557, "b": 1568}, {"w": "Dalam", "a": 1581, "b": 1595}, {"w": "penelitian", "a": 1595, "b": 1609}, {"w": "sejarah,", "a": 1609, "b": 1623}, {"w": "nama", "a": 1629, "b": 1641}, {"w": "Saranjana", "a": 1641, "b": 1652}, {"w": "ternyata", "a": 1652, "b": 1664}, {"w": "tercantum", "a": 1664, "b": 1676}, {"w": "di", "a": 1676, "b": 1688}, {"w": "berbagai", "a": 1688, "b": 1700}, {"w": "dokumen", "a": 1700, "b": 1711}, {"w": "kuno", "a": 1711, "b": 1723}, {"w": "abad", "a": 1723, "b": 1735}, {"w": "kesembilan", "a": 1735, "b": 1747}, {"w": "belas.", "a": 1747, "b": 1758}, {"w": "Mulai", "a": 1767, "b": 1776}, {"w": "dari", "a": 1776, "b": 1784}, {"w": "peta", "a": 1784, "b": 1793}, {"w": "Salomon", "a": 1793, "b": 1802}, {"w": "Muller", "a": 1802, "b": 1811}, {"w": "tahun", "a": 1811, "b": 1820}, {"w": "seribu", "a": 1820, "b": 1828}, {"w": "delapan", "a": 1828, "b": 1837}, {"w": "ratus", "a": 1837, "b": 1846}, {"w": "empat", "a": 1846, "b": 1855}, {"w": "puluh", "a": 1855, "b": 1864}, {"w": "lima,", "a": 1864, "b": 1872}, {"w": "peta", "a": 1881, "b": 1894}, {"w": "Isaac", "a": 1894, "b": 1907}, {"w": "Dornseiffen,", "a": 1907, "b": 1920}, {"w": "sampai", "a": 1920, "b": 1933}, {"w": "kamus", "a": 1933, "b": 1946}, {"w": "geografi", "a": 1946, "b": 1959}, {"w": "Hindia", "a": 1959, "b": 1972}, {"w": "Belanda.", "a": 1972, "b": 1985}, {"w": "Wilayah", "a": 1996, "b": 2006}, {"w": "itu", "a": 2006, "b": 2017}, {"w": "dulu", "a": 2017, "b": 2027}, {"w": "benar-benar", "a": 2027, "b": 2037}, {"w": "diakui", "a": 2037, "b": 2048}, {"w": "di", "a": 2048, "b": 2058}, {"w": "atas", "a": 2058, "b": 2068}, {"w": "kertas", "a": 2068, "b": 2079}, {"w": "resmi,", "a": 2079, "b": 2089}, {"w": "tepatnya", "a": 2097, "b": 2108}, {"w": "di", "a": 2108, "b": 2118}, {"w": "sekitar", "a": 2118, "b": 2129}, {"w": "pesisir", "a": 2129, "b": 2139}, {"w": "selatan", "a": 2139, "b": 2150}, {"w": "Pulau", "a": 2150, "b": 2160}, {"w": "Laut!", "a": 2160, "b": 2171}, {"w": "Lalu", "a": 2184, "b": 2194}, {"w": "mengapa", "a": 2194, "b": 2203}, {"w": "wilayah", "a": 2203, "b": 2213}, {"w": "yang", "a": 2213, "b": 2223}, {"w": "pernah", "a": 2223, "b": 2233}, {"w": "ada", "a": 2233, "b": 2243}, {"w": "di", "a": 2243, "b": 2253}, {"w": "peta", "a": 2253, "b": 2262}, {"w": "resmi", "a": 2262, "b": 2272}, {"w": "itu", "a": 2272, "b": 2282}, {"w": "kini", "a": 2282, "b": 2292}, {"w": "menghilang", "a": 2292, "b": 2302}, {"w": "tanpa", "a": 2302, "b": 2312}, {"w": "bekas", "a": 2312, "b": 2321}, {"w": "dan", "a": 2321, "b": 2331}, {"w": "berubah", "a": 2331, "b": 2341}, {"w": "menjadi", "a": 2341, "b": 2351}, {"w": "legenda", "a": 2351, "b": 2361}, {"w": "kota", "a": 2361, "b": 2370}, {"w": "tak", "a": 2370, "b": 2380}, {"w": "kasat", "a": 2380, "b": 2390}, {"w": "mata?", "a": 2390, "b": 2400}, {"w": "Sebagian", "a": 2411, "b": 2423}, {"w": "menduga", "a": 2423, "b": 2435}, {"w": "wilayah", "a": 2435, "b": 2447}, {"w": "itu", "a": 2447, "b": 2459}, {"w": "dulunya", "a": 2459, "b": 2471}, {"w": "kerajaan", "a": 2471, "b": 2483}, {"w": "kecil", "a": 2483, "b": 2495}, {"w": "yang", "a": 2495, "b": 2507}, {"w": "tenggelam", "a": 2507, "b": 2519}, {"w": "atau", "a": 2519, "b": 2531}, {"w": "pindah,", "a": 2531, "b": 2543}, {"w": "sementara", "a": 2551, "b": 2564}, {"w": "yang", "a": 2564, "b": 2576}, {"w": "lain", "a": 2576, "b": 2589}, {"w": "percaya", "a": 2589, "b": 2601}, {"w": "batas", "a": 2601, "b": 2614}, {"w": "dunianya", "a": 2614, "b": 2626}, {"w": "memang", "a": 2626, "b": 2639}, {"w": "tertutup", "a": 2639, "b": 2652}, {"w": "kabut.", "a": 2652, "b": 2664}, {"w": "Hingga", "a": 2677, "b": 2690}, {"w": "kini", "a": 2690, "b": 2704}, {"w": "tak", "a": 2704, "b": 2717}, {"w": "ada", "a": 2717, "b": 2730}, {"w": "jawaban", "a": 2730, "b": 2744}, {"w": "pasti.", "a": 2744, "b": 2757}, {"w": "Yang", "a": 2772, "b": 2783}, {"w": "jelas,", "a": 2783, "b": 2794}, {"w": "kalau", "a": 2800, "b": 2809}, {"w": "suatu", "a": 2809, "b": 2819}, {"w": "malam", "a": 2819, "b": 2828}, {"w": "kamu", "a": 2828, "b": 2837}, {"w": "melihat", "a": 2837, "b": 2846}, {"w": "cahaya", "a": 2846, "b": 2855}, {"w": "kota", "a": 2855, "b": 2865}, {"w": "di", "a": 2865, "b": 2874}, {"w": "tempat", "a": 2874, "b": 2883}, {"w": "yang", "a": 2883, "b": 2892}, {"w": "seharusnya", "a": 2892, "b": 2902}, {"w": "gelap,", "a": 2902, "b": 2911}, {"w": "mungkin", "a": 2927, "b": 2940}, {"w": "kamu", "a": 2940, "b": 2954}, {"w": "sedang", "a": 2954, "b": 2967}, {"w": "menatap", "a": 2967, "b": 2981}, {"w": "gerbang", "a": 2981, "b": 2994}, {"w": "Saranjana!", "a": 2994, "b": 3008}];
export const wordAt = (f, obj = false) => { const w = WORDS.find((x) => f >= x.a && f < x.b); return obj ? (w || null) : (w ? w.w : ""); };

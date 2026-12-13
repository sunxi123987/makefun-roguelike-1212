// Paper Crane Post — original SVG art. Every enemy, card illustration and
// icon is drawn here as flat origami facets / ink shapes: no emoji, no
// external assets. render.js asks for art by id; data.js stays pure rules.

const P = (pts, fill, extra = '') => `<polygon points="${pts}" fill="${fill}" ${extra}/>`;
const C = (cx, cy, r, fill, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" ${extra}/>`;
const E = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;

// ---- the hero: Wren, the paper crane courier ------------------------------
export function craneSvg(cls = '') {
  return `<svg class="${cls}" viewBox="0 0 320 240" role="img" aria-label="Wren, a paper crane carrying a sealed letter">
    ${P('158,126 18,44 112,140', '#f6ecd7')}${P('158,126 112,140 146,192', '#e0c896')}
    ${P('158,126 292,20 198,134', '#fffaf0')}${P('158,126 198,134 178,196', '#d9c08d')}
    ${P('146,192 178,196 162,222', '#c9ab72')}
    ${P('198,134 258,84 292,20 236,124', '#efe0c2')}${P('236,124 292,20 266,132', '#e8d5ae')}
    ${P('112,140 158,126 132,168', '#efe0c2')}
    ${C(276, 40, 5.5, '#1d2440')}${P('292,20 318,32 290,44', '#d64533')}
    <g transform="rotate(-8 150 158)">
      <rect x="112" y="140" width="76" height="48" rx="4" fill="#fffdf4" stroke="#b98d4f" stroke-width="2.5"/>
      <polyline points="112,142 150,170 188,142" fill="none" stroke="#b98d4f" stroke-width="2.5"/>
      ${C(150, 172, 10, '#d64533')}
      <text x="150" y="178" text-anchor="middle" font-size="12" fill="#fff" font-family="Georgia">封</text>
    </g>
    <path d="M40,214 Q120,196 200,212 T310,206" fill="none" stroke="#e9b44c" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" opacity=".8"/>
  </svg>`;
}

// ---- enemies: one origami portrait per foe --------------------------------
const ENEMY_ART = {
  'censor-owl': () => `
    ${P('70,70 44,18 104,44', '#5b4a8a')}${P('170,70 196,18 136,44', '#5b4a8a')}
    ${P('120,34 186,84 172,196 120,222 68,196 54,84', '#7a68b0')}
    ${P('120,34 186,84 120,120', '#8d7cc2')}${P('120,34 54,84 120,120', '#6a58a0')}
    ${P('62,110 20,176 66,196', '#4c3d78')}${P('178,110 220,176 174,196', '#4c3d78')}
    ${C(92, 96, 27, '#f6ecd7')}${C(148, 96, 27, '#f6ecd7')}
    ${C(92, 96, 13, '#1d2440')}${C(148, 96, 13, '#1d2440')}
    ${C(97, 90, 4, '#fff')}${C(153, 90, 4, '#fff')}
    ${P('120,112 106,128 134,128', '#e9b44c')}
    ${P('88,150 152,150 140,208 100,208', '#efe0c2')}
    <rect x="104" y="158" width="32" height="32" rx="4" fill="#d64533" transform="rotate(-8 120 174)"/>
    <text x="120" y="183" text-anchor="middle" font-size="21" fill="#fff" font-family="Georgia" transform="rotate(-8 120 174)">禁</text>`,
  'storm-kite': () => `
    ${P('118,108 6,26 52,118 96,132', '#c65b39')}${P('122,108 234,26 188,118 144,132', '#e0714a')}
    ${P('118,108 52,118 108,150', '#a84a2c')}${P('122,108 188,118 132,150', '#c65b39')}
    ${P('120,66 152,118 136,190 120,214 104,190 88,118', '#f2a65a')}
    ${P('120,66 152,118 120,140', '#f7bc7d')}${P('104,190 120,214 96,224', '#8a3b22')}
    ${P('136,190 120,214 144,224', '#8a3b22')}
    ${C(120, 92, 24, '#fff3e0')}${P('120,92 104,110 136,110', '#e9b44c')}
    ${C(110, 86, 5, '#1d2440')}${C(130, 86, 5, '#1d2440')}
    <path d="M96,196 q-16,22 -34,20 M144,196 q16,22 34,20" stroke="#d64533" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  'ink-blot': () => `
    <path d="M120,30 C168,30 196,72 192,118 C214,140 206,176 182,180 C186,208 152,222 138,196 C126,220 92,216 92,190 C66,206 40,182 56,158 C30,146 36,104 60,94 C58,56 84,30 120,30 Z" fill="#2b2350"/>
    <path d="M120,30 C150,30 176,54 186,88 C150,66 96,64 62,90 C66,52 88,30 120,30 Z" fill="#453a7d"/>
    ${C(94, 104, 17, '#f6ecd7')}${C(146, 104, 17, '#f6ecd7')}
    ${C(94, 108, 8, '#1d2440')}${C(146, 108, 8, '#1d2440')}
    <path d="M96,146 q24,16 48,0" stroke="#e9b44c" stroke-width="6" fill="none" stroke-linecap="round"/>
    ${C(52, 52, 7, '#453a7d')}${C(196, 66, 9, '#453a7d')}${C(178, 34, 5, '#6a58a0')}${C(38, 120, 6, '#6a58a0')}
    <path d="M74,196 q-8,20 -26,24 M166,196 q8,20 26,24" stroke="#2b2350" stroke-width="13" fill="none" stroke-linecap="round"/>`,
  'wax-golem': () => `
    ${P('120,8 136,44 120,66 104,44', '#f2a65a')}${P('120,24 129,44 120,58 111,44', '#ffd98a')}
    ${P('78,70 162,70 172,214 68,214', '#e8d5ae')}${P('120,70 162,70 172,214 120,214', '#d9c08d')}
    <path d="M84,70 q4,34 -6,44 q16,8 18,-16 M156,70 q-2,28 8,40 q-16,6 -18,-14" fill="#f6ecd7"/>
    ${C(102, 116, 8, '#1d2440')}${C(138, 116, 8, '#1d2440')}
    <path d="M98,146 h44" stroke="#8a6a34" stroke-width="7" stroke-linecap="round"/>
    ${P('78,110 30,150 44,176 76,150', '#c9ab72')}${P('162,110 210,150 196,176 164,150', '#c9ab72')}
    <rect x="104" y="164" width="32" height="32" rx="4" fill="#d64533" transform="rotate(6 120 180)"/>
    <text x="120" y="189" text-anchor="middle" font-size="20" fill="#fff" font-family="Georgia" transform="rotate(6 120 180)">封</text>`,
  'post-bat': () => `
    ${P('104,96 8,44 26,110 4,128 52,140 44,176 96,150', '#4c3d78')}
    ${P('136,96 232,44 214,110 236,128 188,140 196,176 144,150', '#5b4a8a')}
    ${P('120,58 158,96 146,176 120,198 94,176 82,96', '#7a68b0')}
    ${P('92,72 78,30 112,54', '#4c3d78')}${P('148,72 162,30 128,54', '#4c3d78')}
    ${C(104, 104, 7, '#ffd98a')}${C(136, 104, 7, '#ffd98a')}
    ${P('108,128 116,128 112,142', '#fff')}${P('124,128 132,128 128,142', '#fff')}
    <g transform="rotate(6 120 188)"><rect x="92" y="172" width="56" height="34" rx="3" fill="#fffdf4" stroke="#b98d4f" stroke-width="2"/>
    <polyline points="92,174 120,194 148,174" fill="none" stroke="#b98d4f" stroke-width="2"/></g>`,
  'ribbon-serpent': () => `
    <path d="M60,206 C150,206 190,168 128,146 C66,124 84,84 150,80" fill="none" stroke="#2a9d8f" stroke-width="34" stroke-linecap="round"/>
    <path d="M60,206 C150,206 190,168 128,146 C66,124 84,84 150,80" fill="none" stroke="#37b8a6" stroke-width="34" stroke-dasharray="4 26" stroke-linecap="round" opacity=".55"/>
    ${P('150,44 206,66 196,112 142,116 128,76', '#2a9d8f')}${P('150,44 206,66 168,84', '#37b8a6')}
    ${C(172, 74, 8, '#1d2440')}${C(175, 71, 3, '#fff')}
    <path d="M202,96 q26,4 34,-8 M236,88 l12,-8 M236,88 l14,2" stroke="#d64533" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${P('140,50 118,18 152,34', '#e9b44c')}`,
  'hail-imp': () => `
    ${P('120,44 178,96 162,196 120,220 78,196 62,96', '#7fb3d9')}
    ${P('120,44 178,96 120,128', '#a8cdea')}${P('120,44 62,96 120,128', '#5f97c4')}
    ${P('78,66 44,14 96,44', '#dff1fc')}${P('162,66 196,14 144,44', '#dff1fc')}
    ${C(98, 108, 9, '#1d2440')}${C(142, 108, 9, '#1d2440')}
    <path d="M92,150 q28,-18 56,0 l-8,16 h-40 Z" fill="#1d2440"/>
    ${P('104,142 112,142 108,156', '#fff')}${P('128,142 136,142 132,156', '#fff')}
    ${P('66,140 22,110 30,168 62,178', '#5f97c4')}${P('174,140 218,110 210,168 178,178', '#5f97c4')}
    ${P('120,168 132,192 120,210 108,192', '#dff1fc')}`,
  'tornado-herald': () => `
    <path d="M36,52 Q120,20 204,52 Q196,84 150,88 Q196,104 172,128 Q140,148 132,168 Q128,196 120,222 Q112,196 108,168 Q100,148 68,128 Q44,104 90,88 Q44,84 36,52 Z" fill="#8d99c9"/>
    <path d="M36,52 Q120,20 204,52 Q200,72 172,82 Q120,58 68,82 Q40,72 36,52 Z" fill="#c3cbe8"/>
    <path d="M68,128 Q120,108 172,128 Q160,144 132,150 Q120,138 108,150 Q80,144 68,128 Z" fill="#6a78ad"/>
    ${C(100, 66, 7, '#1d2440')}${C(140, 66, 7, '#1d2440')}
    <path d="M104,88 q16,10 32,0" stroke="#1d2440" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g transform="rotate(-18 34 140)"><rect x="16" y="128" width="36" height="24" rx="3" fill="#fffdf4"/></g>
    <g transform="rotate(22 208 150)"><rect x="190" y="138" width="36" height="24" rx="3" fill="#f6ecd7"/></g>
    ${P('196,96 214,84 210,108', '#e9b44c')}`,
  'elite-postmaster': () => `
    ${P('120,96 176,130 188,224 52,224 64,130', '#232a52')}
    ${P('120,96 150,150 120,224 90,150', '#f6ecd7')}${P('120,110 134,150 120,196 106,150', '#d64533')}
    <rect x="82" y="18" width="76" height="66" rx="6" fill="#141936"/>
    <rect x="82" y="62" width="76" height="14" fill="#d64533"/>
    ${E(120, 88, 66, 13, '#141936')}
    ${C(120, 112, 30, '#e8c39a')}
    ${C(108, 108, 5, '#1d2440')}${C(132, 108, 5, '#1d2440')}
    <path d="M104,130 q16,-8 32,0 l-4,12 h-24 Z" fill="#39406b"/>
    <g transform="rotate(24 196 150)"><rect x="188" y="96" width="14" height="84" rx="6" fill="#8a6a34"/>
    <rect x="168" y="172" width="54" height="34" rx="5" fill="#d64533"/>
    <text x="195" y="197" text-anchor="middle" font-size="22" fill="#fff" font-family="Georgia">拒</text></g>
    ${P('66,140 26,186 48,202 72,168', '#232a52')}`,
  'elite-thunder': () => `
    <rect x="48" y="34" width="144" height="178" rx="14" fill="#8a6a34"/>
    <rect x="62" y="48" width="116" height="150" rx="8" fill="#f6ecd7"/>
    ${[76, 112, 148].map((y) => `<line x1="62" y1="${y}" x2="178" y2="${y}" stroke="#8a6a34" stroke-width="5"/>`).join('')}
    ${[84, 106, 128, 150].map((x) => C(x, 62, 11, '#d64533')).join('')}
    ${[84, 106, 128].map((x) => C(x, 94, 11, '#2a9d8f')).join('')}${C(150, 94, 11, '#e9b44c')}
    ${[106, 128, 150].map((x) => C(x, 130, 11, '#39406b')).join('')}${C(84, 130, 11, '#e9b44c')}
    ${C(100, 172, 8, '#1d2440')}${C(140, 172, 8, '#1d2440')}
    <path d="M104,190 h32" stroke="#1d2440" stroke-width="6" stroke-linecap="round"/>
    ${P('120,6 138,34 122,34 134,58 102,26 118,26', '#ffd23e')}`,
  'boss-storm': () => `
    ${P('120,52 204,104 192,226 48,226 36,104', '#3a2a5e')}
    ${P('120,52 204,104 120,150', '#4c3d78')}${P('120,52 36,104 120,150', '#2e2150')}
    ${P('70,66 30,8 96,40', '#d64533')}${P('170,66 210,8 144,40', '#d64533')}
    ${C(120, 104, 52, '#d9a06b')}
    <path d="M78,88 q18,-14 34,-4 M162,88 q-18,-14 -34,-4" stroke="#1d2440" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${C(98, 104, 8, '#a92f21')}${C(142, 104, 8, '#a92f21')}
    <path d="M92,140 q28,-16 56,0 l-8,20 h-40 Z" fill="#1d2440"/>
    ${P('104,132 114,132 109,148', '#fff')}${P('126,132 136,132 131,148', '#fff')}
    ${P('120,158 152,196 120,226 88,196', '#f6ecd7')}
    <rect x="102" y="176" width="36" height="36" rx="5" fill="#d64533" transform="rotate(-6 120 194)"/>
    <text x="120" y="202" text-anchor="middle" font-size="24" fill="#fff" font-family="Georgia" transform="rotate(-6 120 194)">嵐</text>
    <g transform="rotate(-20 30 160)"><rect x="22" y="104" width="15" height="76" rx="7" fill="#8a6a34"/>
    <rect x="2" y="172" width="56" height="36" rx="5" fill="#a92f21"/>
    <text x="30" y="199" text-anchor="middle" font-size="23" fill="#fff" font-family="Georgia">返</text></g>
    <path d="M196,150 q30,-6 34,22 q-20,14 -40,2 Z" fill="#8d99c9"/>
    <path d="M18,44 Q120,-16 222,44" fill="none" stroke="#e9b44c" stroke-width="7" stroke-dasharray="3 14" stroke-linecap="round"/>
    ${P('36,104 6,196 40,182 30,226 58,200', '#2e2150')}${P('204,104 234,196 200,182 210,226 182,200', '#2e2150')}
    <path d="M64,84 l-16,-12 M176,84 l16,-12" stroke="#ffd23e" stroke-width="6" stroke-linecap="round"/>`,
};

export function enemyArt(id, cls = '') {
  const draw = ENEMY_ART[id] || ENEMY_ART['ink-blot'];
  return `<svg class="${cls}" viewBox="0 0 240 240" role="img" aria-hidden="true">${draw()}</svg>`;
}

// ---- small icons (24px grid, currentColor strokes) ------------------------
const ICONS = {
  sword: '<path d="M5 19 L16.5 7.5 M14 4 l6 6 -3.5 1 L13 7.5 Z M5 15 l4 4 M3.5 20.5 l2-2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
  shield: '<path d="M12 3 l7 2.5 V11 c0 5 -3 8.5 -7 10 c-4 -1.5 -7 -5 -7 -10 V5.5 Z" fill="currentColor" opacity=".9"/>',
  up: '<path d="M12 20 V6 M5.5 12 L12 5.5 L18.5 12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  spiral: '<path d="M12 12 m0 -2 a2 2 0 1 1 -2 2 a4.5 4.5 0 1 1 4.5 -4.5 a7.5 7.5 0 1 1 -7.5 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  ink: '<path d="M12 3 C12 3 5.5 11 5.5 15 a6.5 6.5 0 0 0 13 0 C18.5 11 12 3 12 3Z" fill="currentColor"/>',
  heart: '<path d="M12 20.5 C6 16 3 12.6 3 9.2 C3 6.4 5.1 4.5 7.6 4.5 C9.4 4.5 11 5.6 12 7 C13 5.6 14.6 4.5 16.4 4.5 C18.9 4.5 21 6.4 21 9.2 C21 12.6 18 16 12 20.5Z" fill="currentColor"/>',
  coin: '<circle cx="12" cy="12" r="8.5" fill="currentColor"/><circle cx="12" cy="12" r="5" fill="none" stroke="#7a5410" stroke-width="1.8"/>',
  deck: '<rect x="6" y="4" width="13" height="17" rx="2" fill="currentColor" opacity=".55"/><rect x="3.5" y="6.5" width="13" height="17" rx="2" fill="currentColor" transform="rotate(-7 10 15)"/>',
  map: '<path d="M4 20 C8 12 10 16 13 10 C15.5 5 18 7 20 4" fill="none" stroke="currentColor" stroke-width="2.4" stroke-dasharray="1 4" stroke-linecap="round"/><circle cx="4" cy="20" r="2.6" fill="currentColor"/><circle cx="20" cy="4" r="2.6" fill="currentColor"/>',
  skull: '<path d="M12 3 a8 8 0 0 1 8 8 c0 3 -1.6 4.6 -3.4 5.6 V20 h-9.2 v-3.4 C5.6 15.6 4 14 4 11 a8 8 0 0 1 8 -8Z" fill="currentColor"/><circle cx="8.8" cy="11.5" r="2" fill="#1d2440"/><circle cx="15.2" cy="11.5" r="2" fill="#1d2440"/>',
  shop: '<path d="M4 9 l1.2 -4 h13.6 L20 9 a3.4 3.4 0 0 1 -6.8 0 a3.4 3.4 0 0 1 -6.4 0 A3.4 3.4 0 0 1 4 9Z M6 13.5 V20 h12 v-6.5" fill="currentColor"/>',
  fire: '<path d="M12 3 C13.5 7 17.5 9.5 17.5 14 a5.5 5.5 0 0 1 -11 0 C6.5 10.5 9.5 8.5 10 5.5 C11 7 11.8 7.6 12.6 7.8 C12.2 6 12 4.5 12 3Z" fill="currentColor"/>',
  question: '<path d="M9.5 9.2 A2.8 2.8 0 1 1 12 12 v2.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="18.6" r="1.9" fill="currentColor"/>',
  gift: '<rect x="4" y="10" width="16" height="10" rx="1.5" fill="currentColor"/><rect x="10.6" y="10" width="2.8" height="10" fill="#1d2440" opacity=".35"/><path d="M12 10 C8 10 6 7.8 7.4 5.6 C8.8 3.4 12 5.4 12 10 C12 5.4 15.2 3.4 16.6 5.6 C18 7.8 16 10 12 10Z" fill="currentColor"/>',
  boss: '<path d="M6 4 L3 10 l5 1 M18 4 l3 6 -5 1" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="14" r="6.5" fill="currentColor"/><circle cx="9.8" cy="13" r="1.4" fill="#1d2440"/><circle cx="14.2" cy="13" r="1.4" fill="#1d2440"/>',
  sun: '<circle cx="12" cy="12" r="4.6" fill="currentColor"/><path d="M12 2.5 v3 M12 18.5 v3 M2.5 12 h3 M18.5 12 h3 M5 5 l2.1 2.1 M16.9 16.9 L19 19 M19 5 l-2.1 2.1 M7.1 16.9 L5 19" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  feather: '<path d="M19 4 C11 5 5.5 10 4.5 18 L4 20 l2 -.5 C14 18.5 19 13 19 4Z" fill="currentColor"/><path d="M4.5 19.5 C8 13 13 8.5 18.5 5" stroke="#1d2440" stroke-width="1.6" fill="none" opacity=".4"/>',
  compass: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 8.5 L13.4 13.4 L8.5 15.5 L10.6 10.6 Z" fill="currentColor"/>',
  stamp: '<rect x="5" y="13" width="14" height="7" rx="1.5" fill="currentColor"/><path d="M12 13 v-3.5 a3.2 3.2 0 1 1 3.2 -3.2" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
  box: '<path d="M4 8 l8 -4 8 4 v8 l-8 4 -8 -4 Z M4 8 l8 4 8 -4 M12 12 v8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
  satchel: '<rect x="4" y="8" width="16" height="12" rx="2.5" fill="currentColor"/><path d="M9 8 a3 3 0 0 1 6 0 M4 13 h16" fill="none" stroke="#1d2440" stroke-width="1.8" opacity=".4"/>',
  ribbon: '<circle cx="12" cy="9" r="5.5" fill="currentColor"/><path d="M8.5 13.5 L6 21 l6 -3 6 3 -2.5 -7.5" fill="currentColor" opacity=".75"/>',
  moon: '<path d="M20 14.5 A8.5 8.5 0 1 1 9.5 4 A7 7 0 0 0 20 14.5Z" fill="currentColor"/>',
  flask: '<path d="M10 3 h4 M11 3 v5.5 L6 18 a2.4 2.4 0 0 0 2.2 3.5 h7.6 A2.4 2.4 0 0 0 18 18 L13 8.5 V3" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"/><path d="M8.2 15 h7.6 l1.4 3 a1.6 1.6 0 0 1 -1.4 2.4 H8.2 A1.6 1.6 0 0 1 6.8 18 Z" fill="currentColor"/>',
  tea: '<path d="M5 10 h12 v5 a5 5 0 0 1 -5 5 h-2 a5 5 0 0 1 -5 -5 Z M17 11.5 h1.6 a2.9 2.9 0 0 1 0 5.8 H17" fill="currentColor"/><path d="M9 3.5 q1.4 1.6 0 3.2 M13 3.5 q1.4 1.6 0 3.2" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  blast: '<path d="M12 2.5 L14.2 8 L20 6.2 L16.8 11 L21.5 14 L15.8 15 L17.6 20.8 L12.8 16.8 L9 21.5 L9.2 15.6 L3.5 17 L6.8 12 L2.8 8.6 L8.6 8.8 Z" fill="currentColor"/>',
  stone: '<path d="M5 19 L7 8 L14 4.5 L19.5 10 L18 19 Z" fill="currentColor"/>',
  target: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="4.6" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>',
  might: '<path d="M5 19 V10 M12 19 V5 M19 19 v-7" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>',
  layers: '<path d="M12 3.5 L21 8.5 L12 13.5 L3 8.5 Z M3.5 13.5 L12 18.2 L20.5 13.5 M3.5 17.5 L12 22.2 L20.5 17.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
  thorn: '<path d="M12 21 C12 14 12 8 12 3 M12 10 C9 9 7 7 6.5 4 M12 14 C15 13 17 11 17.5 8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  wind: '<path d="M3 9 h10.5 a3 3 0 1 0 -3 -3 M2.5 14 h14.5 a3 3 0 1 1 -3 3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
  envelope: '<rect x="3" y="6" width="18" height="13" rx="2" fill="currentColor"/><path d="M3.5 7.5 L12 13.5 L20.5 7.5" fill="none" stroke="#1d2440" stroke-width="1.9" opacity=".45"/>',
  trash: '<path d="M5 7 h14 M10 7 V4.5 h4 V7 M7 7 l1 13 h8 l1 -13 M10.5 11 v5 M13.5 11 v5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  hammer: '<path d="M14.5 4.5 a4.6 4.6 0 0 0 -5.8 5.9 L4 15.1 a2 2 0 1 0 2.9 2.9 l4.7 -4.7 a4.6 4.6 0 0 0 5.9 -5.8 l-3 3 -2.7 -1 -1 -2.7 Z" fill="currentColor"/>',
  key: '<circle cx="8" cy="15" r="5" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M11.8 11.2 L20 3 M16.5 6.5 l3 3" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>',
};
export function icon(name, cls = 'ic') {
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.envelope}</svg>`;
}

// ---- card illustrations: one ink motif per card ---------------------------
const MOTIF = {
  'paper-cut': 'envelope', 'fold-guard': 'shield', 'crane-dart': 'feather',
  'ink-splash': 'ink', 'gust-wing': 'wind', 'sealed-order': 'stamp',
  'double-fold': 'scissors', 'tail-wind': 'leaf', 'paper-shield': 'lantern',
  'quick-sort': 'sort', 'stampede': 'mailbox', 'warm-tea': 'tea',
  'heavy-parcel': 'parcel', 'feather-step': 'foot', 'red-string': 'string',
  'ink-storm': 'storm', 'origami-armor': 'crane', 'thorn-envelope': 'rose',
  'morning-route': 'sunrise', 'confession': 'heartletter', 'sky-ledger': 'ledger',
  'triple-post': 'stamps', 'glass-inkwell': 'inkwell', 'tailwind-formation': 'cranes',
  'bribe-the-wind': 'coin', 'second-signature': 'pen', 'paper-moon': 'moon',
  'wax-seal-slam': 'seal', 'thousand-cranes': 'flock', 'dawn-seal': 'sun',
  'unwritten-letter': 'blank', 'final-delivery': 'bell', 'storm-calligraphy': 'brush',
  'heart-of-paper': 'heart', 'return-to-sender': 'return', 'golden-postmark': 'postmark',
  'chain-letter': 'chain', 'seal-breaker': 'crack', 'paper-wall': 'wall',
  'open-wing': 'wind', 'deep-ink-stance': 'inkwell', 'held-letter': 'heartletter',
  'postponed-stamp': 'stamp', 'blot-the-page': 'storm', 'every-address': 'chain',
  'paper-tempest': 'flock', 'last-post': 'bell',
};
const INK = '#f6ecd7', GOLD = '#e9b44c', RED = '#e8573f', TEAL = '#5fd3c2';
const SCENES = {
  envelope: () => `<rect x="22" y="34" width="76" height="52" rx="4" fill="${INK}"/><polyline points="22,36 60,66 98,36" fill="none" stroke="#b98d4f" stroke-width="3"/>${C(60, 72, 10, RED)}<path d="M14,26 l18,10 M106,26 l-18,10" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/>`,
  shield: () => `<path d="M60 12 L92 24 V52 C92 74 78 88 60 96 C42 88 28 74 28 52 V24 Z" fill="${TEAL}"/><path d="M60 22 L82 30 V52 C82 68 72 79 60 85 C48 79 38 68 38 52 V30 Z" fill="#1f7a6d"/>${P('60,34 72,58 60,76 48,58', INK)}`,
  feather: () => `<path d="M92 14 C56 18 32 44 28 84 L26 94 L36 92 C76 88 92 58 92 14Z" fill="${INK}"/><path d="M30 90 C46 60 66 38 88 20" stroke="#b98d4f" stroke-width="3.5" fill="none"/><path d="M44 66 h22 M56 48 h20" stroke="#d9c08d" stroke-width="3.5" stroke-linecap="round"/>`,
  ink: () => `<path d="M60 8 C60 8 34 44 34 62 a26 26 0 0 0 52 0 C86 44 60 8 60 8Z" fill="#453a7d"/><ellipse cx="50" cy="60" rx="7" ry="13" fill="#8d7cc2" transform="rotate(-16 50 60)"/>${C(26, 88, 5, '#453a7d')}${C(96, 84, 7, '#453a7d')}`,
  wind: () => `<path d="M14 40 h52 a13 13 0 1 0 -13 -13 M10 66 h66 a13 13 0 1 1 -13 13" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M88 30 l14 10 -14 10 Z" fill="${GOLD}"/>`,
  stamp: () => `<rect x="30" y="58" width="60" height="30" rx="4" fill="${RED}"/><text x="60" y="81" text-anchor="middle" font-size="21" fill="#fff" font-family="Georgia">令</text><rect x="52" y="18" width="16" height="34" rx="7" fill="#8a6a34"/>${C(60, 16, 11, GOLD)}`,
  scissors: () => `<circle cx="38" cy="78" r="13" fill="none" stroke="${GOLD}" stroke-width="6"/><circle cx="82" cy="78" r="13" fill="none" stroke="${GOLD}" stroke-width="6"/><path d="M46 68 L88 16 M74 68 L32 16" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>${C(60, 50, 5, RED)}`,
  leaf: () => `<path d="M92 16 C50 20 28 46 28 88 C70 88 92 60 92 16Z" fill="#57b368"/><path d="M32 84 C48 58 66 40 88 24" stroke="#2e7d46" stroke-width="4" fill="none"/>`,
  lantern: () => `<ellipse cx="60" cy="56" rx="34" ry="40" fill="${GOLD}"/><path d="M60 16 v80 M38 26 q-8 30 0 60 M82 26 q8 30 0 60" stroke="#c47f16" stroke-width="3.5" fill="none"/><rect x="46" y="8" width="28" height="9" rx="3" fill="${RED}"/><rect x="46" y="95" width="28" height="9" rx="3" fill="${RED}"/>`,
  sort: () => `${[0, 1, 2].map((i) => `<g transform="rotate(${-14 + i * 14} 60 92)"><rect x="38" y="18" width="44" height="70" rx="5" fill="${[INK, '#efe0c2', '#fffaf0'][i]}" stroke="#b98d4f" stroke-width="2.5"/></g>`).join('')}${C(60, 52, 9, RED)}`,
  mailbox: () => `<path d="M28 92 V48 a32 26 0 0 1 64 0 V92 Z" fill="${RED}"/><rect x="40" y="52" width="40" height="9" rx="4" fill="#7a1f14"/><rect x="52" y="92" width="16" height="10" fill="#8a6a34"/><path d="M92 30 v22" stroke="${GOLD}" stroke-width="6" stroke-linecap="round"/><rect x="92" y="24" width="20" height="13" fill="${GOLD}"/>`,
  tea: () => `<path d="M26 44 h58 v22 a24 24 0 0 1 -24 24 h-10 a24 24 0 0 1 -24 -24 Z" fill="${INK}"/><path d="M84 50 h6 a12 12 0 0 1 0 24 h-8" fill="none" stroke="${INK}" stroke-width="6"/><path d="M44 16 q6 8 0 16 M64 16 q6 8 0 16" stroke="${TEAL}" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="55" cy="96" rx="34" ry="5" fill="${GOLD}"/>`,
  parcel: () => `<path d="M24 40 L60 22 L96 40 V80 L60 98 L24 80 Z" fill="#c9a35f"/><path d="M24 40 L60 58 L96 40 M60 58 V98" fill="none" stroke="#8a6a34" stroke-width="4"/><path d="M42 31 L78 49 M78 31 L42 49" stroke="${RED}" stroke-width="4"/>`,
  foot: () => `<ellipse cx="48" cy="60" rx="17" ry="28" fill="${INK}" transform="rotate(-12 48 60)"/>${[30, 46, 62, 76].map((x, i) => E(x, 26 - (i % 2) * 5, 7, 10, INK)).join('')}<path d="M78 78 q16 4 22 -8" stroke="${GOLD}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  string: () => `<path d="M20 84 C44 30 76 92 100 30" fill="none" stroke="${RED}" stroke-width="6" stroke-linecap="round"/><circle cx="20" cy="84" r="9" fill="${GOLD}"/><circle cx="100" cy="30" r="9" fill="${GOLD}"/><path d="M52 58 q8 -12 16 0 q-8 10 -16 0Z" fill="${RED}"/>`,
  storm: () => `<ellipse cx="60" cy="42" rx="42" ry="26" fill="#453a7d"/><ellipse cx="38" cy="52" rx="26" ry="18" fill="#5b4a8a"/><ellipse cx="84" cy="52" rx="26" ry="18" fill="#5b4a8a"/>${P('62,58 44,88 58,88 48,106 78,76 63,76', '#ffd23e')}`,
  crane: () => craneSvgInner(),
  rose: () => `<path d="M60 96 C58 72 58 58 60 44" stroke="#2e7d46" stroke-width="6" fill="none"/><path d="M60 74 q-22 -2 -26 -20 q20 0 26 20 M60 62 q22 -2 26 -20 q-20 0 -26 20" fill="#57b368"/>${C(60, 34, 19, RED)}<path d="M48 34 a12 12 0 1 1 12 12 a7 7 0 1 0 -7 -7" fill="none" stroke="#a92f21" stroke-width="4.5"/>`,
  sunrise: () => `<path d="M24 84 a36 36 0 0 1 72 0 Z" fill="${GOLD}"/><path d="M12 84 h96 M20 96 h80" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M60 22 v12 M30 32 l8 9 M90 32 l-8 9" stroke="${GOLD}" stroke-width="6" stroke-linecap="round"/>`,
  heartletter: () => `<rect x="18" y="30" width="84" height="56" rx="4" fill="${INK}"/><polyline points="18,32 60,62 102,32" fill="none" stroke="#b98d4f" stroke-width="3"/><path d="M60 84 C46 72 42 64 47 57 C51 52 58 54 60 59 C62 54 69 52 73 57 C78 64 74 72 60 84Z" fill="${RED}"/>`,
  ledger: () => `<rect x="28" y="14" width="64" height="84" rx="5" fill="#2a6e63"/><rect x="38" y="14" width="6" height="84" fill="${GOLD}"/><path d="M54 36 h28 M54 52 h28 M54 68 h18" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="74" cy="84" r="9" fill="${RED}"/>`,
  stamps: () => `${[0, 1, 2].map((i) => `<g transform="rotate(${-16 + i * 16} ${34 + i * 26} 60)"><rect x="${16 + i * 26}" y="30" width="38" height="52" rx="3" fill="${[RED, TEAL, GOLD][i]}" stroke="${INK}" stroke-width="3" stroke-dasharray="4 4"/></g>`).join('')}`,
  inkwell: () => `<path d="M38 44 h44 l6 48 a6 6 0 0 1 -6 7 H38 a6 6 0 0 1 -6 -7 Z" fill="#7fb3d9" opacity=".9"/><ellipse cx="60" cy="44" rx="22" ry="7" fill="#2b2350"/><path d="M74 8 L58 42" stroke="${GOLD}" stroke-width="6" stroke-linecap="round"/><path d="M74 8 q16 4 12 20 q-12 -2 -12 -20Z" fill="${INK}"/>`,
  cranes: () => `${[[60, 26, 1], [30, 58, .8], [90, 58, .8]].map(([x, y, s]) => `<g transform="translate(${x - 30 * s} ${y - 16 * s}) scale(${s})">${P('30,22 0,4 22,26', INK)}${P('30,22 60,2 40,26', '#fffaf0')}${P('22,26 40,26 31,38', '#d9c08d')}</g>`).join('')}`,
  coin: () => `${C(60, 56, 36, GOLD)}${C(60, 56, 26, 'none', 'stroke="#c47f16" stroke-width="4"')}<text x="60" y="70" text-anchor="middle" font-size="34" fill="#7a5410" font-family="Georgia">金</text>`,
  pen: () => `<path d="M84 12 L40 62 L30 94 L62 82 L96 36 Z" fill="${INK}"/><path d="M84 12 L96 36 L74 30 Z" fill="${GOLD}"/><circle cx="52" cy="66" r="6" fill="#2b2350"/><path d="M20 100 q20 -8 40 0" stroke="${RED}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  moon: () => `<path d="M84 16 A42 42 0 1 0 84 96 A33 33 0 0 1 84 16Z" fill="${GOLD}"/>${C(88, 34, 5, INK)}${C(98, 58, 4, INK)}${C(84, 78, 3.5, INK)}`,
  seal: () => `${C(60, 56, 38, RED)}${C(60, 56, 30, 'none', 'stroke="#ffb59d" stroke-width="3" stroke-dasharray="5 5"')}<text x="60" y="72" text-anchor="middle" font-size="38" fill="#fff" font-family="Georgia">封</text>`,
  flock: () => `${[[24, 30], [52, 18], [82, 28], [38, 56], [68, 50], [94, 62], [54, 82]].map(([x, y]) => `<path d="M${x - 14} ${y} q7 -9 14 0 q7 -9 14 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`).join('')}`,
  blank: () => `<rect x="34" y="10" width="52" height="88" rx="4" fill="#fffdf4" transform="rotate(-4 60 54)"/><path d="M46 86 q14 -10 28 0" stroke="#d9c08d" stroke-width="4" fill="none" transform="rotate(-4 60 54)"/>`,
  bell: () => `<path d="M60 16 a30 30 0 0 1 30 30 c0 20 6 26 10 30 H20 c4 -4 10 -10 10 -30 a30 30 0 0 1 30 -30Z" fill="${GOLD}"/><circle cx="60" cy="86" r="9" fill="${RED}"/><rect x="52" y="6" width="16" height="12" rx="5" fill="#c47f16"/>`,
  brush: () => `<path d="M88 8 L52 52" stroke="#8a6a34" stroke-width="10" stroke-linecap="round"/><path d="M52 52 q-16 22 -30 30 q2 -22 16 -38 Z" fill="#2b2350"/><path d="M18 92 q24 -14 48 -4 q22 9 40 -2" stroke="#453a7d" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  heart: () => `<path d="M60 94 C28 68 20 50 28 34 C35 20 54 22 60 36 C66 22 85 20 92 34 C100 50 92 68 60 94Z" fill="${RED}"/><path d="M60 36 L44 58 L60 78 L76 58 Z" fill="#ffb59d" opacity=".8"/>`,
  return: () => `<path d="M92 34 a34 30 0 1 0 6 30" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>${P('98,14 104,42 76,34', GOLD)}<rect x="40" y="44" width="40" height="28" rx="3" fill="${INK}"/><polyline points="40,46 60,62 80,46" fill="none" stroke="#b98d4f" stroke-width="3"/>`,
  postmark: () => `${C(44, 54, 30, 'none', `stroke="${GOLD}" stroke-width="5"`)}<text x="44" y="64" text-anchor="middle" font-size="26" fill="${GOLD}" font-family="Georgia">郵</text><path d="M74 38 q14 -8 28 0 M74 54 q14 -8 28 0 M74 70 q14 -8 28 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  chain: () => `<rect x="14" y="36" width="42" height="30" rx="3" fill="${INK}" transform="rotate(-10 35 51)"/><rect x="64" y="36" width="42" height="30" rx="3" fill="#efe0c2" transform="rotate(10 85 51)"/><path d="M48 51 h24" stroke="${RED}" stroke-width="6" stroke-dasharray="2 8" stroke-linecap="round"/>${C(60, 51, 8, RED)}`,
  crack: () => `${C(60, 56, 38, RED)}<path d="M60 18 L50 42 L68 56 L52 76 L62 94" fill="none" stroke="#fff3d6" stroke-width="6" stroke-linejoin="round"/><path d="M50 42 L34 48 M68 56 L86 50" stroke="#fff3d6" stroke-width="4.5"/>`,
  sun: () => `${C(60, 56, 27, GOLD)}<path d="M60 10 v14 M60 88 v14 M14 56 h14 M92 56 h14 M27 23 l10 10 M83 79 l10 10 M93 23 L83 33 M37 79 L27 89" stroke="${GOLD}" stroke-width="7" stroke-linecap="round"/><text x="60" y="68" text-anchor="middle" font-size="30" fill="#7a5410" font-family="Georgia">封</text>`,
  wall: () => `${[0, 1, 2].map((r) => [0, 1, 2].map((c) => `<rect x="${16 + c * 30 + (r % 2) * 12}" y="${26 + r * 24}" width="42" height="20" rx="3" fill="${r === 1 ? '#efe0c2' : INK}" stroke="#b98d4f" stroke-width="2"/>`).join('')).join('')}`,
};
function craneSvgInner() {
  return `<g transform="translate(6 8) scale(.34)">${P('160,126 18,44 112,140', INK)}${P('158,126 292,20 198,134', '#fffaf0')}${P('146,192 178,196 162,222', '#c9ab72')}${P('292,20 318,32 290,44', RED)}</g>`;
}
export function cardArt(id) {
  const scene = SCENES[MOTIF[id]] || SCENES.envelope;
  return `<svg class="card-art-svg" viewBox="0 0 120 110" aria-hidden="true">
    ${C(96, 20, 13, GOLD, 'opacity=".85"')}
    <path d="M0,96 L30,70 L56,90 L84,64 L120,92 L120,110 L0,110 Z" fill="#141936" opacity=".55"/>
    ${scene()}</svg>`;
}

// Signal Garden scene painter: one data source, two takes.
// side 0 = left bed, side 1 = right bed with eight planted changes.
const LEVELS = [
  { name: "Dawn Herbs", sky: ["#ffe3a3", "#9fd3c7"], ground: "#7a5230", accent: "#e4572e",
    sign: ["7", "9"], clock: [7, 9], pots: ["#c65d3b", "#3b7dc6"], flower: "#ff5d8f", can: "#2e8b74" },
  { name: "Orchid Noon", sky: ["#bfe8ff", "#e8f7d4"], ground: "#6b4a2f", accent: "#8e44ad",
    sign: ["12", "21"], clock: [12, 3], pots: ["#8e44ad", "#e67e22"], flower: "#a55eea", can: "#c0392b" },
  { name: "Moonlit Ferns", sky: ["#1d2b53", "#3d5a80"], ground: "#4a3524", accent: "#ffd34d",
    sign: ["3", "8"], clock: [11, 5], pots: ["#38618c", "#d4a017"], flower: "#7ee2ff", can: "#e4572e" },
];
// Difference anchors in the 600x520 picture, one per category/quadrant.
const DIFFS = [
  { x: 92,  y: 84,  label: "sun rays" },
  { x: 500, y: 78,  label: "butterfly moved" },
  { x: 300, y: 118, label: "sign number" },
  { x: 128, y: 252, label: "missing flower" },
  { x: 462, y: 246, label: "clock hour" },
  { x: 210, y: 392, label: "pot colour" },
  { x: 398, y: 398, label: "watering can" },
  { x: 540, y: 420, label: "extra leaf" },
];
function plant(x, y, s, leaf, flower, bloom) {
  let leaves = "";
  for (let i = -2; i <= 2; i++)
    leaves += `<path d="M${x} ${y} Q ${x + i * 16 * s} ${y - 42 * s} ${x + i * 24 * s} ${y - 62 * s}" stroke="${leaf}" stroke-width="${6 * s}" fill="none" stroke-linecap="round"/>`;
  const head = bloom
    ? `<circle cx="${x}" cy="${y - 68 * s}" r="${15 * s}" fill="${flower}"/><circle cx="${x}" cy="${y - 68 * s}" r="${6 * s}" fill="#fff3b0"/>`
    : "";
  return leaves + head;
}
function pot(x, y, s, color) {
  return `<path d="M${x - 34 * s} ${y} h${68 * s} l${-9 * s} ${46 * s} h${-50 * s} z" fill="${color}"/>` +
    `<rect x="${x - 38 * s}" y="${y - 10 * s}" width="${76 * s}" height="${14 * s}" rx="4" fill="${color}" stroke="#0003"/>`;
}
function sceneSVG(levelIndex, side) {
  const L = LEVELS[levelIndex], v = side === 1;
  const gid = `sky${levelIndex}${side}`;
  let s = `<svg viewBox="0 0 600 520" role="img" aria-label="${L.name} greenhouse">`;
  s += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">` +
    `<stop offset="0" stop-color="${L.sky[0]}"/><stop offset="1" stop-color="${L.sky[1]}"/></linearGradient></defs>`;
  s += `<rect width="600" height="520" fill="url(#${gid})"/>`;
  // sun / moon with rays only on the left take
  if (!v) for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4;
    s += `<line x1="${92 + 34 * Math.cos(a)}" y1="${84 + 34 * Math.sin(a)}" x2="${92 + 50 * Math.cos(a)}" y2="${84 + 50 * Math.sin(a)}" stroke="#ffb703" stroke-width="6" stroke-linecap="round"/>`;
  }
  s += `<circle cx="92" cy="84" r="30" fill="${levelIndex === 2 ? "#f4f1de" : "#ffd60a"}" stroke="#e09f3e" stroke-width="4"/>`;
  if (levelIndex === 2) s += `<circle cx="80" cy="76" r="6" fill="#d8d3bd"/><circle cx="102" cy="94" r="4" fill="#d8d3bd"/>`;
  // glasshouse arches
  for (let i = 0; i <= 4; i++)
    s += `<path d="M${40 + i * 130} 520 V190 Q300 ${-40 + i * 4} ${560 - (4 - i) * 0} 190" fill="none" stroke="#ffffff55" stroke-width="5"/>`;
  s += `<path d="M20 520 V210 Q300 -30 580 210 V520" fill="none" stroke="#5b4636" stroke-width="12"/>`;
  s += `<rect y="452" width="600" height="68" fill="${L.ground}"/>`;
  s += `<rect y="440" width="600" height="16" fill="#8a6844"/>`;
  // hanging sign with the level number
  s += `<line x1="300" y1="34" x2="300" y2="78" stroke="#5b4636" stroke-width="5"/>` +
    `<rect x="248" y="78" width="104" height="72" rx="12" fill="#fff8e1" stroke="${L.accent}" stroke-width="6"/>` +
    `<text x="300" y="130" text-anchor="middle" font-size="46" font-weight="bold" fill="${L.accent}" font-family="Georgia">${L.sign[side]}</text>`;
  // butterfly: right take it has flown to the other wing position
  const bx = v ? 452 : 500, by = v ? 128 : 78;
  s += `<g transform="translate(${bx} ${by})"><ellipse cx="-16" cy="-8" rx="18" ry="11" fill="#ff8fab" transform="rotate(-30)"/>` +
    `<ellipse cx="16" cy="-8" rx="18" ry="11" fill="#ffb3c6" transform="rotate(30)"/>` +
    `<ellipse cx="-13" cy="10" rx="13" ry="9" fill="#c77dff"/><ellipse cx="13" cy="10" rx="13" ry="9" fill="#e0aaff"/>` +
    `<rect x="-3" y="-16" width="6" height="34" rx="3" fill="#333"/></g>`;
  // clock on the back wall
  const hour = L.clock[side], ha = (hour % 12) * Math.PI / 6 - Math.PI / 2;
  s += `<circle cx="462" cy="246" r="42" fill="#fff8e1" stroke="#5b4636" stroke-width="7"/>` +
    `<line x1="462" y1="246" x2="${462 + 26 * Math.cos(ha)}" y2="${246 + 26 * Math.sin(ha)}" stroke="#333" stroke-width="6" stroke-linecap="round"/>` +
    `<line x1="462" y1="246" x2="462" y2="218" stroke="#b3392e" stroke-width="4" stroke-linecap="round"/><circle cx="462" cy="246" r="5" fill="#333"/>`;
  // back shelf of small pots; one flower vanishes on the right
  s += `<rect x="52" y="318" width="496" height="14" fill="#8a6844"/>`;
  const shelfX = [128, 228, 330, 540];
  shelfX.forEach((x, i) => {
    const bloom = !(v && i === 0);
    s += plant(x, 300, 0.72, i % 2 ? "#2d6a4f" : "#40916c", L.flower, bloom);
    s += pot(x, 306, 0.72, ["#b5651d", "#38618c", "#7f5539", "#606c38"][i]);
  });
  // front row: hero pot changes colour, can changes colour and side
  s += plant(210, 392, 1.15, "#1b4332", L.accent, true) + pot(210, 402, 1.15, L.pots[side]);
  s += plant(96, 410, 0.9, "#2d6a4f", "#ffb703", true) + pot(96, 418, 0.9, "#7f5539");
  const canX = v ? 430 : 398;
  s += `<g transform="translate(${canX} 398)"><path d="M-34 0 h68 l-8 48 h-52 z" fill="${L.can}"/>` +
    `<path d="M34 6 L74 -22 l8 12 L40 22 z" fill="${L.can}"/><circle cx="80" cy="-16" r="10" fill="#495057"/>` +
    `<path d="M-34 4 Q-62 -26 -30 -34" fill="none" stroke="${L.can}" stroke-width="9"/></g>`;
  // fern at far right gains a big leaf on the right take
  s += plant(540, 452, 1.0, "#14532d", L.flower, false);
  if (v) s += `<path d="M540 452 Q596 380 566 330 Q530 392 540 452" fill="#22c55e" stroke="#14532d" stroke-width="4"/>`;
  // scattered stones and grass tufts, identical on both takes
  [60, 170, 300, 470, 565].forEach((x, i) =>
    s += `<ellipse cx="${x}" cy="${486 + (i % 2) * 14}" rx="26" ry="9" fill="#00000022"/>`);
  s += `</svg>`;
  return s;
}

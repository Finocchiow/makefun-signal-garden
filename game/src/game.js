// Signal Garden play logic: click either twin, rings mirror on both.
const $ = (id) => document.getElementById(id);
const state = { level: 0, found: new Set(), time: 75, score: 0, hints: 3, streak: 0, over: false, lens: { x: 300, y: 260 } };
let audio = null;
function beep(freq, dur = 0.12) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = freq; o.type = "sine";
    g.gain.setValueAtTime(0.12, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch (e) { /* sound is a garnish, never a blocker */ }
}
function ring(panel, d, n, cls = "") {
  const el = document.createElement("div");
  el.className = "ring " + cls;
  el.style.left = (d.x / 600 * 100) + "%";
  el.style.top = (d.y / 520 * 100) + "%";
  el.innerHTML = n ? `<b>${n}</b>` : "";
  panel.appendChild(el);
  return el;
}
function render() {
  $("left").innerHTML = sceneSVG(state.level, 0);
  $("right").innerHTML = sceneSVG(state.level, 1);
  let n = 0;
  for (const i of state.found) { n++; ring($("left"), DIFFS[i], n); ring($("right"), DIFFS[i], n); }
  $("levelName").textContent = LEVELS[state.level].name;
  $("levelNo").textContent = `Greenhouse ${state.level + 1} of 3`;
  $("remain").textContent = DIFFS.length - state.found.size;
  $("timer").textContent = Math.max(0, state.time);
  $("score").textContent = state.score;
  $("hintBtn").textContent = `Hint (${state.hints}) · −10s`;
  $("foundList").textContent = [...state.found].map((i) => "✓ " + DIFFS[i].label).join("  ");
}
function message(text) { $("msg").textContent = text; }
function check(px, py, panel) {
  if (state.over) return;
  let best = -1, bestDist = 62;
  DIFFS.forEach((d, i) => {
    const dist = Math.hypot(d.x - px, d.y - py);
    if (!state.found.has(i) && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    state.found.add(best); state.streak++;
    const gain = 100 + state.streak * 15;
    state.score += gain; beep(660 + state.streak * 60);
    message(`Found: ${DIFFS[best].label}! +${gain} · ${DIFFS.length - state.found.size} still hiding.`);
    render();
    if (state.found.size === DIFFS.length) finishLevel();
  } else {
    state.streak = 0; state.time -= 5; beep(180, 0.18);
    panel.classList.remove("shake"); void panel.offsetWidth; panel.classList.add("shake");
    message("Not a change — 5 seconds gone. Look for colour, count and position.");
    render();
    if (state.time <= 0) gameOver();
  }
}
function finishLevel() {
  state.score += state.time * 10; beep(880, 0.3);
  if (state.level === 2) {
    state.over = true;
    message(`🏆 All 3 greenhouses cleared! Final score ${state.score}. Refresh to play again.`);
    $("nextBtn").hidden = true;
  } else {
    message(`Greenhouse cleared with ${state.time}s spare — time bonus added!`);
    $("nextBtn").hidden = false;
  }
  render();
}
function gameOver() {
  state.over = true; beep(140, 0.4);
  message(`⏰ Time! ${state.found.size} of 8 found in ${LEVELS[state.level].name}. Score ${state.score} — refresh to retry.`);
  render();
}
function startLevel(level) {
  state.level = level; state.found = new Set(); state.time = 75; state.streak = 0; state.over = false;
  $("nextBtn").hidden = true;
  message(`Greenhouse ${level + 1}: ${LEVELS[level].name}. Eight changes are hiding.`);
  render();
}
for (const id of ["left", "right"]) {
  $(id).addEventListener("click", (ev) => {
    const r = $(id).getBoundingClientRect();
    check((ev.clientX - r.left) / r.width * 600, (ev.clientY - r.top) / r.height * 520, $(id));
  });
}
$("hintBtn").addEventListener("click", () => {
  if (state.over || state.hints <= 0) return;
  const left = DIFFS.map((d, i) => i).filter((i) => !state.found.has(i));
  if (!left.length) return;
  state.hints--; state.time -= 10;
  const d = DIFFS[left[0]];
  const a = ring($("left"), d, 0, "hintRing"), b = ring($("right"), d, 0, "hintRing");
  message("Hint: watch the blue rings — one change lives there.");
  setTimeout(() => { a.remove(); b.remove(); render(); }, 1600);
  render();
  if (state.time <= 0) gameOver();
});
$("nextBtn").addEventListener("click", () => startLevel(state.level + 1));
document.addEventListener("keydown", (ev) => {
  const step = ev.shiftKey ? 42 : 18;
  if (ev.key === "ArrowLeft") state.lens.x = Math.max(20, state.lens.x - step);
  else if (ev.key === "ArrowRight") state.lens.x = Math.min(580, state.lens.x + step);
  else if (ev.key === "ArrowUp") state.lens.y = Math.max(20, state.lens.y - step);
  else if (ev.key === "ArrowDown") state.lens.y = Math.min(500, state.lens.y + step);
  else if (ev.key === "Enter") { check(state.lens.x, state.lens.y, $("left")); return; }
  else if (ev.key.toLowerCase() === "h") { $("hintBtn").click(); return; }
  else return;
  ev.preventDefault(); render();
  const lens = document.createElement("div"); lens.id = "lens";
  lens.style.left = (state.lens.x / 600 * 100) + "%";
  lens.style.top = (state.lens.y / 520 * 100) + "%";
  $("left").appendChild(lens);
});
setInterval(() => {
  if (state.over || window.__shotMode) return;
  state.time--; render();
  if (state.time <= 0) gameOver();
}, 1000);
// Screenshot staging: ?shot=1..4 shows a real mid-hunt board per level.
const shot = Number(new URLSearchParams(location.search).get("shot") || 0);
if (shot >= 1 && shot <= 4) {
  window.__shotMode = true;
  startLevel(shot === 4 ? 2 : shot - 1);
  [0, 2, 3, 5].forEach((i) => state.found.add(i));
  state.score = 460 + shot * 90; state.time = 48 - shot * 4; state.hints = 2;
  message(`Found 4 of 8 — ${DIFFS.length - state.found.size} still hiding in ${LEVELS[state.level].name}.`);
  render();
} else {
  startLevel(0);
}

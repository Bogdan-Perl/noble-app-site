(function(){"use strict";var ROOT=document.documentElement.getAttribute("data-root")||"";
const d = document, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
const play = $("#play"), lines = JSON.parse($("#play-lines").textContent), say = $("#say"), bar = $(".pb-line");
const steps = new Map($$(".step", play).map(s => [s.id, s]));
const story = [...steps.keys()].filter(id => !/^(question-|result)/.test(id));
const title = $(".pb-title"), name = title.textContent;
let round = lines.first, route, here, streak = 0, kept = "", viaArrow = false;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const plan = () => { route = [...story, ...round.map(n => "question-" + n), "result"]; };
const pick = list => { let x; do x = list[Math.floor(Math.random() * list.length)]; while (x === kept && list.length > 1); return kept = x; };
const asked = () => round.map(n => steps.get("question-" + n)).filter(s => s.dataset.done);
const next = s => $(".next", s);
function show(id, { focus = true } = {}) {
  let s = steps.get(id);
  if (s && s.hasAttribute("data-spare") && !round.includes(+id.slice(9))) { round = lines.again; plan(); }
  if (!s || !route.includes(id) || (id === "result" && !asked().length)) { id = "start"; s = steps.get(id); }
  const was = here; here = id;
  const change = () => {
    steps.forEach(x => { x.classList.toggle("on", x === s); });
    play.classList.add("ready");
    const i = route.indexOf(id), q = route.indexOf("your-notes") + 1, last = route.length - 1;
    d.body.classList.toggle("playing", i > 0 && i < last); if (id === "result") d.body.classList.add("finished");
    bar.style.setProperty("--a", Math.min(1, i / q)); bar.style.setProperty("--b", Math.max(0, (i - q + (s.dataset.done ? 1 : 0)) / 5));
    bar.setAttribute("aria-valuenow", i + 1);
    const k = round.indexOf(+id.slice(9)); title.textContent = /^question/.test(id) ? "Question " + (k + 1) + " of 5" : name;
    if (id === "result") score();
    scrollTo({ top: 0, behavior: "instant" });
    if (focus) { const h = $("h1,h2", s); if (h) h.focus({ preventScroll: true }); }
    if (s.threads) s.threads();
    const blade = $(".sword", s); if (blade) blade.tabIndex = blade.scrollWidth > blade.clientWidth ? 0 : -1;
  };
  if (was && was !== id && d.startViewTransition && !calm.matches) d.startViewTransition(change); else change();
  route.slice(route.indexOf(id), route.indexOf(id) + 3).forEach(n => $$("img", steps.get(n)).forEach(i => { i.loading = "eager"; }));
}
const go = id => { if (id === here) return; history.pushState(null, "", "#" + id); show(id); };
const on = by => { const id = route[route.indexOf(here) + by]; if (id) go(id); };
addEventListener("popstate", () => show(location.hash.slice(1) || "start"));
addEventListener("hashchange", () => { const id = location.hash.slice(1); if (steps.has(id) && id !== here) show(id); });
play.addEventListener("click", e => {
  const a = e.target.closest(".back,.next"); if (!a) return;
  e.preventDefault();
  if (a.matches(".back")) return on(-1);
  const s = steps.get(here);
  if (s.dataset.kind && !s.dataset.done) return lock(s);
  on(1);
});
function tell(s, good, title, text, note = "") {
  s.dataset.done = good ? "right" : "wrong";
  const box = $(".told", s); box.className = "told " + s.dataset.done; box.hidden = false; box.innerHTML = "";
  const head = d.createElement("p"); head.className = "verdict"; head.textContent = title;
  if (note) { const n = d.createElement("span"); n.textContent = note; head.append(" ", n); }
  box.append(head); if (text) { const p = d.createElement("p"); p.textContent = text; box.append(p); }
  $(".acts", s).classList.add(s.dataset.done);
  const b = next(s); b.disabled = false; b.textContent = "Continue"; b.focus({ preventScroll: true });
  say.textContent = (good ? "Right. " : "Not quite. ") + title + ". " + (note ? note + ". " : "") + text;
  if (/^question/.test(s.id)) bar.style.setProperty("--b", (round.indexOf(+s.id.slice(9)) + 1) / 5);
  requestAnimationFrame(() => {
    const at = $$(".choice.right,.choice.wrong,[data-l],.r-true,.r-true *" + (s.dataset.kind === "clue" ? ",.after h3:first-child,.after h3:first-child+p" : ""), s).map(x => x.getBoundingClientRect()); if (!at.length) return;
    const low = Math.max(...at.map(x => x.bottom)) + 12 - $(".acts", s).getBoundingClientRect().top, room = Math.min(...at.map(x => x.top)) - 76;
    if (low > 0) scrollBy({ top: Math.min(low, Math.max(room, 0)), behavior: calm.matches ? "instant" : "smooth" });
  });
}
function verdict(s, good, near) {
  streak = good ? streak + 1 : 0;
  tell(s, good, pick(good ? lines.praise : near ? lines.near : lines.miss), good ? "" : s.dataset.why, good && streak >= lines.straight.from ? lines.straight.text.replace("{n}", streak) : "");
}
function lock(s) {
  const kind = s.dataset.kind;
  if (kind === "guess") {
    const r = $("input", s), n = +r.value, a = +s.dataset.answer, off = Math.abs(n - a); r.disabled = true; $(".r-true", s).hidden = false;
    return tell(s, !off, off ? s.dataset[n < a ? "short" : "long"].replace("{n}", off) : s.dataset.hit, n === a ? s.dataset.inside : n > a ? s.dataset.over : s.dataset.under);
  }
  if (kind === "match") return judge(s);
  const all = $$("input", s), i = all.findIndex(x => x.checked); if (i < 0) return;
  const a = +s.dataset.answer, good = i === a, label = x => all[x].closest("label");
  all.forEach(x => { x.disabled = true; }); label(i).classList.add(good ? "right" : "wrong"); label(a).classList.add("right");
  const gap = $(".gap", s); if (gap) { gap.textContent = label(a).textContent; gap.classList.add("filled"); }
  if (kind === "clue") tell(s, good, good ? pick(lines.praise) : pick(lines.miss), label(i).dataset.say); else verdict(s, good);
}
play.addEventListener("keydown", e => { viaArrow = /^(Arrow| )/.test(e.key); }, true);
play.addEventListener("pointerdown", () => { viaArrow = false; }, true);
play.addEventListener("change", e => {
  const s = e.target.closest(".step"); if (!e.target.matches("[type=radio]") || s.dataset.done) return;
  if (viaArrow) { const b = next(s); b.disabled = false; b.textContent = "Lock it in"; } else lock(s);
});
d.addEventListener("keydown", e => {
  if (!d.body.classList.contains("playing") && here !== "start" || e.metaKey || e.ctrlKey || e.altKey || $("dialog[open]")) return;
  const s = steps.get(here), t = e.target, own = t.closest("a,button,input,summary"), b = next(s);
  if (/^[1-9]$/.test(e.key) && !s.dataset.done) { const r = $$("[type=radio]", s)[e.key - 1]; if (r) { viaArrow = false; r.checked = true; r.focus(); lock(s); } return; }
  if (e.key === "Enter" && (!own || t.matches("input"))) { e.preventDefault(); if (b && !b.disabled) b.click(); else if (t.matches("[type=radio]")) { t.checked = true; lock(s); } return; }
  if (t.matches("input:not(:disabled)")) return;
  if (e.key === "ArrowRight" && (!s.dataset.kind || s.dataset.done)) { e.preventDefault(); on(1); }
  if (e.key === "ArrowLeft" && here !== "start") { e.preventDefault(); on(-1); }
});
$$(".guess").forEach(s => {
  const r = $("input", s), set = () => { const n = +r.value, word = n === 1 ? "rival" : "rivals"; $("output", s).textContent = n; $(".number span", s).textContent = word; r.setAttribute("aria-valuetext", n + " " + word); $(".ruler", s).style.setProperty("--v", (n - r.min) / (r.max - r.min) * 100 + "%"); };
  r.addEventListener("input", set); s.again = () => { r.value = r.defaultValue; r.disabled = false; $(".r-true", s).hidden = true; set(); };
});
let judge = () => {};
$$("[data-kind=match]").forEach(s => {
  const L = $$("[data-l]", s), R = $$("[data-r]", s), svg = $(".threads", s), truth = s.dataset.answer.split(",").map(Number), box = $(".match", s);
  let pairs = new Map(), held = null;
  const draw = () => {
    const o = box.getBoundingClientRect(); svg.setAttribute("viewBox", `0 0 ${o.width || 1} ${o.height || 1}`);
    const line = (l, r, cls) => { const a = L[l].getBoundingClientRect(), b = R[r].getBoundingClientRect(), x = a.right - o.left, y = a.top + a.height / 2 - o.top, u = b.left - o.left, v = b.top + b.height / 2 - o.top, m = (x + u) / 2; return `<path class="${cls}" d="M${x} ${y}C${m} ${y} ${m} ${v} ${u} ${v}"/><circle class="${cls}" cx="${x}" cy="${y}" r="5"/><circle class="${cls}" cx="${u}" cy="${v}" r="5"/>`; };
    const done = s.dataset.done; let out = "";
    pairs.forEach((r, l) => { if (!done || r !== truth[l]) out += line(l, r, done ? "no" : ""); });
    if (done) truth.forEach((r, l) => { out += line(l, r, "yes"); });
    svg.innerHTML = out;
    L.forEach((b, i) => { b.setAttribute("aria-pressed", !!held && held.side === "l" && held.i === i); b.classList.toggle("joined", pairs.has(i)); });
    R.forEach((b, i) => { b.setAttribute("aria-pressed", !!held && held.side === "r" && held.i === i); b.classList.toggle("joined", [...pairs.values()].includes(i)); });
  };
  const join = (l, r) => {
    pairs.forEach((x, k) => { if (x === r) pairs.delete(k); }); pairs.set(l, r); held = null;
    if (pairs.size === L.length - 1) { const a = L.findIndex((_, i) => !pairs.has(i)), b = R.findIndex((_, i) => ![...pairs.values()].includes(i)); pairs.set(a, b); }
    say.textContent = L[l].textContent + " goes with " + R[r].textContent; next(s).disabled = pairs.size < L.length; draw();
  };
  const tap = (side, i) => {
    if (s.dataset.done) return;
    if (held && held.side !== side) return side === "r" ? join(held.i, i) : join(i, held.i);
    held = held && held.side === side && held.i === i ? null : { side, i }; draw();
  };
  L.forEach((b, i) => b.addEventListener("click", () => tap("l", i))); R.forEach((b, i) => b.addEventListener("click", () => tap("r", i)));
  s.judge = () => {
    const hits = truth.filter((r, l) => pairs.get(l) === r).length, good = hits === L.length;
    L.forEach((b, i) => { b.disabled = true; b.classList.add(pairs.get(i) === truth[i] ? "right" : "wrong"); }); R.forEach((b, i) => { b.disabled = true; b.classList.add(pairs.get(truth.indexOf(i)) === i ? "right" : "wrong"); });
    verdict(s, good, hits > 0); draw();
  };
  s.threads = draw; addEventListener("resize", () => { if (s.classList.contains("on")) draw(); });
  s.again = () => { pairs = new Map(); held = null; [...L, ...R].forEach(b => { b.disabled = false; b.classList.remove("right", "wrong", "joined"); }); draw(); };
});
judge = s => s.judge();
function score() {
  const done = asked(), n = done.filter(s => s.dataset.done === "right").length, s = steps.get("result");
  $$(".marks i", s).forEach((m, i) => { const q = steps.get("question-" + round[i]); m.className = q.dataset.done || ""; });
  const of = ["None", "One", "Two", "Three", "Four"];
  $(".score-t", s).textContent = n === 5 ? "Five out of five. Nothing got past you." : n > 2 ? of[n] + " out of five. A good start." : of[n] + " out of five. In the app, the ones you missed come back another day.";
}
$(".again", play).addEventListener("click", () => {
  steps.forEach(s => {
    if (!s.dataset.kind) return;
    delete s.dataset.done; $$("input[type=radio]", s).forEach(r => { r.checked = false; r.disabled = false; }); $$(".choice", s).forEach(c => c.classList.remove("right", "wrong"));
    const gap = $(".gap", s); if (gap) { gap.innerHTML = '<span class="vh">blank</span>'; gap.classList.remove("filled"); }
    const box = $(".told", s), b = next(s); box.hidden = true; box.textContent = ""; $(".acts", s).classList.remove("right", "wrong");
    b.disabled = s.dataset.kind !== "guess"; b.textContent = /guess|match/.test(s.dataset.kind) ? "Lock it in" : "Continue"; if (s.again) s.again();
  });
  streak = 0; round = round === lines.first ? lines.again : lines.first; plan(); go("start");
});
plan(); $$("[data-spare]").forEach(s => { s.hidden = false; });
show(location.hash.slice(1) || "start", { focus: steps.has(location.hash.slice(1)) });
})();

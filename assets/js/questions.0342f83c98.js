(function(){"use strict";var ROOT=document.documentElement.getAttribute("data-root")||"";
const d = document, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
const field = $("#find"), say = $(".found"), none = $(".none"), groups = $$(".group").map(box => ({ box, list: $$("details", box).map(el => ({ el, text: (el.textContent + " " + (el.dataset.find || "")).toLowerCase().replace(/’/g, "'") })) }));
const opened = new Set();
const visit = () => { const el = location.hash.length > 1 && d.getElementById(decodeURIComponent(location.hash.slice(1))); if (el && el.matches("details")) { el.open = true; el.scrollIntoView(); } };
addEventListener("hashchange", visit); visit();
$$("details").forEach(el => $("summary", el).addEventListener("click", () => { opened.delete(el); history.replaceState(null, "", el.open ? location.pathname + location.search : "#" + el.id); }));
const mark = words => {
  if (!window.CSS?.highlights) return; CSS.highlights.delete("found"); if (!words.length) return; const ranges = [];
  for (const { el } of groups.flatMap(g => g.list)) { if (el.hidden) continue; const walk = d.createTreeWalker(el, 4); while (walk.nextNode()) { const t = walk.currentNode.data.toLowerCase().replace(/’/g, "'"); for (const w of words) for (let i = t.indexOf(w); i >= 0; i = t.indexOf(w, i + w.length)) { const r = new Range(); r.setStart(walk.currentNode, i); r.setEnd(walk.currentNode, i + w.length); ranges.push(r); } } }
  CSS.highlights.set("found", new Highlight(...ranges));
};
const narrow = () => {
  const words = field.value.toLowerCase().replace(/’/g, "'").split(/\s+/).filter(Boolean); let n = 0; const hits = [];
  opened.forEach(el => { el.open = false; }); opened.clear();
  for (const g of groups) { let any = 0; for (const { el, text } of g.list) { const hit = words.every(w => text.includes(w)); el.hidden = !hit; if (hit) { any++; hits.push(el); } } g.box.hidden = !any; n += any; }
  if (words.join("").length > 2 && n < 4) hits.forEach(el => { if (!el.open) { el.open = true; opened.add(el); } });
  none.hidden = n > 0; say.textContent = !words.length ? "" : n === 1 ? "1 question" : n ? n + " questions" : "Nothing found"; mark(words);
};
field.addEventListener("input", narrow); $("form").addEventListener("submit", e => { e.preventDefault(); field.blur(); });
if (field.value) narrow();
})();

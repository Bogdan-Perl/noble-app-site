(function(){"use strict";var ROOT=document.documentElement.getAttribute("data-root")||"";
const d = document, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
{
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches || (navigator.connection && navigator.connection.saveData);
  const films = $$(".film").map(box => {
    const v = $("video", box), b = $("button", box); let runs = 0, byHand = false, inView = false;
    const word = () => { const t = v.paused ? "Play" : "Pause"; b.textContent = t; b.setAttribute("aria-label", t + ": " + box.dataset.about); };
    const play = () => { const p = v.play(); if (p) p.catch(word); };
    v.addEventListener("playing", () => { box.classList.add("runs"); word(); }); v.addEventListener("pause", word);
    v.addEventListener("ended", () => { if (++runs < 2) play(); else word(); });
    b.addEventListener("click", () => { byHand = true; if (v.paused) { if (v.ended) runs = 1; play(); } else v.pause(); });
    word();
    const act = () => { const hidden = box.closest(".off"); if (hidden) v.pause(); if (byHand || still) return; if (inView && !hidden) { if (runs < 2) play(); } else v.pause(); };
    box.addEventListener("turn", act);
    return { box, v, seen: on => { inView = on; act(); } };
  });
  if (films.length && "IntersectionObserver" in window) {
    const o = new IntersectionObserver(list => list.forEach(e => films.find(f => f.box === e.target).seen(e.intersectionRatio >= .5)), { threshold: [0, .5] });
    films.forEach(f => o.observe(f.box));
  }
}
$$(".game").forEach(g => {
  const all = [...$("template", g).content.children], pairs = JSON.parse($("script", g).textContent), cards = $$(".g-card", g), say = $(".g-say", g);
  let pair, order = [], done = false;
  const year = y => y < 0 ? -y + " BCE" : y < 500 ? y + " CE" : "" + y, small = t => t.replace(/(BCE|CE)/g, '<span class="ce">$1</span>');
  const next = focus => {
    if (!order.length) order = pairs.map((_, i) => i).sort(() => Math.random() - .5);
    pair = pairs[order.pop()].map(i => all[i]); done = false; say.textContent = ""; g.classList.remove("done");
    cards.forEach((c, i) => { c.className = "g-card"; c.removeAttribute("aria-disabled"); $(".g-pic", c).replaceChildren($("picture", pair[i]).cloneNode(true)); $("b", c).textContent = pair[i].dataset.t; $(".g-year", c).textContent = ""; });
    if (focus) cards[0].focus({ preventScroll: true });
    const then = order.at(-1); if (then !== undefined && g.dataset.near) pairs[then].forEach(i => { const p = $("picture", all[i]).cloneNode(true), img = $("img", p); img.loading = "eager"; p.hidden = true; $(".g-foot", g).append(p); setTimeout(() => p.remove(), 4000); });
  };
  cards.forEach((c, i) => c.addEventListener("click", () => {
    if (done) return; done = true; g.dataset.near = 1;
    const y = pair.map(p => +p.dataset.y), old = y[0] < y[1] ? 0 : 1, t = pair.map(p => p.dataset.t);
    cards.forEach((x, k) => { x.classList.add(k === old ? "older" : "younger"); x.setAttribute("aria-disabled", "true"); $(".g-year", x).innerHTML = small(year(y[k])); });
    if (i !== old) c.classList.add("missed");
    say.innerHTML = ""; const line = d.createElement("span"); line.textContent = (i === old ? "Yes. " : "The other way around. ") + t[0] + " starts in " + year(y[0]) + ", " + t[1] + " in " + year(y[1]) + "."; line.innerHTML = small(line.innerHTML); say.append(line); g.classList.add("done");
  }));
  $(".g-more", g).addEventListener("click", () => next(true));
  next(false);
});
{
  const beads = $$(".beads i"), say = $(".tank-say"), btns = $$(".tank-btns button"); let n = 30, row = 0, ads = 0;
  const show = (note = "") => {
    beads.forEach((b, i) => b.classList.toggle("off", i >= n)); say.textContent = n + " of 30" + (note ? ". " + note : "");
    btns.forEach(b => { const by = +b.dataset.by; b.disabled = by < 0 ? n < 1 : n > 29 || by === 5 && ads > 3; });
  };
  btns.forEach(b => b.addEventListener("click", () => {
    const by = +b.dataset.by; let note = ""; n = Math.max(0, Math.min(30, n + by));
    if (by === -1) { if (++row === 5) { row = 0; n = Math.min(30, n + 1); note = "Five right in a row, 1 comes back"; } } else if (by === -2) row = 0;
    if (by === 5 && ++ads === 4) note = "That was the last ad for today";
    if (!n) note = "Empty. Reading still works";
    show(note);
  }));
  show();
}
{
  const steps = $(".steps"), pics = $$(".st-pic"), words = $$(".st-words"), wide = matchMedia("(min-width: 920px)"); let now = 0;
  const turn = () => { pics.forEach((p, i) => p.classList.toggle("off", wide.matches && i !== now)); $$(".film", steps).forEach(f => f.dispatchEvent(new Event("turn"))); wide.matches ? steps.removeAttribute("tabindex") : steps.tabIndex = 0; };
  steps.classList.add("run"); turn(); wide.addEventListener("change", turn);
  const o = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { now = words.indexOf(e.target); turn(); } }), { rootMargin: "-50% 0px -50% 0px" });
  words.forEach(w => o.observe(w));
}
})();

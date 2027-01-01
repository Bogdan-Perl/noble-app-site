(function(){"use strict";var ROOT=document.documentElement.getAttribute("data-root")||"";
const d = document, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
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
})();

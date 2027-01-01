(function(){"use strict";var ROOT=document.documentElement.getAttribute("data-root")||"";
const d = document, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
{
  const items = $$(".tw-list li"), states = $$(".m-state"), year = $(".tw-year"), name = $(".tw-state"), stick = $(".tw-map"), box = $(".tw"), start = $$(".tw-list li").findIndex(li => li.classList.contains("on")); let now = -1;
  const show = i => {
    if (i === now || i < 0) return; now = i; const li = items[i];
    items.forEach((x, n) => x.classList.toggle("on", n === i)); states.forEach(s => s.classList.toggle("on", s.dataset.k === li.dataset.k));
    year.innerHTML = $(".tw-y", li).innerHTML; name.textContent = li.dataset.state;
  };
  const pick = () => {
    stick.classList.toggle("sticks", box.getBoundingClientRect().top < 260);
    const wide = innerWidth >= 920, line = wide ? innerHeight * .42 : Math.min(stick.getBoundingClientRect().bottom + 110, innerHeight * .8); let at = 0;
    items.forEach((li, i) => { if (li.getBoundingClientRect().top <= line) at = i; });
    show(at || items[1].getBoundingClientRect().top <= line || box.getBoundingClientRect().top < innerHeight * .2 ? at : start);
  };
  let waits = false; const later = () => { if (waits) return; waits = true; requestAnimationFrame(() => { waits = false; pick(); }); };
  addEventListener("scroll", later, { passive: true }); addEventListener("resize", later); pick();
  items.forEach((li, i) => { li.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") show(i); }); li.addEventListener("focusin", () => show(i)); });
}
{
  const box = $(".old"), all = $("#old-all"), list = $$("details", box); list.forEach(x => { x.open = false; }); box.classList.add("ready", "few");
  const say = () => { const open = list.every(x => x.open); all.textContent = open ? "Hide them again" : "Show all 24"; return open; };
  all.addEventListener("click", () => { const open = !say(); box.classList.remove("few"); list.forEach(x => { x.open = open; }); say(); }); list.forEach(x => x.addEventListener("toggle", say));
}
{
  const card = $("#pt-card"), points = $$(".pt"), keys = $$(".key button"), home = card.parentNode; let now = null, era = 0, wide = matchMedia("(min-width:768px)");
  const many = p => { const ul = d.createElement("ul"); p.dataset.in.split(" ").forEach(s => { const q = $(`.world .pt[href*="/${s}/"]`), li = d.createElement("li"), b = d.createElement("b"), a = d.createElement("a"), y = d.createElement("span"); a.href = q.href; a.textContent = q.textContent; b.append(a); y.textContent = q.dataset.years; li.append(b, y); ul.append(li); });
    card.replaceChildren(ul); card.classList.add("list"); card.hidden = false; if (card.parentNode !== home) home.append(card); card.removeAttribute("style"); };
  const show = p => {
    if (now) now.classList.remove("on"); now = p; if (!p) { if (wide.matches) card.hidden = true; return; } p.classList.add("on");
    if (p.dataset.in) { many(p); return; } card.classList.remove("list");
    const text = d.createElement("p"), b = d.createElement("b"), a = d.createElement("a"), s = d.createElement("span"); a.href = p.href; a.textContent = p.textContent; if (wide.matches) b.textContent = a.textContent; else b.append(a);
    s.textContent = p.dataset.years + (p.dataset.place ? ". " + p.dataset.place : ""); text.append(b, s); card.replaceChildren();
    if (p.dataset.pic) { const i = new Image(76, 100); i.alt = ""; i.src = p.dataset.pic; card.append(i); } else card.append(Object.assign(d.createElement("i"), { className: "type-cover" }));
    card.append(text); card.hidden = false;
    if (!wide.matches) { if (card.parentNode !== home) home.append(card); card.removeAttribute("style"); return; }
    const box = p.parentNode; if (card.parentNode !== box) box.append(card);
    const w = box.clientWidth, x = p.offsetLeft + 12, y = p.offsetTop + 12, left = x + 24 + 300 > w ? x - 324 : x + 24; card.style.left = Math.max(8, left) + "px"; card.style.top = Math.max(8, Math.min(box.clientHeight - 130, y - 56)) + "px";
  };
  { const pan = $('.near-pan'); pan.scrollLeft = pan.scrollWidth * .36 - innerWidth / 2; }
  let finger = false;
  points.forEach(p => {
    p.addEventListener("pointerdown", e => { finger = e.pointerType !== "mouse"; });
    p.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") show(p); }); p.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && wide.matches) show(null); });
    p.addEventListener("focus", () => { if (!finger) show(p); }); p.addEventListener("click", e => { if (p.dataset.in || finger && now !== p) { e.preventDefault(); if (now !== p) show(p); } finger = false; });
  });
  new IntersectionObserver(([e]) => { if (!e.isIntersecting && !wide.matches && now) { show(null); card.hidden = true; } }, { rootMargin: "-35% 0px" }).observe($("#world"));
  d.addEventListener("click", e => { if (!wide.matches && now && !e.target.closest(".pt,.pt-card")) { show(null); card.hidden = true; } });
  keys.forEach(k => { k.disabled = false; k.addEventListener("click", () => { const e = +k.dataset.era; era = era === e ? 0 : e; keys.forEach(x => x.setAttribute("aria-pressed", String(+x.dataset.era === era))); points.forEach(p => p.classList.toggle("off", !!era && !p.classList.contains("e" + era))); $$(".far-dots circle").forEach(c => { c.style.opacity = era && !c.classList.contains("d" + era) ? .12 : ""; }); }); });
  wide.addEventListener("change", () => { show(null); card.hidden = true; card.removeAttribute("style"); });
}
})();

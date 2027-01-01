(function(){"use strict";var ROOT=document.documentElement.getAttribute("data-root")||"";
const d = document, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
addEventListener("pointerdown", () => d.documentElement.classList.add("tap"), { capture: true, passive: true });
addEventListener("keydown", e => { if (!e.metaKey && !e.ctrlKey && !e.altKey) d.documentElement.classList.remove("tap"); }, true);
{
  const top = $(".top-over");
  if (top) { const set = () => top.classList.toggle("solid", scrollY > 24); set(); addEventListener("scroll", set, { passive: true }); }
  const word = $(".top:not(.top-moves) .logo span"), rooms = $$("main .rail-year").map(y => [y.closest("section"), y.innerHTML]);
  if (word && rooms.length > 2) {
    word.parentNode.setAttribute("aria-label", "Noble"); let shown = "";
    const tell = () => {
      let year = ""; const line = word.parentNode.parentNode.offsetHeight + 40;
      if (innerWidth < 1100 && scrollY > 240) for (const [room, y] of rooms) if (room.getBoundingClientRect().top <= line) year = y;
      if (year !== shown) { shown = year; word.classList.toggle("at-year", !!year); word.innerHTML = year || "Noble"; }
    };
    let waits = false; const later = () => { if (!waits) { waits = true; requestAnimationFrame(() => { waits = false; tell(); }); } };
    addEventListener("scroll", later, { passive: true }); addEventListener("resize", later); tell();
  }
  const menu = $(".bigmenu");
  if (menu && menu.showModal) {
    const show = e => { e.preventDefault(); menu.showModal(); menu.scrollTop = 0; $(".menu-close", menu).focus(); };
    $$(".menu-open").forEach(open => {
      open.setAttribute("role", "button"); open.setAttribute("aria-haspopup", "dialog");
      open.addEventListener("click", show);
      open.addEventListener("keydown", e => { if (e.key === " ") show(e); });
    });
    $(".menu-close").addEventListener("click", () => menu.close());
    menu.addEventListener("click", e => { if (e.target.closest("a")) menu.close(); });
    matchMedia("(min-width:920px)").addEventListener("change", m => { if (m.matches && menu.open) menu.close(); });
  }
  if (/Android/i.test(navigator.userAgent)) $$(".android").forEach(p => { p.hidden = false; });
  const c = new URLSearchParams(location.search).get("c");
  if (c && /^[a-z0-9_]{1,30}$/.test(c)) {
    const carry = root => $$("a[href]", root).forEach(a => {
      if (a.matches(".store-link")) { a.href = a.href.replace(/([?&]ct=)[^&]*/, "$1" + c); return; }
      const raw = a.getAttribute("href"); if (raw.startsWith("#") || a.origin !== location.origin || !/^https?:$/.test(a.protocol)) return;
      const u = new URL(a.href); u.searchParams.set("c", c); a.href = u.href;
    });
    carry(d); d.addEventListener("noble:new", e => carry(e.target));
  }
  const strips = () => $$(".shelf,.strip,.slides").forEach(x => { if (x.scrollWidth > x.clientWidth + 2) x.tabIndex = 0; else x.removeAttribute("tabindex"); });
  strips(); addEventListener("resize", strips); d.addEventListener("noble:new", strips);
}
if (window.HTMLDialogElement) {
  let card, from;
  d.addEventListener("click", e => {
    const a = e.target.closest("a.name"); if (!a) return;
    const text = d.getElementById(decodeURIComponent(a.hash.slice(1))); if (!text) return;
    e.preventDefault(); from = a;
    if (!card) {
      card = d.createElement("dialog"); card.className = "carddlg"; d.body.append(card);
      card.addEventListener("touchmove", e => { if (e.touches.length === 1 && (e.target === card || card.scrollHeight <= card.clientHeight + 1)) e.preventDefault(); }, { passive: false });
      card.addEventListener("click", e => { if (e.target === card || e.target.closest(".x")) card.close(); });
      card.addEventListener("close", () => from && from.focus());
    }
    card.innerHTML = '<button class="x" type="button" aria-label="Close">×</button>' + text.innerHTML;
    card.setAttribute("aria-label", $(".nc-name", card).textContent); card.showModal();
  });
}
$$(".compare").forEach(box => {
  const input = $("input", box), buttons = $$(`[data-for="${box.id}"]`), [a, b] = [input.dataset.a, input.dataset.b]; input.disabled = false;
  const set = v => {
    box.style.setProperty("--cut", v + "%"); buttons.forEach(x => x.setAttribute("aria-pressed", String(+x.dataset.cut === +v)));
    $(".c-a figcaption", box).style.opacity = v < 14 ? 0 : 1; $(".c-b figcaption", box).style.opacity = v > 86 ? 0 : 1;
    input.setAttribute("aria-valuetext", v >= 95 ? a : v <= 5 ? b : v + " percent " + a);
  };
  input.addEventListener("input", () => set(+input.value)); buttons.forEach(x => x.addEventListener("click", () => { input.value = x.dataset.cut; set(+x.dataset.cut); })); set(+input.value);
});
})();

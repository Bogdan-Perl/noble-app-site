(function(){"use strict";var ROOT=document.documentElement.getAttribute("data-root")||"";
const d = document, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)], calm = matchMedia("(prefers-reduced-motion: reduce)");
const wire = look => {
  const move = $(".look-move", look), pic = $(".look-pic", look), beads = $$(".bead-no", move), items = $$(".lines li[data-x]", look); let on = -1;
  const show = (i, closer = true) => {
    on = i; beads.forEach((b, n) => b.setAttribute("aria-expanded", String(n === i))); items.forEach((l, n) => l.classList.toggle("on", n === i));
    let t = "", z = 1;
    if (closer && i >= 0 && !calm.matches) {
      z = look.classList.contains("k-wide") ? 1.35 : 1.6; const w = move.offsetWidth, h = move.offsetHeight, x = items[i].dataset.x - .5, y = items[i].dataset.y - .5, side = Math.max(0, (w * z - pic.clientWidth) / 2), up = Math.max(0, h * z - pic.clientHeight);
      const go = Math.max(-Math.max(side, w * .22), Math.min(Math.max(side, w * .22), -x * w * z)), down = Math.max(-h * .3, Math.min(Math.max(up, h * .3), -y * h * z)); t = `translate(${go}px,${down}px) scale(${z})`;
    }
    move.style.transform = t; beads.forEach(b => { b.style.transform = z > 1 ? `scale(${1 / z})` : ""; }); look.classList.toggle("near", z > 1);
  };
  beads.forEach((b, i) => { b.disabled = false; b.addEventListener("click", e => { e.stopPropagation(); show(on === i && look.classList.contains("near") ? -1 : i); if (on < 0) show(-1, false); }); });
  items.forEach((l, i) => l.addEventListener("click", () => show(on === i && look.classList.contains("near") ? -1 : i)));
  pic.addEventListener("click", () => { if (look.classList.contains("near")) show(on, false); });
  if (items.length) show(0, false);
};
$$(".look").forEach(wire);
{
  const list = $$(".pc"), box = d.createElement("dialog"); d.body.append(box); let at = 0, from = null;
  const open = i => {
    at = (i + list.length) % list.length; const pc = list[at], room = pc.closest(".hall"), look = d.createElement("article"), id = pc.id; look.className = "look"; if (pc.classList.contains("hangs")) look.classList.add("is-photo"); box.className = "piece " + room.className.replace("room ", "");
    const pic = d.createElement("div"), move = d.createElement("div"), words = d.createElement("div"), h = d.createElement("h2"), ol = $(".lines", pc).cloneNode(true), p = $("picture,.sheet-type", pc).cloneNode(true), close = d.createElement("button"), next = d.createElement("button");
    pic.className = "look-pic"; move.className = "look-move"; words.className = "look-words"; $$("source,img", p).forEach(x => { x.sizes = "(min-width:920px) 620px, 90vw"; x.removeAttribute("loading"); if (x.decoding) x.decoding = "sync"; });
    move.append(p); let n = 0; $$("li", ol).forEach((l, k) => { l.id = `in-${id}-${k + 1}`; if (!l.dataset.x) return; n++; const b = d.createElement("button"); b.className = "bead-no"; b.type = "button"; b.textContent = n; b.style.left = l.dataset.x * 100 + "%"; b.style.top = l.dataset.y * 100 + "%"; b.setAttribute("aria-label", n + ": " + $("b", l).textContent); b.setAttribute("aria-controls", l.id); move.append(b); });
    h.id = "piece-name"; h.className = "piece-h"; h.textContent = $("h3", pc).textContent; box.setAttribute("aria-labelledby", h.id);
    close.className = "x"; close.type = "button"; close.textContent = "×"; close.setAttribute("aria-label", "Close"); close.addEventListener("click", () => box.close());
    next.className = "btn next"; next.type = "button"; next.textContent = "Next piece"; next.addEventListener("click", () => { open(at + 1); $(".next", box).focus({ preventScroll: true }); });
    words.append(h, $(".meta", pc).cloneNode(true), ol, $(".belongs", pc).cloneNode(true), $(".credit", pc).cloneNode(true), next); pic.append(move); look.append(pic, words); box.replaceChildren(close, look); wire(look); box.scrollTop = 0;
    if (!box.open) { history.pushState({ piece: 1 }, ""); box.showModal(); }
  };
  box.addEventListener("click", e => { if (e.target === box) box.close(); });
  addEventListener("popstate", () => { if (box.open && !history.state?.piece) box.close(); });
  box.addEventListener("close", () => {
    if (history.state?.piece) history.back();
    const s = $("summary", list[at]); (from && from.isConnected && list[at].contains(from) ? from : s).focus({ preventScroll: true }); list[at].scrollIntoView({ block: "nearest", inline: "nearest" }); });
  list.forEach((pc, i) => { const s = $("summary", pc); s.setAttribute("aria-haspopup", "dialog"); s.addEventListener("click", e => { e.preventDefault(); from = s; open(i); }); });
  const hash = () => { const i = list.findIndex(pc => "#" + pc.id === location.hash); if (i >= 0) { list[i].scrollIntoView({ block: "center" }); from = null; open(i); } };
  addEventListener("hashchange", hash); if (location.hash) hash();
}
})();

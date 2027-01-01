(function(){"use strict";var ROOT=document.documentElement.getAttribute("data-root")||"";
const d = document, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
$$(".bench").forEach(bench => {
  const form = $(".bench-pick", bench), box = $(".bench-crown", bench), story = $(".bench-story", bench), plate = $(".bench-name", bench), say = $("[aria-live]", form), back = $(".bench-back", bench);
  const pics = JSON.parse(form.dataset.crowns), places = back && JSON.parse(form.dataset.places), on = n => $(`input[name=${n}]:checked`, form), shown = $("img", box);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  let turn = 0, lowers, alt = shown.alt;
  const tap = Object.assign(d.createElement("button"), { type: "button", className: "bench-tap" });
  tap.append($("picture", box) || shown); box.append(tap); tap.setAttribute("aria-label", alt + " Tap it and it cheers.");
  const load = src => new Promise((ok, no) => { const i = new Image(880, 880); i.alt = ""; i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => ok(i), () => ok(i)); i.onerror = no; i.src = src; });
  const key = () => on("shape").value + " " + on("finish").value;
  const put = i => tap.replaceChildren(i);
  const cheer = async () => {
    const mine = ++turn, [rest, up] = pics[key()]; clearTimeout(lowers);
    try { const a = await load(up), b = await load(rest); if (mine !== turn) return; put(a); lowers = setTimeout(() => { if (mine === turn) put(b); }, 1100); } catch { /* the crown that stands there stays */ }
  };
  const dress = async quick => {
    const mine = ++turn, shape = on("shape"), fin = on("finish"), made = "in " + fin.dataset.name.toLowerCase(), name = shape.dataset.name; clearTimeout(lowers);
    if (back) { plate.replaceChildren(Object.assign(d.createElement("b"), { textContent: name }), Object.assign(d.createElement("span"), { textContent: made })); story.textContent = shape.dataset.story; }
    else { plate.textContent = name + " " + made; plate.nextElementSibling.textContent = shape.dataset.story; }
    const all = `${name} ${made}` + (back ? ", " + on("back").dataset.name : ""); say.textContent = all; tap.setAttribute("aria-label", `Your own crown: ${all}. Tap it and it cheers.`);
    try { const i = await load(pics[key()][0]); if (mine !== turn) return; if (!calm.matches) i.className = "pressed"; put(i); if (quick) cheer(); } catch { /* no picture, the last one stays */ }
  };
  const place = () => { const mine = on("back").value, wide = innerWidth * devicePixelRatio > 1100 ? 1 : 0; load(places[mine][wide]).then(i => { if (on("back").value === mine) back.replaceChildren(i); }, () => {}); };
  tap.addEventListener("click", cheer);
  form.addEventListener("submit", e => e.preventDefault());
  form.addEventListener("change", e => { if (e.target.name === "back") place(); dress(); });
  $(".bench-surprise", form)?.addEventListener("click", () => {
    ["shape", "finish", "back"].forEach(n => { const l = $$(`input[name=${n}]`, form).filter(x => !x.checked); if (l.length) l[Math.floor(Math.random() * l.length)].checked = true; });
    if (back) place(); dress(true);
  });
});
{
  const list = $("#shape-list"), more = $(".shapes-all"), all = () => { list.classList.remove("few"); more.hidden = true; }, asked = () => { const li = location.hash && d.getElementById(location.hash.slice(1)); if (li && list.contains(li)) { all(); li.scrollIntoView(); } };
  list.classList.add("few"); more.hidden = false; more.firstElementChild.addEventListener("click", () => { const next = list.children[6]; all(); next.tabIndex = -1; next.focus({ preventScroll: true }); });
  addEventListener("hashchange", asked); asked();
}
})();

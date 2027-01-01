(function(){"use strict";var ROOT=document.documentElement.getAttribute("data-root")||"";
const d = document, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
{
  let GA_ID = "G-5CXQEXEQEJ", PIXEL_ID = "2065784714137116", c = "web", me = false; const v = "site";
  try { const q = new URLSearchParams(location.search).get("c"); if (q && /^[a-z0-9_]{1,30}$/.test(q)) c = q; } catch (e) {}
  try {
    const m = new URLSearchParams(location.search).get("me");
    if (m === "1") localStorage.setItem("noble_me", "1");
    if (m === "0") localStorage.removeItem("noble_me");
    me = localStorage.getItem("noble_me") === "1";
  } catch (e) {}
  if (location.hostname !== "noble-app.com" || c.startsWith("claude_")) me = true;
  if (me) GA_ID = PIXEL_ID = "";
  if (GA_ID) {
    const s = d.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID; d.head.appendChild(s);
    window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
    gtag("js", new Date()); gtag("set", "user_properties", { lp_variant: v });
    const cfg = {};
    if (c !== "web" && !/[?&]utm_/.test(location.search)) {
      const organic = c.startsWith("org_"), u = new URL(location.href), site = c === "org_social" || c === "org_instagram" ? "instagram" : c.slice(4);
      u.searchParams.set("utm_source", organic ? site : "meta"); u.searchParams.set("utm_medium", organic ? "social" : "paid_social");
      u.searchParams.set("utm_campaign", c); u.searchParams.set("utm_content", "lp_" + v); cfg.page_location = u.toString();
    }
    gtag("config", GA_ID, cfg); gtag("event", "lp_view", { lp_variant: v });
  }
  if (PIXEL_ID) {
    const f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
    if (!window._fbq) window._fbq = f; f.push = f; f.loaded = true; f.version = "2.0"; f.queue = [];
    const t = d.createElement("script"); t.async = true; t.src = "https://connect.facebook.net/en_US/fbevents.js"; d.head.appendChild(t);
    fbq("init", PIXEL_ID); fbq("track", "PageView", { lp_variant: v });
  }
  $$(".store-link").forEach(a => a.addEventListener("click", () => {
    const seen = { campaign: c, lp_variant: v, position: a.dataset.pos || "hero" };
    try { if (PIXEL_ID && window.fbq) fbq("trackCustom", "AppStoreClick", seen); } catch (e) {}
    try { if (GA_ID && window.gtag) gtag("event", "app_store_click", seen); } catch (e) {}
  }));
}
const pullLine = (() => {
  const pull = $("#pull"); if (!pull) return null;
  const F = -4000, T = 1991, shelf = $("#shelf"), year = $("#pull-year"), handle = $(".handle"), strokes = new Map($$("#track .strokes i").map(i => [i.dataset.s, i]));
  const text = (y, full) => y < 0 ? -y + " BCE" : y < 1 ? "1 CE" : full || y < 500 ? y + " CE" : "" + y;
  const safe = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"), yr = s => safe(s).replace(/\b(BCE|CE)\b/g, '<span class="ce">$1</span>');
  let data, wait, busy; pull.disabled = false;
  const before = $("#shelf-h").textContent.replace(/\s*(c\. )?\d.*$/, "") + " ";
  const load = () => data ? Promise.resolve(data) : busy ||= fetch(ROOT + "lessons/line.json").then(r => r.json()).then(j => data = j.map(([slug, title, years, a, b, e, r, s, m]) => ({ slug, title, years, a, b, e, r, s, m }))).catch(() => { busy = null; return null; });
  for (const ev of ["pointerenter", "focus", "touchstart"]) pull.addEventListener(ev, load, { once: true, passive: true });
  const work = l => `<li class="work" style="--r:${l.r}"><a href="${ROOT}lessons/${l.slug}/">${l.s
    ? `<picture><img src="${ROOT + l.s}" srcset="${ROOT + l.s} 1x, ${ROOT + l.m} 2x" alt="" width="${Math.round(290 * l.r)}" height="290" decoding="async"></picture>`
    : `<span class="type-cover" aria-hidden="true"><b>${safe(l.title)}</b><span>${yr(l.years)}</span></span>`}<span class="tomb"><b>${safe(l.title)}</b><span>${yr(l.years)}</span></span></a></li>`;
  const place = y => {
    handle.style.left = (y - F) / (T - F) * 100 + "%";
    const t = text(y), m = /^(\d+) (BCE|CE)$/.exec(t); year.innerHTML = m ? `${m[1]}<small>${m[2]}</small>` : t;
  };
  const show = async y => {
    place(y); const all = await load(); if (!all || +pull.value !== y) return;
    const on = all.filter(l => l.a <= y && l.b >= y).sort((a, b) => (a.b - a.a) - (b.b - b.a)), names = new Set(on.map(l => l.slug));
    strokes.forEach((i, s) => i.classList.toggle("on", names.has(s)));
    pull.setAttribute("aria-valuetext", text(y, 1) + ", " + (on.length === 1 ? "1 lesson" : on.length + " lessons"));
    clearTimeout(wait); wait = setTimeout(() => {
      $("#shelf-h").innerHTML = safe(before) + yr(text(y)); shelf.innerHTML = on.map(work).join(""); shelf.scrollLeft = 0;
      shelf.dispatchEvent(new CustomEvent("noble:new", { bubbles: true })); if (window.noblePull) window.noblePull(y, on, all);
    }, 120);
  };
  pull.addEventListener("input", () => show(+pull.value));
  pull.addEventListener("pointerdown", () => { pull.step = 10; });
  return { to: y => { pull.step = 1; pull.value = y; show(+pull.value); }, load, text };
})();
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
  const box = $(".blade-says"), says = $("div", box), choices = $$(".blade .choice");
  choices.forEach((label, i) => $("input", label).addEventListener("change", e => {
    const right = +box.dataset.right, p = d.createElement("p");
    choices.forEach((l, n) => { l.classList.toggle("right", n === right); l.classList.toggle("wrong", n === i && n !== right); });
    p.textContent = e.target.dataset.says; if (i !== right) p.prepend(Object.assign(d.createElement("b"), { textContent: "Not quite." }), " ");
    says.replaceChildren(p);
  }));
}
{
  const zoom = $(".globe-zoom"), near = new Map();
  $$(".bead-no", zoom).forEach(old => {
    const b = d.createElement("button"), line = d.getElementById("globe-" + old.dataset.says); b.type = "button"; b.className = old.className; b.textContent = old.textContent; b.style.cssText = old.style.cssText;
    b.setAttribute("aria-label", b.textContent + ", look closer: " + $("b", line).textContent.replace(".", "")); b.setAttribute("aria-describedby", line.id); b.setAttribute("aria-pressed", "false"); old.replaceWith(b); near.set(b, line);
    b.addEventListener("click", () => {
      const close = b.getAttribute("aria-pressed") !== "true";
      near.forEach((l, x) => { const on = x === b; x.setAttribute("aria-pressed", String(on && close)); x.classList.toggle("on", on && close); l.classList.toggle("on", on); });
      if (close) zoom.style.transformOrigin = b.style.left + " " + b.style.top; zoom.style.transform = close ? "scale(1.28)" : "";
    });
  });
}
})();

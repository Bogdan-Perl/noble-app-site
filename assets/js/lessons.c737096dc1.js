(function(){"use strict";var ROOT=document.documentElement.getAttribute("data-root")||"";
const d = document, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
const makeSearch = lessons => {
  const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’'ʿʾ]/g, "");
  const words = s => plain(s).match(/[a-z0-9]+/g) || [];
  const SMALL = new Set("the of and in a an to on at by for from today about".split(" "));
  const SAME = { ww1: "world war i", wwi: "world war i", ww2: "world war ii", wwii: "world war ii", ussr: "soviet", nazis: "nazi", us: "united states", usa: "united states", uk: "britain", ghengis: "genghis", gengis: "genghis", ceasar: "caesar", "1st": "first", "2nd": "second", "3rd": "third" };
  const ROMAN = { 1: "i", 2: "ii", 3: "iii", 8: "viii", 14: "xiv", 16: "xvi" };
  const near = (a, b) => {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    const x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y.slice(1) || x === y.slice(1) || x.slice(1) === y || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  };
  const fits = (q, w) => q === w || q === w + "s" || w === q + "s" ? 3 : w.startsWith(q) && (q.length > 1 || w.length === 1) ? 2 : q.length > 4 && (near(q, w) || (w.length > q.length && near(q, w.slice(0, q.length)))) ? 1 : 0;
  const WEIGHT = { title: 12, long: 9, section: 5, names: 7, places: 5, dates: 5, known: 4, hook: 2 };
  const index = lessons.map(l => ({ l, texts: Object.keys(WEIGHT).flatMap(k => [].concat(l[k] || []).filter(Boolean).map(text => ({ k, text, w: words(text) }))) }));
  const years = text => {
    let m;
    if (m = /\b(\d{1,2})(?:st|nd|rd|th) century( bce?| b\.c\.)?/i.exec(text)) { const c = +m[1]; if (c) return { from: m[2] ? -c * 100 : c * 100 - 99, to: m[2] ? -c * 100 + 99 : c * 100, rest: text.replace(m[0], " ") }; }
    if (m = /\b(\d{2,3})0s\b/.exec(text)) { const y = m[1] * 10; return { from: y, to: y + (y % 100 ? 9 : 99), rest: text.replace(m[0], " ") }; }
    if (m = /\b(\d{3,4}) ?(?:to|[^\w\s]) ?(\d{3,4})\b(?! ?bc)/i.exec(text)) return { from: Math.min(m[1], m[2]), to: Math.max(m[1], m[2]), rest: text.replace(m[0], " ") };
    if (m = /(?:\bc\. ?)?\b(\d{1,4}) ?(bce?|ce|ad)\b/i.exec(text)) { const y = /^b/i.test(m[2]) ? -m[1] : +m[1]; return { from: y, to: y, rest: text.replace(m[0], " ") }; }
    if (m = /^\s*(?:c\. ?)?(\d{1,4})\s*$/i.exec(text) || /\b(\d{3,4})\b/.exec(text)) { const y = +m[1] > 2100 ? -m[1] : +m[1]; return { from: y, to: y, rest: text.replace(m[0], " ") }; }
    return null;
  };
  return text => {
    const when = years(text), typed = (when ? when.rest : text).trim(), year = when && when.from === when.to ? when.from : null;
    let q = words(typed).flatMap(w => SAME[w] ? SAME[w].split(" ") : ROMAN[w] || w); const big = q.filter(w => !SMALL.has(w)); if (big.length) q = big;
    if (!when && !q.length) return { list: [] };
    const score = loose => ({ l, texts }) => {
      if (when && !(l.a <= when.to && l.b >= when.from)) return null;
      let sum = 0, why = null, best = 0, slip = false, firm = false;
      for (const w of q) {
        let top = 0, hit = null, sure = 0, often = 0;
        for (const t of texts) { const f = Math.max(0, ...t.w.map(x => fits(w, x))); const p = f && WEIGHT[t.k] * f + (t.w.length === q.length ? 2 : 0) + (q.length > 1 && q.every(v => t.w.some(x => fits(v, x) > 1)) ? 8 : 0); if (p > top) { top = p; hit = t; } if (f > sure) sure = f; if (f > 1) often++; }
        if (sure < 2) slip = true; if (!top) { if (!loose) return null; continue; } if (sure > 1) firm ||= w.length > 3; sum += top + Math.min(often, 4) * .5; if (top > best) { best = top; why = hit; }
      }
      if (loose && !firm) return null;
      return { n: l.n, sum, slip, span: l.b - l.a, why: why && !["title", "long", "hook"].includes(why.k) ? why.text : null };
    };
    let list = index.map(score(false)).filter(Boolean);
    if (!list.length && q.length > 1) list = index.map(score(true)).filter(Boolean);
    if (list.some(x => !x.slip)) list = list.filter(x => !x.slip);
    list.sort((a, b) => q.length ? b.sum - a.sum || a.n - b.n : a.span - b.span || a.n - b.n);
    return { year, when, list, q, mark: w => q.some(v => fits(v, words(w)[0] || "")) };
  };
};
const barBack = (() => {
  const bar = $(".top-moves"), root = d.documentElement; if (!bar) return { quiet() {}, height: () => 0 };
  let last = scrollY, up = 0, still = 0;
  const set = on => root.classList.toggle("bar-back", on);
  addEventListener("scroll", () => {
    const y = Math.max(0, scrollY), by = y - last; last = y;
    if (performance.now() < still) { up = 0; return; }
    if (by > 0) { up = 0; if (by > 2) set(false); } else if ((up -= by) > 30) set(true);
  }, { passive: true });
  return { quiet() { still = performance.now() + 600; up = 0; set(false); }, height: () => root.classList.contains("bar-back") ? bar.offsetHeight : 0 };
})();
{
  const tools = $("#tools"), q = $("#q"), all = $("#all"), found = $("#found"), head = $("#found-h"), box = $("#found-in"), picks = $(".picks");
  const rows = $$("#all .les");
  const safe = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"), yr = s => safe(s).replace(/\b(BCE|CE)\b/g, '<span class="ce">$1</span>');
  const yearText = y => y < 0 ? -y + " BCE" : y < 1 ? "1 CE" : y < 500 ? y + " CE" : "" + y, text = (s, e) => $(s, e).textContent;
  const state = { q: "", era: 0, free: false, aloud: false };
  let find, busy;
  const load = () => find ? Promise.resolve(find) : busy ||= fetch(ROOT + "lessons/search.json").then(r => r.json()).then(extra => find = makeSearch(rows.map((li, i) => {
    const [a, b, long, names, places, dates, known] = extra[i];
    return { n: i + 1, a, b, title: text(".ti", li), long, section: text("h3", li.closest(".sec")), hook: text(".les-h", li), names: names.split("|"), places: places.split("|"), dates: dates.split("|"), known: known.split("|") };
  }))).catch(() => { busy = null; return null; });
  for (const ev of ["focus", "pointerenter"]) q.addEventListener(ev, load, { once: true, passive: true });
  const row = ({ n, why }, mark) => {
    const li = rows[n - 1].cloneNode(true); li.classList.remove("big");
    for (const s of $$("source", li)) s.sizes = "76px";
    if (li.dataset.long) $(".ti", li).textContent = li.dataset.long;
    if (why) $(".les-h", li).innerHTML = why.split(/([\p{L}\p{N}’]+)/u).map((w, i) => i % 2 && mark(w) ? `<mark>${safe(w)}</mark>` : yr(w)).join("");
    return li;
  };
  const write = () => {
    const p = new URLSearchParams(location.search); for (const k of ["q", "era", "free", "aloud"]) p.delete(k);
    if (state.q) p.set("q", state.q); if (state.era) p.set("era", state.era); if (state.free) p.set("free", 1); if (state.aloud) p.set("aloud", 1);
    const s = p.toString(); try { history.replaceState(null, "", location.pathname + (s ? "?" + s : location.hash)); } catch { /* Safari allows a hundred of these in half a minute */ }
  };
  const count = n => n === 1 ? "1 lesson" : n + " lessons";
  const up = () => { barBack.quiet(); found.hidden ? scrollTo({ top: $(".les-open").offsetTop + $(".les-open").offsetHeight + (innerWidth < 920 ? 0 : 18), behavior: "instant" }) : scrollTo({ top: found.offsetTop - tools.offsetHeight + (innerWidth < 920 ? 0 : 18), behavior: "instant" }); };
  const show = async (jump = true) => {
    const on = !!(state.q || state.era || state.free || state.aloud), flat = !!(state.q || state.free || state.aloud);
    for (const b of $$("button", picks)) b.setAttribute("aria-pressed", b.dataset.only ? state[b.dataset.only] : +b.dataset.era === state.era);
    for (const e of $$("#all .era")) e.hidden = !!state.era && +e.dataset.era !== state.era;
    const typed = state.q, go = typed ? await load() : null; if (typed !== state.q) return;
    const hit = typed && go ? go(typed) : { list: rows.map((_, i) => ({ n: i + 1 })) };
    const list = hit.list.filter(({ n }) => { const s = rows[n - 1].dataset; return (!state.era || +s.e === state.era) && (!state.free || "free" in s) && (!state.aloud || "aloud" in s); });
    d.body.classList.toggle("searching", flat); found.hidden = !flat; box.replaceChildren();
    if (flat) {
      head.innerHTML = list.length && hit.year != null && !hit.q.length ? `Going on in ${yr(yearText(hit.year))}: ${count(list.length)}` : count(list.length);
      if (list.length) { const ul = d.createElement("ul"); ul.append(...list.map(x => row(x, hit.mark || (() => false)))); box.append(ul); }
      else if (typed) { const p = d.createElement("p"); p.className = "lede nothing"; p.innerHTML = `Nothing for “${safe(typed)}”. Try a person, a place or a year. Or <a href="${ROOT}timeline/">pull the timeline</a> and see who turns up.`; box.append(p); }
      box.dispatchEvent(new CustomEvent("noble:new", { bubbles: true }));
    } else head.textContent = "";
    if (on && jump) up(); write(); place();
  };
  q.addEventListener("focus", () => place()); let wait; q.addEventListener("input", () => { clearTimeout(wait); wait = setTimeout(() => { const t = q.value.trim(); if (t === state.q) return; const was = state.q; state.q = t; show(!!t || !!was); }, 90); });
  let settle; if (window.visualViewport) visualViewport.addEventListener("resize", () => { clearTimeout(settle); settle = setTimeout(() => { if (d.activeElement === q && state.q && !touched) up(); }, 180); });
  let touched = false; q.addEventListener("focus", () => { touched = false; }); addEventListener("touchmove", () => { touched = true; }, { passive: true });
  q.addEventListener("keydown", e => {
    if (e.key === "Enter" && matchMedia("(pointer: coarse)").matches) q.blur();
    if (e.key === "ArrowDown") { const a = $("a", box); if (a) { e.preventDefault(); a.focus(); } }
    if (e.key === "Escape" && q.value) { e.preventDefault(); q.value = ""; q.dispatchEvent(new Event("input")); }
  });
  picks.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.only) state[b.dataset.only] = !state[b.dataset.only]; else state.era = +b.dataset.era;
    show(); up(); b.scrollIntoView({ inline: "nearest", block: "nearest" });
  });
  $("#clear").addEventListener("click", () => { Object.assign(state, { q: "", era: 0, free: false, aloud: false }); q.value = ""; show(); up(); q.focus({ preventScroll: true }); });
  const bead = $(".where b"), eras = $$("#all .era"), open = $(".les-open"), names = $$("[data-era]", picks); let here = -1;
  const hint = q.placeholder, place = () => {
    const stuck = open.getBoundingClientRect().bottom <= barBack.height() + 1 && scrollY > 10;
    tools.classList.toggle("stuck", stuck); q.placeholder = stuck && innerWidth < 768 && d.activeElement !== q ? "Search" : hint;
    const mid = innerHeight * .4, from = [0, 38, 55, 79, 109, 134]; let at = 0, now = 0;
    for (const e of eras) { if (e.hidden) continue; const r = e.getBoundingClientRect(), n = +e.dataset.era; if (r.height && r.top < mid) now = n, at = (from[n - 1] + (from[n] - from[n - 1]) * Math.min(1, (mid - r.top) / r.height)) / 134; }
    bead.style.setProperty("--at", at.toFixed(4));
    if (!stuck) now = 0;
    if (now !== here) { here = now; names.forEach((b, i) => b.classList.toggle("here", i === now && now > 0)); if (innerWidth < 920 && !state.era) picks.scrollTo({ left: now ? names[now].offsetLeft : 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); }
  };
  let tick; addEventListener("scroll", () => { tick ||= requestAnimationFrame(() => { tick = 0; place(); }); }, { passive: true }); addEventListener("resize", place); place();
  const p = new URLSearchParams(location.search), start = (p.get("q") || "").slice(0, 80).trim(), e = +p.get("era");
  if (start || e || p.get("free") || p.get("aloud")) { q.value = state.q = start; state.era = e > 0 && e < 6 ? e : 0; state.free = p.get("free") === "1"; state.aloud = p.get("aloud") === "1"; show(!location.hash); }
}
})();

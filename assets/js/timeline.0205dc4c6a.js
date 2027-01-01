(function(){"use strict";var ROOT=document.documentElement.getAttribute("data-root")||"";
const d = document, $ = (s, e = d) => e.querySelector(s), $$ = (s, e = d) => [...e.querySelectorAll(s)];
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
if (pullLine) {
  const pull = $("#pull"), said = $("#said"), field = $("#year"), shelf = $("#shelf"), count = n => n === 1 ? "1 lesson" : n + " lessons";
  const safe = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"), yr = s => safe(s).replace(/\b(BCE|CE)\b/g, '<span class="ce">$1</span>');
  let starts = [], dates, speak = false, note = "", now = +$("#pull").value;
  const to = (y, loud = true, typed) => { if (!typed) field.value = ""; speak = loud; note = ""; now = Math.max(-4000, Math.min(1991, y)); pullLine.to(now); };
  pull.addEventListener("input", () => { now = +pull.value; field.value = ""; note = ""; speak = false; });
  const tens = by => by > 0 ? Math.floor(now / 10) * 10 + by : Math.ceil(now / 10) * 10 + by;
  pull.addEventListener("keydown", e => {
    const y = { ArrowRight: tens(10), ArrowUp: tens(10), ArrowLeft: tens(-10), ArrowDown: tens(-10), PageUp: tens(100), PageDown: tens(-100), Home: -4000, End: 1991 }[e.key];
    if (y === undefined || e.altKey || e.ctrlKey || e.metaKey) return; e.preventDefault(); to(y, false);
  });
  $$("[data-by]").forEach(b => b.addEventListener("click", () => to(tens(+b.dataset.by))));
  $$("[data-next]").forEach(b => b.addEventListener("click", async () => {
    if (!starts.length) { const all = await pullLine.load(); if (!all) return; starts = [...new Set(all.map(l => l.a))].sort((a, b) => a - b); }
    const y = +b.dataset.next > 0 ? starts.find(s => s > now) : starts.filter(s => s < now).pop(); if (y !== undefined) to(y);
  }));
  $("#go").addEventListener("submit", e => {
    e.preventDefault(); const m = /\d+/.exec(field.value.replace(/[.,]/g, "")); if (!m) { field.focus(); return; }
    if (/bc/i.test(field.value) || /^\s*[-\u2212]/.test(field.value)) $("#go [value='1']").checked = true;
    const y = $("#go [value='1']").checked ? -m[0] : +m[0] || 1;
    to(y, true, true); if (y < -4000) note = "The line starts around 4000 BCE. Before that, hardly anybody was taking notes."; if (y > 1991) note = "The line stops in 1991. After that it’s still the news.";
    if (matchMedia("(pointer: coarse)").matches) field.blur();
  });
  const near = async y => {
    dates ||= await fetch(ROOT + "lessons/dates.json").then(r => r.json()).catch(() => null); if (!dates || y !== now) return;
    const all = await pullLine.load(), span = n => all[n - 1].b - all[n - 1].a;
    const list = [...dates].sort((a, b) => Math.abs(a[0] - y) - Math.abs(b[0] - y) || a[0] - b[0] || span(a[3]) - span(b[3])), two = [list[0], list.find(x => x[0] !== list[0][0])].sort((a, b) => a[0] - b[0]);
    $("#near").innerHTML = two.map(([, date, label, n]) => `<li><a href="${ROOT}lessons/${all[n - 1].slug}/"><span class="door-t">${safe(label)}</span> <span class="door-y">${yr(date)}</span></a></li>`).join("");
    $("#near").dispatchEvent(new CustomEvent("noble:new", { bubbles: true }));
  };
  window.noblePull = (y, on, all) => {
    const t = pullLine.text(y); $("#shelf-n").textContent = count(on.length);
    if (!on.length) note = `Nothing on the line in ${t}. The next stop is the crisis of 235 CE.`;
    if (note) {
      const li = d.createElement("li"); li.className = "nowhere"; li.innerHTML = on.length ? yr(note) : `Nothing on the line in ${yr(t)}. The next stop is <a href="${ROOT}lessons/${all.find(l => l.a === 235).slug}/">the crisis of 235 <span class="ce">CE</span></a>.`;
      if (on.length) li.style.flex = "0 0 min(17em, 74vw)"; shelf.prepend(li);
    }
    if (speak) said.textContent = note || `${pullLine.text(y, 1)}, ${count(on.length)}`;
    try { history.replaceState(null, "", location.pathname + location.search + "#" + (y < 0 ? -y + "-bce" : Math.max(1, y))); } catch { /* too many in a short time */ }
    near(y);
  };
  const fromAddress = () => { const m = /^#(\d{1,4})(-bce)?$/.exec(location.hash); if (m) to(m[2] ? -m[1] : +m[1], false); return !!m; };
  fromAddress(); addEventListener("hashchange", fromAddress);
  $$("[data-year]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); to(+a.dataset.year); barBack.quiet(); scrollTo({ top: $(".big-year").getBoundingClientRect().top + scrollY - 24 }); pull.focus({ preventScroll: true }); }));
  const firsts = $$(".axis.first"); let tick;
  const names = () => { tick = 0; for (const a of firsts) a.classList.toggle("stuck", a.getBoundingClientRect().top <= barBack.height() + 1); };
  addEventListener("scroll", () => { tick ||= requestAnimationFrame(names); }, { passive: true }); names();
  $("#print").addEventListener("click", () => print());
}
{
  const box = $(".mos"), picks = $$("select", box), cards = $$(".mo", box), line = $(".toy-line"), says = $("#toy-says"), lead = $(".toy-leads path"), copy = $("#copy");
  const all = new Map($$("option", picks[0]).map(o => [o.value, { key: o.value, y: +o.dataset.y, c: "c" in o.dataset, said: o.dataset.said, title: o.textContent, years: o.dataset.years, src: o.dataset.src, focus: o.dataset.focus || "" }]));
  for (const p of picks.slice(1)) p.append(...$$("option", picks[0]).map(o => o.cloneNode(true)));
  const safe = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;"), yr = s => safe(s).replace(/\b(BCE|CE)\b/g, '<span class="ce">$1</span>');
  const gap = (a, b) => b.y - a.y - (a.y < 0 && b.y > 0 ? 1 : 0), rough = (a, b) => a.c || b.c, years = (a, b) => { const n = gap(a, b); return rough(a, b) ? `about ${(Math.round(n / 10) * 10).toLocaleString("en-US")}` : n.toLocaleString("en-US"); };
  const unit = t => t + (t === "1" ? " year" : " years"), cap = s => s[0].toUpperCase() + s.slice(1);
  let three = ["cleopatra", "hastings", "wall"];
  const sentence = (a, b, c) => {
    const one = gap(a, b), two = gap(b, c), even = Math.abs(one - two) <= (one + two) * (rough(a, b) || rough(b, c) ? .012 : .002), is = " is ";
    if (even) return [`${cap(b.said)}${is}just about halfway between ${a.said} and ${c.said}.`, `${cap(unit(years(a, b)))} on one side, ${years(b, c)} on the other.`];
    const [near, far, n, f] = two < one ? [c, a, years(b, c), years(a, b)] : [a, c, years(a, b), years(b, c)];
    return [`${cap(b.said)}${is}closer to ${near.said} than to ${far.said}.`, `${cap(unit(n))}, against ${f}.`];
  };
  const show = (keys, write) => {
    const m = keys.map(k => all.get(k)).sort((a, b) => a.y - b.y); three = m.map(x => x.key);
    const at = (m[1].y - m[0].y) / (m[2].y - m[0].y) * 100, spans = $$("span", line);
    cards.forEach((card, i) => {
      const img = $("img", card), x = m[i]; if (img.dataset.key !== x.key) { $$("source", card).forEach(s => s.remove()); img.removeAttribute("srcset"); img.src = x.src; img.style.objectPosition = x.focus; img.dataset.key = x.key; }
      $("p", card).innerHTML = `<b>${safe(x.title)}</b><span>${yr(x.years)}</span>`; picks[i].value = x.key;
      for (const o of picks[i].options) o.disabled = o.value !== x.key && three.includes(o.value);
    });
    line.style.setProperty("--m", at.toFixed(2) + "%"); lead.setAttribute("d", `M0 0V100M50 0L${at.toFixed(2)} 100M100 0V100`);
    spans[0].textContent = unit(years(m[0], m[1])); spans[1].textContent = unit(years(m[1], m[2]));
    const narrow = innerWidth < 768; spans[0].hidden = narrow && at < 9; spans[1].hidden = narrow && at > 91;
    says.innerHTML = sentence(...m).map((t, i) => i ? `<span>${safe(t)}</span>` : `<b>${safe(t)}</b>`).join(" ");
    if (write) try { history.replaceState(null, "", "#" + three.join(",")); } catch { /* too many in a short time */ }
  };
  cards.forEach((c, i) => { $("img", c).dataset.key = three[i]; });
  picks.forEach((p, i) => p.addEventListener("change", () => { const k = [...three], was = p.value; k[i] = was; show(k, true); picks[three.indexOf(was)].focus(); }));
  const GOOD = ["pyramid,ramesses,cleopatra", "last-emperor,press,moon", "rubicon,charlemagne,newton", "writing,cleopatra,moon", "pyramid,rome,moon", "last-emperor,genghis,balloon", "hagia-sophia,constantinople,wall", "marathon,leif,magellan", "alexander,leif,wall", "first-emperor,charlemagne,balloon", "genghis,copernicus,waterloo", "joan,newton,moon", "ramesses,rubicon,hastings", "cleopatra,hastings,wall"];
  let turn = Math.floor(Math.random() * GOOD.length);
  $("#surprise").addEventListener("click", () => { do turn = (turn + 1) % GOOD.length; while (GOOD[turn] === three.join(",")); show(GOOD[turn].split(","), true); });
  if (!navigator.clipboard) copy.hidden = true;
  copy.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(`${says.textContent} ${location.origin}${location.pathname}#${three.join(",")}`); copy.textContent = "Copied"; } catch { copy.textContent = "That didn’t work"; }
    setTimeout(() => { copy.textContent = "Copy the sentence"; }, 2200);
  });
  const from = () => { const k = decodeURIComponent(location.hash.slice(1)).split(","); if (k.length !== 3 || new Set(k).size !== 3 || !k.every(x => all.has(x))) return false; show(k); $("#closer").scrollIntoView({ behavior: "instant" }); return true; };
  if (!from()) show(three); addEventListener("hashchange", from);
}
})();

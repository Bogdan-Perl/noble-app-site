(function(){"use strict";var ROOT=document.documentElement.getAttribute("data-root")||"";
const d = document, nav = d.querySelector(".legal-list"), heads = [...d.querySelectorAll(".legal h2")];
if (nav && heads.length > 2) {
  const links = heads.map((h, i) => { h.id ||= "part-" + (i + 1); const a = d.createElement("a"); a.href = "#" + h.id; a.textContent = h.textContent; nav.append(a); return a; });
  const mark = () => { let now = -1; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 220) now = i; }); if (innerHeight + scrollY > d.documentElement.scrollHeight - 700 && now < 0) now = 0; links.forEach((a, i) => i === now ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); };
  let wait; addEventListener("scroll", () => { wait ||= requestAnimationFrame(() => { wait = 0; mark(); }); }, { passive: true });
  nav.hidden = false; mark();
}
})();

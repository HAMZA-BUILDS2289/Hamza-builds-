(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  /* preloader (home, first visit of the session) */
  var pre = $("#pre");
  if (pre) {
    setTimeout(function () { pre.classList.add("out"); try { sessionStorage.setItem("hb-pre", "1"); } catch (e) {} }, 900);
    setTimeout(function () { if (pre.parentNode) pre.parentNode.removeChild(pre); root.classList.remove("pre-on"); }, 1500);
  }

  /* photo slots */
  var map = window.SLOTS || {};
  $$("[data-slot]").forEach(function (f) {
    var src = map[f.getAttribute("data-slot")];
    if (!src) return;
    var img = new Image(); img.alt = (f.querySelector("b") || {}).textContent || "";
    img.onload = function () { f.classList.add("has"); f.innerHTML = ""; f.appendChild(img); };
    img.src = src;
  });

  /* reveal on scroll */
  var rv = $$(".rv");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    rv.forEach(function (el, i) { el.style.setProperty("--d", ((i % 4) * 70) + "ms"); io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });

  /* scroll progress, header state, process line */
  var bar = $("#bar"), prog = $("#progress"), steps = $("#steps"), ticking = false;
  function onScroll() {
    ticking = false;
    var h = root.scrollHeight - window.innerHeight, y = window.scrollY;
    if (prog) prog.style.transform = "scaleX(" + (h > 0 ? y / h : 0) + ")";
    if (bar) bar.classList.toggle("solid", y > 24);
    if (steps) {
      var r = steps.getBoundingClientRect(), p = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - r.top) / r.height));
      steps.style.setProperty("--p", p);
      $$("li", steps).forEach(function (li) { var lr = li.getBoundingClientRect(); li.classList.toggle("on", lr.top < window.innerHeight * 0.62); });
    }
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll); onScroll();

  /* hero visual tilt */
  var hv = $("#hv");
  if (hv && !reduce && window.matchMedia("(hover:hover)").matches) {
    var hero = $(".hero");
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      hv.style.setProperty("--tx", (x * 14).toFixed(1) + "px"); hv.style.setProperty("--ty", (y * 10).toFixed(1) + "px");
    });
  }

  /* project card spotlight */
  $$(".flag, .lascot, .prow, .bcard, .cap a").forEach(function (c) {
    c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px"); });
  });

  /* Veryabill screen tabs */
  var tabs = $("#vtabs"), shot = $("#vshot");
  if (tabs && shot) tabs.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    $$("button", tabs).forEach(function (x) { x.classList.toggle("on", x === b); x.setAttribute("aria-selected", x === b ? "true" : "false"); });
    shot.classList.add("swap");
    setTimeout(function () { shot.src = b.dataset.src; shot.alt = b.dataset.alt; shot.classList.remove("swap"); }, 160);
  });

  /* mobile menu */
  var burger = $("#burger");
  function setMenu(o) { bar.classList.toggle("open", o); root.classList.toggle("menu-open", o); burger.setAttribute("aria-expanded", o ? "true" : "false"); burger.setAttribute("aria-label", o ? "Close menu" : "Open menu"); }
  if (burger && bar) {
    burger.addEventListener("click", function () { setMenu(!bar.classList.contains("open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
  }

  /* page transitions */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("a"); if (!a || reduce) return;
    var h = a.getAttribute("href");
    if (!h || a.target === "_blank" || e.metaKey || e.ctrlKey || e.shiftKey || /^(#|mailto:|tel:|https?:|javascript:)/.test(h) || a.hasAttribute("data-wa") || a.hasAttribute("data-mail")) return;
    e.preventDefault(); document.body.classList.add("leaving");
    setTimeout(function () { window.location.href = h; }, 220);
  });
  window.addEventListener("pageshow", function (e) { if (e.persisted) document.body.classList.remove("leaving"); setMenu && bar && setMenu(false); });
})();

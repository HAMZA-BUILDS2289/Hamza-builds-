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

/* ===== extras: network, counters, terminal, cursor ===== */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches;

  /* avatar from slots */
  var av = $("#avatar"), map = window.SLOTS || {};
  if (av && map.avatar) { var t = new Image(); t.onload = function () { av.src = map.avatar; av.classList.add("photo"); }; t.src = map.avatar; }

  /* interactive network behind the hero */
  var cv = $("#net");
  if (cv && cv.getContext) {
    var cx = cv.getContext("2d"), W = 0, H = 0, pts = [], mouse = { x: -999, y: -999 }, run = true, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var hero = cv.parentNode;
    var size = function () {
      var r = hero.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px"; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(70, Math.max(24, W * H / 17000))); pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .28, vy: (Math.random() - .5) * .28 });
    };
    var draw = function () {
      cx.clearRect(0, 0, W, H);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (!reduce) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
        var dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 140 && !reduce) { p.x += dx / d * 0.7; p.y += dy / d * 0.7; }
        cx.fillStyle = "rgba(140,196,255,.7)"; cx.beginPath(); cx.arc(p.x, p.y, 1.5, 0, 6.283); cx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], ex = p.x - q.x, ey = p.y - q.y, dd = ex * ex + ey * ey;
          if (dd < 15000) { cx.strokeStyle = "rgba(140,196,255," + (0.22 * (1 - dd / 15000)).toFixed(3) + ")"; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(q.x, q.y); cx.stroke(); }
        }
      }
      if (run && !reduce) requestAnimationFrame(draw);
    };
    size(); draw();
    window.addEventListener("resize", function () { size(); if (reduce) draw(); });
    hero.addEventListener("mousemove", function (e) { var r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener("mouseleave", function () { mouse.x = mouse.y = -999; });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !run) { run = true; draw(); } run = v; }).observe(hero);
  }

  /* counters */
  var cs = $$("[data-count]");
  if (cs.length && "IntersectionObserver" in window && !reduce) {
    var co = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return; co.unobserve(e.target);
        var el = e.target, to = +el.dataset.count, t0 = null;
        var step = function (t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
        el.textContent = "0"; requestAnimationFrame(step);
      });
    }, { threshold: .6 });
    cs.forEach(function (el) { co.observe(el); });
  }

  /* terminal typing */
  var term = $("#term");
  if (term) {
    var lines = [
      ["$ ", "git push origin main", "c"],
      ["", "Vercel: building...", "d"],
      ["✓ ", "database rules checked", "ok"],
      ["✓ ", "payment webhook verified", "ok"],
      ["✓ ", "mobile layout checked", "ok"],
      ["✓ ", "deployed to production", "ok"],
      ["→ ", "your site is live", "hl"]
    ];
    var render = function (n, partial) {
      term.innerHTML = lines.slice(0, n).map(function (l) { return '<span class="' + l[2] + '">' + l[0] + l[1] + "</span>"; }).join("\n") + (partial !== undefined ? "\n" + partial : "") + '<span class="caret"></span>';
    };
    if (reduce || !("IntersectionObserver" in window)) render(lines.length);
    else {
      render(lines.length);
      var started = false;
      new IntersectionObserver(function (es, o) {
        if (!es[0].isIntersecting || started) return; started = true; o.disconnect();
        var i = 0, c = 0; render(0, "");
        var tick = function () {
          if (i >= lines.length) { render(lines.length); return; }
          var l = lines[i];
          if (l[2] === "c") { c++; render(i, '<span class="c">' + l[0] + l[1].slice(0, c) + "</span>"); if (c >= l[1].length) { i++; c = 0; setTimeout(tick, 500); } else setTimeout(tick, 55); }
          else { i++; render(i); setTimeout(tick, 420); }
        };
        tick();
      }, { threshold: .5 }).observe(term);
    }
  }

  /* custom cursor over project images */
  if (fine && !reduce) {
    var cur = document.createElement("div"); cur.className = "cur"; cur.textContent = "Open"; document.body.appendChild(cur);
    var x = 0, y = 0, tx = 0, ty = 0;
    document.addEventListener("mousemove", function (e) { tx = e.clientX; ty = e.clientY; });
    (function loop() { x += (tx - x) * .2; y += (ty - y) * .2; cur.style.transform = "translate(" + x + "px," + y + "px) translate(-50%,-50%)"; requestAnimationFrame(loop); })();
    $$(".pimg, .lascot-img a, .hv-a, .hv-b, .vlap, .prow-img").forEach(function (el) {
      el.addEventListener("mouseenter", function () { cur.classList.add("on"); });
      el.addEventListener("mouseleave", function () { cur.classList.remove("on"); });
    });
  }
})();

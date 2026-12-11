(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;

  /* photo slots: set a path in js/slots.js and the placeholder becomes the photo */
  var map = window.SLOTS || {};
  $$("[data-slot]").forEach(function (f) {
    var src = map[f.getAttribute("data-slot")];
    if (!src) return;
    var img = new Image(); img.alt = (f.querySelector("b") || {}).textContent || "";
    img.onload = function () { f.classList.add("has"); f.innerHTML = ""; f.appendChild(img); };
    img.src = src;
  });

  /* reveal on scroll */
  var rv = $$(".rv, .codecard");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.05 });
    rv.forEach(function (el, i) { el.style.setProperty("--d", ((i % 3) * 70) + "ms"); io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });

  /* progress, header state, process timeline */
  var bar = $("#bar"), prog = $("#progress"), steps = $("#steps"), ticking = false;
  function onScroll() {
    ticking = false;
    var h = root.scrollHeight - window.innerHeight, y = window.scrollY;
    if (prog) prog.style.transform = "scaleX(" + (h > 0 ? y / h : 0) + ")";
    if (bar) bar.classList.toggle("solid", y > 24);
    if (steps) {
      var r = steps.getBoundingClientRect(), p = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - r.top) / r.height));
      steps.style.setProperty("--p", p);
      $$("li", steps).forEach(function (li) { li.classList.toggle("on", li.getBoundingClientRect().top < window.innerHeight * 0.62); });
    }
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll); onScroll();

  /* hero: code is typed while the website assembles */
  var stage = $("#stage"), code = $("#code"), replay = $("#replay");
  var LINES = [
    ['<span class="p">&lt;</span><span class="t">Header</span> <span class="a">brand</span><span class="p">=</span><span class="s">"Your Brand"</span> <span class="p">/&gt;</span>', '<Header brand="Your Brand" />', 1],
    ['<span class="p">&lt;</span><span class="t">Hero</span> <span class="a">title</span><span class="p">=</span><span class="s">"Sell online"</span> <span class="p">/&gt;</span>', '<Hero title="Sell online" />', 2],
    ['<span class="p">&lt;</span><span class="t">Button</span><span class="p">&gt;</span>Get started<span class="p">&lt;/</span><span class="t">Button</span><span class="p">&gt;</span>', '<Button>Get started</Button>', 3],
    ['<span class="p">&lt;</span><span class="t">ProductGrid</span> <span class="a">count</span><span class="p">={</span><span class="s">3</span><span class="p">}</span> <span class="p">/&gt;</span>', '<ProductGrid count={3} />', 4],
    ['<span class="k">await</span> <span class="a">deploy</span><span class="p">(</span><span class="s">"production"</span><span class="p">)</span>', 'await deploy("production")', 5]
  ];
  var runId = 0, timers = [];
  function clearT() { timers.forEach(clearTimeout); timers = []; }
  function showStep(n) { $$(".asm", stage).forEach(function (e) { if (+e.getAttribute("data-s") <= n) e.classList.add("on"); }); }
  function finalCode() {
    code.innerHTML = LINES.map(function (l, i) { return '<span class="ln">' + (i + 1) + '</span>' + l[0]; }).join("\n");
  }
  function play() {
    if (!stage || !code) return;
    clearT(); var id = ++runId;
    $$(".asm", stage).forEach(function (e) { e.classList.remove("on"); });
    code.innerHTML = "";
    var li = 0;
    function line() {
      if (id !== runId) return;
      if (li >= LINES.length) { code.innerHTML = code.innerHTML.replace(/<span class="caret"><\/span>/, "") + '<span class="caret"></span>'; return; }
      var L = LINES[li], plain = L[1], n = 0, prefix = code.innerHTML.replace(/<span class="caret"><\/span>/, "") + (li ? "\n" : "") + '<span class="ln">' + (li + 1) + '</span>';
      var step = L[2];
      (function type() {
        if (id !== runId) return;
        n += 2;
        if (n >= plain.length) {
          code.innerHTML = prefix + L[0] + '<span class="caret"></span>';
          showStep(step); li++;
          timers.push(setTimeout(line, 260));
          return;
        }
        var shown = plain.slice(0, n).replace(/&/g, "&amp;").replace(/</g, "&lt;");
        code.innerHTML = prefix + '<span class="a">' + shown + '</span><span class="caret"></span>';
        timers.push(setTimeout(type, 22));
      })();
    }
    timers.push(setTimeout(line, 700));
  }
  if (stage && code) {
    if (reduce) { finalCode(); $$(".asm", stage).forEach(function (e) { e.classList.add("on"); }); }
    else {
      play();
      if ("IntersectionObserver" in window) {
        /* pause work when the hero is off screen, nothing else to do */
        new IntersectionObserver(function (es) { stage.classList.toggle("paused", !es[0].isIntersecting); }).observe(stage);
      }
    }
    if (replay) replay.addEventListener("click", function () { if (reduce) return; play(); });
  }

  /* project previews: scroll length for hover scrolling */
  function sizeShots() {
    $$(".scrollshot").forEach(function (s) {
      var img = $("img", s); if (!img) return;
      var d = img.offsetHeight - s.offsetHeight; s.style.setProperty("--dy", Math.max(0, d) + "px");
    });
  }
  $$(".scrollshot img").forEach(function (i) { if (i.complete) sizeShots(); else i.addEventListener("load", sizeShots); });
  window.addEventListener("resize", sizeShots); sizeShots();

  /* mobile menu */
  var burger = $("#burger");
  function setMenu(o) { bar.classList.toggle("open", o); root.classList.toggle("menu-open", o); burger.setAttribute("aria-expanded", o ? "true" : "false"); burger.setAttribute("aria-label", o ? "Close menu" : "Open menu"); }
  if (burger && bar) {
    burger.addEventListener("click", function () { setMenu(!bar.classList.contains("open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    $$("#links a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  }

  /* page transitions */
  window.addEventListener("pageshow", function () { document.body.classList.remove("leaving"); });
  $$("a[href]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var h = a.getAttribute("href");
      if (e.metaKey || e.ctrlKey || e.shiftKey || a.target || !h || h.charAt(0) === "#" || /^(https?:|mailto:|tel:)/.test(h) || a.hasAttribute("data-wa") || a.hasAttribute("data-mail") || reduce) return;
      e.preventDefault(); document.body.classList.add("leaving");
      setTimeout(function () { location.href = h; }, 180);
    });
  });
})();

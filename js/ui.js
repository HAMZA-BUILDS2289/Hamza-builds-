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
  var runId = 0, timers = [], play, showStep;
  function clearT() { timers.forEach(clearTimeout); timers = []; }
  showStep = function (n) { $$(".asm", stage).forEach(function (e) { if (+e.getAttribute("data-s") <= n) e.classList.add("on"); }); };
  function finalCode() {
    code.innerHTML = LINES.map(function (l, i) { return '<span class="ln">' + (i + 1) + '</span>' + l[0]; }).join("\n");
  }
  play = function () {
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

  /* ===== motion layer ===== */
  var fine = window.matchMedia && window.matchMedia("(hover:hover) and (pointer:fine)").matches;

  $$("h2.rv").forEach(function (h) {
    if (reduce || h.querySelector(".sw")) return;
    var w = 0;
    h.innerHTML = h.textContent.trim().split(/\s+/).map(function (t) { return '<span class="sw"><span style="--w:' + (w++) + '">' + t + "</span></span>"; }).join(" ");
    h.classList.add("sp");
  });
  $$(".kicker").forEach(function (k) { if (!reduce) { k.classList.add("rv"); if ("IntersectionObserver" in window) io.observe(k); else k.classList.add("in"); } });
  $$(".skill").forEach(function (sk) { $$(".tech", sk).forEach(function (t, i) { t.style.setProperty("--k", i); }); });
  $$(".bf, .lascot-img").forEach(function (el) { if (!reduce && "IntersectionObserver" in window) { el.classList.add("rv"); io.observe(el); } });

  if (stage && !reduce) {
    var hero = $(".hero");
    if (fine && hero) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        stage.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
        stage.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
      });
      hero.addEventListener("pointerleave", function () { stage.style.setProperty("--mx", 0); stage.style.setProperty("--my", 0); });
    }
    window.addEventListener("scroll", function () { if (window.scrollY < 900) stage.style.setProperty("--sy", window.scrollY); }, { passive: true });
  }

  var cur = $("#cursor"), toast = $("#toast"), cartn = $("#cartn"), edstat = $("#edstat");
  function demo(id) {
    if (!cur || reduce) return;
    var br = $(".browser", stage), cta = $(".b-cta", stage), cart = $(".cartb", stage);
    var b = br.getBoundingClientRect();
    cur.style.setProperty("--cx", (b.width * 0.78) + "px"); cur.style.setProperty("--cy", (b.height * 0.8) + "px");
    cur.classList.add("show");
    timers.push(setTimeout(function () {
      if (id !== runId) return;
      var bb = br.getBoundingClientRect(), rr = cta.getBoundingClientRect();
      cur.style.setProperty("--cx", (rr.left - bb.left + rr.width * 0.55) + "px");
      cur.style.setProperty("--cy", (rr.top - bb.top + rr.height * 0.45) + "px");
    }, 120));
    timers.push(setTimeout(function () { if (id !== runId) return; cur.classList.add("click"); cta.classList.add("press"); }, 1450));
    timers.push(setTimeout(function () {
      if (id !== runId) return;
      cta.classList.remove("press"); cartn.textContent = "1"; cart.classList.add("bump"); toast.classList.add("show");
    }, 1650));
    timers.push(setTimeout(function () { cur.classList.remove("show"); cur.classList.remove("click"); }, 2400));
    timers.push(setTimeout(function () { toast.classList.remove("show"); cart.classList.remove("bump"); }, 5200));
  }
  function resetDemo() {
    if (!cur) return;
    cur.classList.remove("show", "click"); toast.classList.remove("show"); cartn.textContent = "0";
    var c = $(".cartb", stage); if (c) c.classList.remove("bump");
    var t = $(".b-cta", stage); if (t) t.classList.remove("press");
    if (edstat) edstat.classList.remove("on");
  }
  if (stage && !reduce && code) {
    var _play = play, _show = showStep;
    play = function () { resetDemo(); _play(); };
    showStep = function (n) { _show(n); if (n === 5) { if (edstat) edstat.classList.add("on"); demo(runId); } };
    play();
  }

  if (fine && !reduce) {
    $$(".flag-vis, .self .bf, .lascot-img").forEach(function (el) {
      el.classList.add("tilt");
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--ry", (x * 4).toFixed(2) + "deg"); el.style.setProperty("--rx", (-y * 3).toFixed(2) + "deg");
      });
      el.addEventListener("pointerleave", function () { el.style.setProperty("--ry", "0deg"); el.style.setProperty("--rx", "0deg"); });
    });
    $$(".hero .btn, .final .btn, .contact-sec .btn").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty("--bx", ((e.clientX - r.left - r.width / 2) * 0.12).toFixed(1) + "px");
        b.style.setProperty("--by", ((e.clientY - r.top - r.height / 2) * 0.2).toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", function () { b.style.setProperty("--bx", "0px"); b.style.setProperty("--by", "0px"); });
    });
  }
})();

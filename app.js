(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(pointer: fine)").matches;

  /* ===== شريط تقدم السكرول ===== */
  var bar = document.createElement("div");
  bar.className = "progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.appendChild(bar);

  function onScroll() {
    var max = document.documentElement.scrollHeight - innerHeight;
    var p = max > 0 ? Math.min(scrollY / max, 1) : 0;
    bar.style.transform = "scaleX(" + p + ")";
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ===== الظهور بالسكرول ===== */
  var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  items.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentElement.children, function (n) {
      return n.classList.contains("reveal");
    });
    el.style.setProperty("--d", sibs.indexOf(el) * 110 + "ms");
  });

  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ===== كروت الخدمات: إضاءة وميلان مع الماوس ===== */
  document.querySelectorAll(".card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      var x = e.clientX - r.left;
      var y = e.clientY - r.top;
      card.style.setProperty("--mx", x + "px");
      card.style.setProperty("--my", y + "px");
      if (!reduce && fine) {
        card.style.setProperty("--ry", ((x / r.width) - 0.5) * 8 + "deg");
        card.style.setProperty("--rx", ((y / r.height) - 0.5) * -8 + "deg");
      }
    });
    card.addEventListener("pointerleave", function () {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });

  /* ===== حركة الهيرو مع الماوس ===== */
  var hero = document.querySelector(".hero");
  if (hero && !reduce && fine) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      hero.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
  }

  /* ===== بخور: ذرات ذهبية بتطلع لفوق ===== */
  var c = document.getElementById("incense");
  if (c) {
    var ctx = c.getContext("2d");
    var w = 0, h = 0, parts = [], running = false, inView = true, raf = 0;

    function spawn(initial) {
      return {
        x: Math.random() * w,
        y: initial ? Math.random() * h : h + 12,
        r: Math.random() * 2.2 + 0.6,
        vy: Math.random() * 0.35 + 0.12,
        ph: Math.random() * 6.28,
        sw: Math.random() * 0.012 + 0.004,
        a: Math.random() * 0.5 + 0.25
      };
    }

    function size() {
      var rect = c.parentElement.getBoundingClientRect();
      var dpr = Math.min(devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      c.width = w * dpr;
      c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(24, Math.min(90, Math.round(w * h / 15000)));
      parts = [];
      for (var i = 0; i < n; i++) parts.push(spawn(true));
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y -= p.vy;
        p.ph += p.sw;
        var x = p.x + Math.sin(p.ph * 6) * 18;
        var fade = Math.max(0, Math.min(1, p.y / (h * 0.35)));
        if (p.y < -10) { parts[i] = spawn(false); continue; }
        var a = p.a * fade;
        var g = ctx.createRadialGradient(x, p.y, 0, x, p.y, p.r * 5);
        g.addColorStop(0, "rgba(240,200,110," + a + ")");
        g.addColorStop(1, "rgba(240,200,110,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, p.y, p.r * 5, 0, 6.2832);
        ctx.fill();
      }
    }

    function loop() {
      draw();
      raf = requestAnimationFrame(loop);
    }
    function start() {
      if (!running && !reduce) { running = true; raf = requestAnimationFrame(loop); }
    }
    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    size();
    draw();

    addEventListener("resize", function () {
      size();
      if (!running) draw();
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) {
        inView = es[0].isIntersecting;
        if (inView && !document.hidden) start(); else stop();
      }).observe(c.parentElement);
    } else {
      start();
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else if (inView) start();
    });
  }
})();
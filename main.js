/* ==========================================================
   HOUSE OF GEOSMIN — behaviour (menu, project cards, pop-up,
   videos, dusk/day switch, section viewer).
   You rarely need to edit this file.
   The only thing here you may change: the WhatsApp number below.
   ========================================================== */
(function () {
  "use strict";

  var WA_NUMBER = "918884942593"; // country code + number, no + or spaces

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isVideo = function (src) { return /\.mp4$/i.test(src || ""); };
  var posterOf = function (src) { return src.replace(/\.mp4$/i, "-poster.jpg"); };

  /* ---------- header: gets a paper background once you scroll; mobile menu ---------- */
  var header = $("#siteHeader");
  function onScroll() { header.classList.toggle("solid", window.scrollY > 30); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  $("#menuBtn").addEventListener("click", function () {
    var open = header.classList.toggle("open");
    this.setAttribute("aria-expanded", open ? "true" : "false");
    this.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("locked", open);
  });
  $$("#mainNav a").forEach(function (a) {
    a.addEventListener("click", function () {
      header.classList.remove("open");
      document.body.classList.remove("locked");
      $("#menuBtn").setAttribute("aria-expanded", "false");
    });
  });

  /* ---------- scroll reveal (fade up / grow) ---------- */
  var io = null;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        if (en.target._onIn) en.target._onIn();
        io.unobserve(en.target);
      });
    }, { threshold: 0.12 });
  }
  function observe(el) { if (io) io.observe(el); else el.classList.add("in"); }
  $$(".reveal").forEach(observe);

  /* ---------- videos: load and play only when on screen ---------- */
  var vio = null;
  if ("IntersectionObserver" in window) {
    vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) {
          $$("source[data-src]", v).forEach(function (s) { s.src = s.getAttribute("data-src"); s.removeAttribute("data-src"); v.load(); });
          if (!reduce) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        } else if (!v.paused) {
          v.pause();
        }
      });
    }, { threshold: 0.2 });
  }
  function watchVideo(v) {
    if (vio) vio.observe(v);
    else $$("source[data-src]", v).forEach(function (s) { s.src = s.getAttribute("data-src"); v.load(); });
  }
  $$("video.lazyvid").forEach(watchVideo);

  /* ---------- helpers: images and videos with a safe placeholder ---------- */
  var MARK = '<svg class="mark" viewBox="0 300 1240 1180" aria-hidden="true"><use href="#logo-art"/></svg>';
  function placeholder(label) {
    var d = document.createElement("div");
    d.className = "ph";
    d.innerHTML = MARK + "<span>" + (label || "Photo coming soon") + "</span>";
    return d;
  }
  function makeImg(src, alt, eager) {
    if (!src) return placeholder();
    var img = new Image();
    img.alt = alt || "";
    if (!eager) img.loading = "lazy";
    img.decoding = "async";
    img.onerror = function () { if (img.parentNode) img.parentNode.replaceChild(placeholder(), img); };
    img.src = src;
    return img;
  }
  function makeVideo(src, poster, label, lazy) {
    var v = document.createElement("video");
    v.muted = true; v.loop = true; v.playsInline = true;
    v.setAttribute("muted", ""); v.setAttribute("playsinline", "");
    v.preload = lazy ? "none" : "auto";
    if (poster) v.poster = poster;
    if (label) v.setAttribute("aria-label", label);
    var s = document.createElement("source");
    s.type = "video/mp4";
    if (lazy) s.setAttribute("data-src", src); else s.src = src;
    v.appendChild(s);
    if (lazy) { v.className = "lazyvid"; watchVideo(v); }
    else if (!reduce) { v.autoplay = true; }
    return v;
  }

    /* ---------- the eraser: rub the pencil sketch away to reveal the colour photo ---------- */
  var finePointer = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
  function eraser(media, colour, cardEl) {
    var cv = document.createElement("canvas"); cv.className = "er"; cv.setAttribute("aria-hidden", "true");
    media.appendChild(cv);
    var ctx = cv.getContext("2d"), mask = document.createElement("canvas"), m = mask.getContext("2d");
    var isVid = colour.tagName === "VIDEO", src = null, dpr = 1, W = 0, H = 0;
    var last = null, active = false, restoring = false, raf = 0, lastCrumb = 0, painted = false;

    function source() {
      if (src) return src;
      if (isVid) { src = colour; return src; }
      var im = colour.tagName === "IMG" ? colour : null;
      if (!im) return null;
      if (im.loading === "lazy") im.loading = "eager";
      src = im; return src;
    }
    function ok(s) { return s && (s.tagName === "VIDEO" ? s.readyState >= 2 : (s.complete && s.naturalWidth)); }
    function drawCover(s) {
      var sw = s.videoWidth || s.naturalWidth, sh = s.videoHeight || s.naturalHeight, k = Math.max(W / sw, H / sh);
      var dw = sw * k, dh = sh * k; ctx.drawImage(s, (W - dw) / 2, (H - dh) / 2, dw, dh);
    }
    function render() {
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, W, H);
      var s = source(); if (!painted || !ok(s)) return;
      ctx.drawImage(mask, 0, 0);
      ctx.globalCompositeOperation = "source-in";
      drawCover(s);
      ctx.globalCompositeOperation = "source-over";
    }
    function size() {
      var r = media.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = cv.width = mask.width = Math.max(1, Math.round(r.width * dpr));
      H = cv.height = mask.height = Math.max(1, Math.round(r.height * dpr));
      painted = false; render();
    }
    if ("ResizeObserver" in window) new ResizeObserver(size).observe(media); else window.addEventListener("resize", size);
    media._onIn = function () { size(); var s = source(); if (s && !isVid) s.addEventListener("load", render, { once: true }); };

    // a rough, grainy eraser stroke rather than a perfect circle
    function rub(x, y) {
      var R = Math.max(18 * dpr, W * 0.05);
      m.globalCompositeOperation = "source-over";
      if (last) {
        m.strokeStyle = "rgba(0,0,0,.5)"; m.lineWidth = R * 1.4; m.lineCap = "round";
        m.beginPath(); m.moveTo(last[0], last[1]); m.lineTo(x, y); m.stroke();
      }
      for (var i = 0; i < 16; i++) {
        var a = Math.random() * 6.283, d = Math.random() * R;
        m.fillStyle = "rgba(0,0,0," + (0.4 + Math.random() * 0.45) + ")";
        m.beginPath(); m.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, (2 + Math.random() * 6) * dpr, 0, 6.283); m.fill();
      }
      last = [x, y]; painted = true;
    }
    function crumbs(x, y) {
      var now = Date.now(); if (reduce || now - lastCrumb < 70) return; lastCrumb = now;
      for (var i = 0; i < 2; i++) {
        var c = document.createElement("span"); c.className = "crumb";
        c.style.left = (x / dpr + (Math.random() - .5) * 16) + "px"; c.style.top = (y / dpr + (Math.random() - .5) * 10) + "px";
        c.style.setProperty("--dx", ((Math.random() - .5) * 40) + "px");
        media.appendChild(c); setTimeout(function (el) { return function () { if (el.parentNode) el.parentNode.removeChild(el); }; }(c), 950);
      }
    }
    function loop() {
      raf = 0;
      if (restoring) {
        // the pencil comes back: fade the erased marks out a little each frame
        m.globalCompositeOperation = "destination-out"; m.fillStyle = "rgba(0,0,0,.035)"; m.fillRect(0, 0, W, H);
        m.globalCompositeOperation = "source-over";
        restoring = ++restoreFrames < 110;
        if (!restoring) { m.clearRect(0, 0, W, H); painted = false; }
      }
      render();
      if (restoring || (active && isVid)) raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf) raf = requestAnimationFrame(loop); }
    var restoreFrames = 0;
    function start() { if (!W) size(); source(); active = true; restoring = false; last = null; }
    function stop() { active = false; last = null; restoreFrames = 0; restoring = !reduce; if (reduce) { m.clearRect(0, 0, W, H); painted = false; } kick(); }
    function fill() { start(); m.globalCompositeOperation = "source-over"; m.fillStyle = "#000"; m.fillRect(0, 0, W, H); painted = true; kick(); }

    if (finePointer) {
      media.addEventListener("pointerenter", function () { start(); if (reduce) fill(); });
      media.addEventListener("pointermove", function (e) {
        if (reduce) return;
        var r = media.getBoundingClientRect(), x = (e.clientX - r.left) * dpr, y = (e.clientY - r.top) * dpr;
        rub(x, y); crumbs(x, y); kick();
      });
      media.addEventListener("pointerleave", stop);
    }
    cardEl.addEventListener("focus", function () { if (cardEl.matches(":focus-visible")) fill(); });
    cardEl.addEventListener("blur", stop);

    // phones: the card erases itself in a few zig-zag strokes when it reaches the middle of the screen
    var auto = 0;
    media._lit = function (on) {
      cancelAnimationFrame(auto);
      if (!on) { stop(); return; }
      start();
      if (reduce) { fill(); return; }
      var t0 = 0, rows = 5;
      function step(t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / 1800), row = Math.floor(k * rows), f = k * rows - row;
        var x = (row % 2 ? 1 - f : f) * W, y = (row + .5) / rows * H + Math.sin(f * 9) * H * .03;
        rub(x, y); render();
        if (k < 1) auto = requestAnimationFrame(step); else { m.fillStyle = "#000"; m.fillRect(0, 0, W, H); render(); }
      }
      last = null; auto = requestAnimationFrame(step);
    };
  }

  /* ---------- phones: reveal a card's colour photo while it is in the middle of the screen ---------- */
  var cio = null;
  if ("IntersectionObserver" in window && !(window.matchMedia && matchMedia("(hover: hover)").matches)) {
    cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        en.target.classList.toggle("lit", en.isIntersecting);
        if (en.target._lit) en.target._lit(en.isIntersecting);
      });
    }, { rootMargin: "-38% 0px -38% 0px" });
  }

  /* ---------- projects grid: an uneven, gallery-like layout ---------- */
  var projects = (window.PROJECTS || []).filter(function (p) { return p && p.name; });
  var grid = $("#pgrid");

  function photosOf(p) {
    var arr = (p.photos && p.photos.length) ? p.photos.slice() : [];
    if (!arr.length && p.cover) arr.push(p.cover);
    return arr;
  }

  function card(p, i, cls) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pcard " + cls;
    b.setAttribute("aria-label", "Open project: " + p.name);

    var media = document.createElement("div");
    media.className = "pmedia grow-in";
    var coverSrc = p.cover || photosOf(p).filter(function (x) { return !isVideo(x); })[0];
    // 1) the pencil sketch, drawn straight onto the page ("<cover name>-sketch.jpg" next to the cover)
    if (coverSrc) {
      var sk = new Image();
      sk.className = "sk"; sk.alt = "Sketch of " + p.name; sk.loading = "lazy"; sk.decoding = "async";
      sk.onerror = function () { if (sk.parentNode) sk.parentNode.removeChild(sk); media.classList.add("nosk"); };
      sk.src = coverSrc.replace(/\.(jpe?g|png|webp)$/i, "-sketch.jpg");
      media.appendChild(sk);
    } else {
      media.classList.add("nosk");
    }
    // 2) the colour photo (or video) underneath the pencil: rubbing the sketch with the cursor
    //    erases the pencil and reveals it (on phones it erases itself when the card is mid-screen).
    //    No sketch file? The photo just shows.
    var colour = p.coverVideo ? makeVideo(p.coverVideo, p.cover, p.name, true) : makeImg(coverSrc, p.name);
    colour.classList.add("col");
    media.appendChild(colour);
    eraser(media, colour, b);

    var cap = document.createElement("span");
    cap.className = "pcap";
    cap.innerHTML = '<span class="n"></span><span class="m"></span>' + (p.label ? '<span class="l"></span>' : "");
    $(".n", cap).textContent = p.name;
    $(".m", cap).textContent = [p.location, p.type].filter(Boolean).join(" · ");
    if (p.label) $(".l", cap).textContent = p.label;

    b.appendChild(media);
    b.appendChild(cap);
    b.addEventListener("click", function () { openProject(i, b); });
    observe(media);
    if (cio) cio.observe(media);
    return b;
  }

  if (grid) {
    if (!projects.length) {
      grid.outerHTML = '<p class="say">Projects coming soon.</p>';
    } else {
      // Rows repeat: a pair (big left + small right), a pair (small left + big right), a full-width one.
      // A project with  wide: true  always gets a full-width row of its own.
      var pattern = ["pairA", "pairB", "wide"], pi = 0, i = 0;
      while (i < projects.length) {
        var row = document.createElement("div");
        row.className = "prow";
        var kind = projects[i].wide ? "wide" : pattern[pi++ % pattern.length];
        if (kind !== "wide" && (i + 1 >= projects.length || projects[i + 1].wide)) kind = "wide";
        if (kind === "wide") {
          row.appendChild(card(projects[i], i, "c-wide")); i += 1;
        } else if (kind === "pairA") {
          row.appendChild(card(projects[i], i, "c-a"));
          row.appendChild(card(projects[i + 1], i + 1, "c-b")); i += 2;
        } else {
          row.appendChild(card(projects[i], i, "c-c"));
          row.appendChild(card(projects[i + 1], i + 1, "c-d")); i += 2;
        }
        grid.appendChild(row);
      }
    }
  }

  /* ---------- hero: sketches that draw themselves, one after another ---------- */
  (function () {
    var slides = $$("#heroStage .hs"), cap = $("#heroCap");
    if (slides.length < 2 || reduce) return;
    var n = 0;
    setInterval(function () {
      slides[n].classList.remove("on");
      n = (n + 1) % slides.length;
      slides[n].classList.add("on");
      if (cap) cap.textContent = slides[n].getAttribute("data-cap") || "";
    }, 6500);
  })();

  /* ---------- red pencil underlines draw themselves when seen ---------- */
  (function () {
    var heads = $$(".scribble").map(function (s) { return s.parentNode; });
    if (!("IntersectionObserver" in window)) { heads.forEach(function (h) { h.classList.add("drawn"); }); return; }
    var dio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("drawn"); dio.unobserve(e.target); } });
    }, { threshold: 0.6 });
    heads.forEach(function (h) { dio.observe(h); });
  })();

  /* ---------- Rampura: dusk / day switch ---------- */
  (function () {
    var box = $("#dayDusk"), dusk = $("#vDusk"), day = $("#vDay"), bD = $("#duskBtn"), bY = $("#dayBtn");
    if (!box || !dusk || !day) return;
    function set(isDay) {
      var from = isDay ? dusk : day, to = isDay ? day : dusk;
      try { if (from.readyState && to.readyState) to.currentTime = from.currentTime; } catch (e) {}
      box.classList.toggle("is-day", isDay);
      bD.classList.toggle("on", !isDay); bY.classList.toggle("on", isDay);
      bD.setAttribute("aria-pressed", String(!isDay)); bY.setAttribute("aria-pressed", String(isDay));
    }
    bD.addEventListener("click", function () { set(false); });
    bY.addEventListener("click", function () { set(true); });
  })();

  /* ---------- Anjan: section viewer (changes by itself until clicked) ---------- */
  (function () {
    var imgs = $$("#cutStage img"), tabs = $$("#cutTabs button"), note = $("#cutNote");
    if (!imgs.length || !tabs.length) return;
    var cur = 0, timer = null;
    function show(n) {
      cur = n;
      imgs.forEach(function (im, k) { im.classList.toggle("on", k === n); });
      tabs.forEach(function (t, k) { t.classList.toggle("on", k === n); t.setAttribute("aria-pressed", String(k === n)); });
      if (note) note.textContent = tabs[n].getAttribute("data-note") || "";
    }
    tabs.forEach(function (t, k) { t.addEventListener("click", function () { clearInterval(timer); timer = null; show(k); }); });
    if (!reduce) timer = setInterval(function () { show((cur + 1) % imgs.length); }, 5000);
  })();

  /* ---------- project pop-up ---------- */
  var modal = $("#modal");
  var stage = $("#mStage");
  var imgBox = $("#mImg");
  var thumbs = $("#mThumbs");
  var countEl = $("#mCount");
  var prevBtn = $("#mPrev");
  var nextBtn = $("#mNext");
  var closeBtn = $("#mClose");
  var cur = 0, photos = [], lastFocus = null, curProject = null;

  function showPhoto(n) {
    imgBox.innerHTML = "";
    if (!photos.length) {
      imgBox.appendChild(placeholder());
      countEl.hidden = true;
      prevBtn.hidden = nextBtn.hidden = true;
      return;
    }
    cur = (n + photos.length) % photos.length;
    var src = photos[cur], label = curProject.name + " – " + (cur + 1) + " of " + photos.length;
    imgBox.appendChild(isVideo(src) ? makeVideo(src, posterOf(src), label, false) : makeImg(src, label, true));
    countEl.textContent = (cur + 1) + " / " + photos.length;
    countEl.hidden = photos.length < 2;
    $$("button", thumbs).forEach(function (t, k) { t.classList.toggle("on", k === cur); });
    prevBtn.hidden = nextBtn.hidden = photos.length < 2;
  }

  function openProject(i, trigger) {
    curProject = projects[i];
    photos = photosOf(curProject);
    lastFocus = trigger || document.activeElement;

    $("#mTitle").textContent = curProject.name;
    $("#mLabel").textContent = curProject.label || "";
    $("#mAbout").textContent = curProject.about || "";

    var facts = $("#mFacts");
    facts.innerHTML = "";
    // Same order for every project: Type, Area, Location, Year, Duration, Scope
    // (third item = true means the box spans the full width)
    [["Type", curProject.type], ["Area", curProject.area], ["Location", curProject.location, true],
     ["Year", curProject.year], ["Duration", curProject.duration], ["Scope", curProject.scope, true]].forEach(function (f) {
      if (!f[1]) return;
      var d = document.createElement("div");
      if (f[2]) d.className = "wide";
      var dt = document.createElement("dt"); dt.textContent = f[0];
      var dd = document.createElement("dd"); dd.textContent = f[1];
      d.appendChild(dt); d.appendChild(dd);
      facts.appendChild(d);
    });

    thumbs.innerHTML = "";
    photos.forEach(function (src, k) {
      var tb = document.createElement("button");
      tb.type = "button";
      tb.setAttribute("aria-label", (isVideo(src) ? "Play video " : "Show photo ") + (k + 1));
      tb.appendChild(makeImg(isVideo(src) ? posterOf(src) : src, ""));
      tb.addEventListener("click", function () { showPhoto(k); });
      thumbs.appendChild(tb);
    });
    thumbs.hidden = photos.length < 2;

    var msg = "Hi House of Geosmin, I saw your project \"" + curProject.name + "\" and would like to talk about something similar.";
    $("#mCta").href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg);

    modal.hidden = false;
    document.body.classList.add("locked");
    showPhoto(0);
    requestAnimationFrame(function () { modal.classList.add("open"); });
    $(".m-info", modal).scrollTop = 0;
    setTimeout(function () { closeBtn.focus(); }, 60);
  }

  function closeProject() {
    modal.classList.remove("open");
    document.body.classList.remove("locked");
    setTimeout(function () { modal.hidden = true; imgBox.innerHTML = ""; }, reduce ? 0 : 350);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  $$("[data-close]", modal).forEach(function (el) { el.addEventListener("click", closeProject); });
  prevBtn.addEventListener("click", function () { showPhoto(cur - 1); });
  nextBtn.addEventListener("click", function () { showPhoto(cur + 1); });

  document.addEventListener("keydown", function (e) {
    if (modal.hidden) return;
    if (e.key === "Escape") closeProject();
    else if (e.key === "ArrowLeft") showPhoto(cur - 1);
    else if (e.key === "ArrowRight") showPhoto(cur + 1);
    else if (e.key === "Tab") {
      var f = $$('button:not([hidden]), a[href]', modal).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // swipe left/right on phones
  var sx = null;
  stage.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener("touchend", function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) showPhoto(cur + (dx < 0 ? 1 : -1));
    sx = null;
  }, { passive: true });

  /* ---------- footer year ---------- */
  var yr = $("#yr");
  if (yr) yr.textContent = new Date().getFullYear();
})();

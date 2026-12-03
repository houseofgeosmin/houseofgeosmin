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
      var R = Math.max(34 * dpr, W * 0.1);
      m.globalCompositeOperation = "source-over";
      if (last) {
        m.strokeStyle = "rgba(0,0,0,.5)"; m.lineWidth = R * 1.4; m.lineCap = "round";
        m.beginPath(); m.moveTo(last[0], last[1]); m.lineTo(x, y); m.stroke();
      }
      for (var i = 0; i < 30; i++) {
        var a = Math.random() * 6.283, d = Math.random() * R;
        m.fillStyle = "rgba(0,0,0," + (0.4 + Math.random() * 0.45) + ")";
        m.beginPath(); m.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, (3 + Math.random() * 9) * dpr, 0, 6.283); m.fill();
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

  // ✏️ EDIT: what the ladder man says when someone hovers over each project
  var PROJECT_LINES = {
    "Rampura Home": "Rampura Home! Wait till you see it at dusk. Click to look inside.",
    "Anjan Home": "Anjan Home in Uttrahalli, three floors of family life. Click for photos!",
    "Dr. Rao's Dental Centre": "Dr. Rao's Dental Centre, a clinic that doesn't feel like one. Have a look!",
    "Nisarga": "Nisarga in Jigani. That warm wood living room is my favourite.",
    "Koppa Home": "Koppa Home: exposed brick, a screen-block wall and a pool. Click it!",
    "Hosur Villa": "Hosur Villa, a family home just over the border. Peek inside!",
    "Bonny's Interiors": "Bonny's Interiors, every corner thought through. Take a look.",
    "IIM Colive": "IIM Colive: 4,000 sq ft of co-living behind that pixel facade!",
    "Vijay Ganesh Renovation": "Vijay Ganesh in HSR Layout, renovated in just 2 months. Press play!"
  };
  function projectLine(p) {
    return PROJECT_LINES[p.name] || (p.name + (p.location ? ", " + p.location : "") + ". Click to open it!");
  }
  function slug(n) { return String(n).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  function card(p, i, cls) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "pcard " + cls;
    b.setAttribute("aria-label", "Open project: " + p.name);
    b.id = "project-" + slug(p.name);
    b._media = null;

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

    b._media = media;
    b.appendChild(media);
    b.appendChild(cap);
    b.addEventListener("click", function () { openProject(i, b); });
    b.addEventListener("mouseenter", function () { if (window.climberSay) window.climberSay(projectLine(p)); });
    b.addEventListener("mouseleave", function () { if (window.climberSay) window.climberSay(null); });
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


  /* ---------- map: click a project name to jump to its card ---------- */
  function goToProject(name) {
    var c = document.getElementById("project-" + slug(name));
    if (!c) { var w = $("#work"); if (w) w.scrollIntoView({ behavior: "smooth" }); return; }
    c.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    c.classList.add("found");
    setTimeout(function () { if (c._media && c._media._lit) c._media._lit(true); }, 800);
    setTimeout(function () { c.classList.remove("found"); if (c._media && c._media._lit && !matchMedia("(hover: none)").matches) c._media._lit(false); }, 4200);
  }
  document.querySelectorAll(".plink").forEach(function (t) {
    t.addEventListener("click", function (e) { e.stopPropagation(); goToProject(t.getAttribute("data-p")); });
    t.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goToProject(t.getAttribute("data-p")); } });
  });

  /* ---------- the ladder: a little builder climbs it as you scroll ---------- */
  (function () {
    var ladder = $("#ladder"), climber = $("#climber"), say = $("#climberSay"), foot = $("footer");
    if (!ladder || !climber || !say || !foot) return;
    var crew = $("#crew"), CH = 82, top0 = 80, H = 0, moveT = null, tipT = null, tipI = 0, mode = "", chatting = false, chatDone = false, chatT = [];
    var tips = [
      "Psst\u2026 click any project to look inside.",
      "Rub a sketch with your cursor, it erases into colour!",
      "Find a project on the map and click its name.",
      "Every project opens up with photos and details.",
      "Try the dusk and day switch at Rampura."
    ];
    function layout() {
      H = Math.max(200, foot.offsetTop - top0 - 70);
      ladder.style.height = H + "px";
      place();
    }
    var held = false;
    function speak(t) { say.textContent = t; say.classList.toggle("on", !!t); }
    // other parts of the page can make him say something (project and contact hovers)
    window.climberSay = function (t) {
      if (chatting || mode === "bottom") return;
      held = !!t; speak(t || "");
    };
    // ✏️ EDIT: what he says when someone hovers over a way to contact us
    [["a[href*='wa.me'][href*='student']", "Students! Send us your CV on WhatsApp, chai's on us."],
     ["a[href*='wa.me']", "WhatsApp is the quickest way to reach us. We reply fast!"],
     ["a[href^='mailto:']", "Mail us your plot details and we'll write back soon."],
     ["a[href*='instagram.com']", "Follow us on Instagram for site updates and new projects!"],
     ["a[href^='tel:']", "Give us a ring, we love talking about homes."]].forEach(function (pair) {
      document.querySelectorAll(pair[0]).forEach(function (a) {
        if (a._said) return; a._said = true;
        a.addEventListener("mouseenter", function () { window.climberSay(pair[1]); });
        a.addEventListener("mouseleave", function () { window.climberSay(null); });
      });
    });
    function place() {
      var max = document.documentElement.scrollHeight - innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      var y = p * (H - CH);
      climber.style.top = y + "px";
      // the crew by the tree: stop for a chat when passing
      if (crew && !reduce) {
        var cy = crew.getBoundingClientRect().top + scrollY, my = top0 + y;
        if (Math.abs(my - cy) < 240) { if (!chatting && !chatDone) chat(); }
        else if (Math.abs(my - cy) > 600) { chatDone = false; }
        if (chatting && Math.abs(my - cy) > 420) stopChat();
      }
      if (chatting) return;
      if (p > 0.985) {
        if (mode !== "bottom") { mode = "bottom"; speak("You made it to the bottom! Click me and I\u2019ll carry you back up."); climber.setAttribute("tabindex", "0"); }
      } else if (mode === "bottom") { mode = ""; speak(""); climber.setAttribute("tabindex", "-1"); }
    }
    var lines = [
      ["me", "Hello down there! Busy day?"],
      ["crewA", "Just back from Rampura. That stone wall at dusk!"],
      ["me", "Have you seen the screen-block wall at Koppa?"],
      ["crewB", "Seen it? I want one on my house!"],
      ["crewS", "I\u2019m just here for the chai."],
      ["me", "Folks up there, click any project, they open right up!"]
    ];
    function chat() {
      chatting = true; clearInterval(tipT); speak("");
      lines.forEach(function (l, k) {
        chatT.push(setTimeout(function () {
          document.querySelectorAll(".crew .fig").forEach(function (f) { f.classList.remove("talking"); });
          if (l[0] === "me") speak(l[1]);
          else { speak(""); var f = document.getElementById(l[0]); if (f) { f.setAttribute("data-say", l[1]); f.classList.add("talking"); } }
        }, k * 2400));
      });
      chatT.push(setTimeout(function () {
        document.querySelectorAll(".crew .fig").forEach(function (f) { f.classList.remove("talking"); });
        speak(""); chatting = false; chatDone = true; chatT = []; startTips();
      }, lines.length * 2400 + 400));
    }
    function stopChat() {
      chatT.forEach(clearTimeout); chatT = []; chatting = false; chatDone = true; speak("");
      document.querySelectorAll(".crew .fig").forEach(function (f) { f.classList.remove("talking"); });
      startTips();
    }
    function startTips() {
      clearInterval(tipT);
      tipT = setInterval(function () {
        if (chatting || held || mode === "bottom") return;
        if (say.classList.contains("on")) { speak(""); return; }
        speak(tips[tipI++ % tips.length]);
      }, 4500);
    }
    addEventListener("scroll", function () {
      place();
      if (!reduce) { climber.classList.add("moving"); clearTimeout(moveT); moveT = setTimeout(function () { climber.classList.remove("moving"); }, 160); }
    }, { passive: true });
    addEventListener("resize", layout);
    addEventListener("load", layout);
    if (window.ResizeObserver) new ResizeObserver(layout).observe(document.body);
    climber.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); speak("Whee!"); });
    layout();
    setTimeout(function () { speak(tips[tipI++]); startTips(); }, 1800);
  })();


  /* ---------- footer street: bunting flags + the kid's kite ---------- */
  (function () {
    var bunt = document.getElementById("bunt"), flags = $(".street .flags");
    if (bunt && flags && bunt.getTotalLength) {
      var L = bunt.getTotalLength(), cols = ["#f6e9dc", "#f2c94c", "#ffb07a"], ns = "http://www.w3.org/2000/svg";
      for (var k = 1; k < 14; k++) {
        var pt = bunt.getPointAtLength(L * k / 14), f = document.createElementNS(ns, "path");
        f.setAttribute("d", "M" + (pt.x - 8) + " " + pt.y + " L" + (pt.x + 8) + " " + pt.y + " L" + pt.x + " " + (pt.y + 16) + " Z");
        f.setAttribute("fill", cols[k % 3]);
        flags.appendChild(f);
      }
    }
    var kite = $("#kite"), str = $("#kiteString path"), kid = $("#kiteKid"), talk = $("#contact");
    if (!kite || !str || !kid || !talk) return;
    var hx = 0, hy = 0, kx = 0, ky = 0, t0 = performance.now(), running = false;
    function measure() {
      var r = kid.getBoundingClientRect(), c = talk.getBoundingClientRect(), W = document.documentElement.clientWidth;
      hx = r.left + scrollX + r.width * 0.83; hy = r.top + scrollY + r.height * 0.38;   // the kid's raised hand
      kx = Math.max(24, W * (W < 700 ? 0.06 : 0.1));
      ky = c.top + scrollY + (W < 700 ? 30 : 120);
      draw(0);
    }
    function draw(t) {
      var dx = reduce ? 0 : Math.sin(t / 1400) * 14, dy = reduce ? 0 : Math.sin(t / 900) * 8, rot = reduce ? 0 : Math.sin(t / 1100) * 8;
      var x = kx + dx, y = ky + dy;
      kite.style.transform = "translate(" + (x - 27) + "px," + y + "px) rotate(" + rot + "deg)";
      var ax = x, ay = y + 33;                                   // where the string ties onto the kite
      var cx = (ax + hx) / 2 + (hx - ax) * 0.25 + 40, cy = (ay + hy) / 2 + 60; // a soft sag in the line
      str.setAttribute("d", "M" + ax + " " + ay + " Q" + cx + " " + cy + " " + hx + " " + hy);
    }
    function loop(t) { draw(t - t0); if (running) requestAnimationFrame(loop); }
    measure();
    addEventListener("resize", measure);
    addEventListener("load", measure);
    if (window.ResizeObserver) new ResizeObserver(measure).observe(document.body);
    if (!reduce) {
      var vis = new IntersectionObserver(function (es) {
        var on = es.some(function (e) { return e.isIntersecting; });
        if (on && !running) { running = true; requestAnimationFrame(loop); } else if (!on) running = false;
      });
      vis.observe(talk); vis.observe($("footer")); if ($("#join")) vis.observe($("#join"));
    }
    kite.addEventListener("click", function () {
      if (reduce) return;
      kite.classList.remove("loop"); void kite.offsetWidth; kite.classList.add("loop");
    });
    kid.addEventListener("mouseenter", function () { if (!reduce) { kite.classList.remove("loop"); void kite.offsetWidth; kite.classList.add("loop"); } });
  })();

  /* ---------- footer year ---------- */
  var yr = $("#yr");
  if (yr) yr.textContent = new Date().getFullYear();
})();

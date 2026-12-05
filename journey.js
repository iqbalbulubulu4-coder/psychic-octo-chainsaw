/* Mübariz Liseyi — "Həyat yolu" scroll animasiyası
   GSAP ScrollTrigger ilə idarə olunan 2D xətt (line-art) hekayəsi:
   Körpəlik → Bağça → Məktəb → Gənclik → Məzunluq.
   Hər fiqur real vektor xətlərlə (SVG path) qurulur; heç bir hazır şəkil yoxdur. */

(function () {
  "use strict";

  var svg = document.getElementById("journeySvg");
  if (!svg) return;

  var SVG_NS = "http://www.w3.org/2000/svg";

  /* ---------- Konfiqurasiya ---------- */

  var STAGE_STARTS = [6, 24, 42, 60, 78]; // timeline vahidləri (0..100)
  var STAGE_LABELS = ["Körpəlik", "Bağça", "Məktəb", "Gənclik", "Məzunluq"];

  var LAYOUTS = {
    desktop: {
      viewBox: "0 0 1200 560",
      groundY: 430,
      lineStart: 60,
      lineEnd: 1140,
      figXs: [125, 319, 514, 708, 902],
      labelY: 478,
      labelSize: 17,
      single: false,
      capFlyX: 205
    },
    mobile: {
      viewBox: "0 0 600 760",
      groundY: 520,
      lineStart: 40,
      lineEnd: 560,
      figXs: [300, 300, 300, 300, 300],
      labelY: 574,
      labelSize: 30,
      single: true,
      capFlyX: 235
    }
  };

  var CAP_Y = -171;   // baş örtüyünün qrup kökü (fiqur lokal koordinatı)
  var CAP_LAND = 171; // xəttə eniş (qrup kökü yerli 0-a çatır)
  var CAP_PEAK = -175;

  /* ---------- Köməkçi qurucular (xətt incəsənəti) ---------- */

  function mk(name, attrs) {
    var e = document.createElementNS(SVG_NS, name);
    if (attrs) {
      for (var k in attrs) e.setAttribute(k, attrs[k]);
    }
    return e;
  }

  // Profil (sağa baxan) baş: kəllə + burun + çənə
  function headPath(cx, cy, r) {
    return "M " + (cx - r) + " " + cy +
      " C " + (cx - r) + " " + (cy - r * 0.65) + " " + (cx - r * 0.6) + " " + (cy - r) + " " + cx + " " + (cy - r) +
      " C " + (cx + r * 0.45) + " " + (cy - r) + " " + (cx + r * 0.78) + " " + (cy - r * 0.72) + " " + (cx + r * 0.87) + " " + (cy - r * 0.4) +
      " L " + (cx + r * 1.15) + " " + (cy - r * 0.13) +
      " L " + (cx + r * 0.87) + " " + (cy + r * 0.05) +
      " C " + (cx + r * 0.87) + " " + (cy + r * 0.38) + " " + (cx + r * 0.68) + " " + (cy + r * 0.62) + " " + (cx + r * 0.45) + " " + (cy + r * 0.7) +
      " C " + (cx + r * 0.1) + " " + (cy + r * 0.84) + " " + (cx - r * 0.45) + " " + (cy + r * 0.78) + " " + (cx - r * 0.73) + " " + (cy + r * 0.5) +
      " C " + (cx - r * 0.94) + " " + (cy + r * 0.27) + " " + (cx - r) + " " + (cy + r * 0.14) + " " + (cx - r) + " " + cy + " Z";
  }

  // Eyni saç xətti — bütün mərhələlərdə "eyni şəxs" hissini saxlayır
  function hairPath(cx, cy, r) {
    return "M " + (cx - r * 0.85) + " " + (cy - r * 0.5) +
      " C " + (cx - r * 0.8) + " " + (cy - r * 1.05) + " " + (cx - r * 0.25) + " " + (cy - r * 1.3) + " " + (cx + r * 0.3) + " " + (cy - r * 1.15);
  }

  // Gövdə konturu (çiyin → bel → bud)
  function torsoPath(wS, sY, wH, hY) {
    var mid = (sY + hY) / 2;
    return "M " + -wS + " " + sY +
      " C " + (-wS - 1.2) + " " + mid + " " + (-wH - 1.4) + " " + (hY - (hY - sY) * 0.2) + " " + -wH + " " + hY +
      " L " + wH + " " + hY +
      " C " + (wH + 1.4) + " " + (hY - (hY - sY) * 0.2) + " " + (wS + 1.2) + " " + mid + " " + wS + " " + sY +
      " Z";
  }

  // Yumşaq əyarlı əl/ayaq (kvadratik əyri)
  function limb(sx, sy, cx, cy, hx, hy) {
    return "M " + sx + " " + sy + " Q " + cx + " " + cy + " " + hx + " " + hy;
  }

  function footPath(fx, fy, dir) {
    return "M " + fx + " " + fy + " l " + 6.5 * dir + " 0";
  }

  function roundRect(x, y, w, h, r) {
    return "M " + (x + r) + " " + y +
      " L " + (x + w - r) + " " + y + " Q " + (x + w) + " " + y + " " + (x + w) + " " + (y + r) +
      " L " + (x + w) + " " + (y + h - r) + " Q " + (x + w) + " " + (y + h) + " " + (x + w - r) + " " + (y + h) +
      " L " + (x + r) + " " + (y + h) + " Q " + x + " " + (y + h) + " " + x + " " + (y + h - r) +
      " L " + x + " " + (y + r) + " Q " + x + " " + y + " " + (x + r) + " " + y + " Z";
  }

  /* ---------- Beş həyat mərhələsi ---------- */

  // 1) Körpəlik — dördayavuşan körpə
  function buildBaby() {
    return {
      paths: [
        headPath(20, -32, 11),
        hairPath(20, -32, 11),
        // bədən konturu (boyundan bud qədər bağlı forma)
        "M 8 -30 C 1 -35 -9 -33 -15 -25 C -18 -21 -16.5 -16.5 -12 -15.5 C -5 -14 3 -19 9 -24 Z",
        limb(9, -26, 15, -14, 16, -3),   // ön qol
        limb(3, -25, 8, -14, 5, -3),     // arxa qol
        limb(-14, -20, -26, -11, -20, -2), // arxa ayaq
        footPath(-20, -2, 1),
        limb(-11, -17, -8, -9, -2, -3),  // ön ayaq
        footPath(-2, -3, 1)
      ]
    };
  }

  // 2) Bağça — dalbadal uşaq, əl qaldırmış
  function buildKinder() {
    return {
      paths: [
        headPath(0, -74, 11.5),
        hairPath(0, -74, 11.5),
        "M 0 -66 L 0 -61",               // boyun
        torsoPath(9, -62, 7, -38),
        limb(-8.5, -60, -14, -49, -12.5, -37), // arxa qol
        limb(8.5, -60, 15, -55, 18.5, -46),    // ön qol (alqış)
        limb(-4.5, -38, -5.5, -21, -5, -2),
        footPath(-5, -2, 1),
        limb(4.5, -38, 5, -21, 5, -2),
        footPath(5, -2, 1)
      ]
    };
  }

  // 3) Məktəb — çanta ilə məktəbli
  function buildSchool() {
    return {
      paths: [
        headPath(0, -104, 11),
        hairPath(0, -104, 11),
        "M 0 -96 L 0 -91",
        roundRect(-17, -84, 7.5, 20, 3), // məktəb çantası (arxada)
        torsoPath(9.5, -90, 7.5, -64),
        "M -10 -88 Q -4 -93 3 -87",      // çanta kəməri
        limb(-9, -88, -15, -77, -13, -66),
        limb(9, -88, 15.5, -78, 13.5, -67),
        limb(-4.5, -64, -6.5, -40, -6, -2),
        footPath(-6, -2, 1),
        limb(4.5, -64, 7, -40, 9, -2),
        footPath(9, -2, 1)
      ]
    };
  }

  // 4) Gənclik — kitab oxuyan yeniyetmə
  function buildTeen() {
    return {
      paths: [
        headPath(0, -136, 10.5),
        hairPath(0, -136, 10.5),
        "M 0 -129 L 0 -123",
        torsoPath(10, -122, 8, -92),
        // açıq kitab (ön tərəfdə)
        "M 8 -109 Q 2.5 -113 -3.5 -108.5 L -3.5 -98.5 Q 2.5 -103 8 -99.5 Z",
        "M 8 -109 Q 13.5 -113 19.5 -108.5 L 19.5 -98.5 Q 13.5 -103 8 -99.5 Z",
        limb(-10, -120, -16, -107, -14, -94), // arxa qol
        limb(10, -120, 16, -113, 19, -105),   // ön qol (kitabı tutur)
        limb(-5, -92, -7, -60, -7, -2),
        footPath(-7, -2, 1),
        limb(5, -92, 8, -60, 10, -2),
        footPath(10, -2, 1)
      ]
    };
  }

  // 5) Məzunluq — gəlinlik paltarı (gown), sonra qol qaldırıb papaq atır
  function buildGrad() {
    var cap = [
      // məzunluğu lövhəsi
      "M -14 -10 L 0 -16 L 14 -10 L 0 -4 Z",
      // başa oturan hissə
      "M -8 -1 Q -8 -7 0 -7 Q 8 -7 8 -1",
      // kəndir
      "M 14 -10 Q 18 -4 17 2"
    ];
    return {
      paths: [
        headPath(0, -160, 10),
        hairPath(0, -160, 10),
        "M 0 -152 L 0 -147",
        // gəlinlik paltarı
        "M -11 -148 C -13 -124 -21 -74 -24 -34 L 24 -34 C 21 -74 13 -124 11 -148 Z",
        "M -5.5 -148 L 0 -139 L 5.5 -148",
        "M 0 -139 L 0 -34",
        limb(-7, -34, -7, -18, -7, -2),
        footPath(-7, -2, 1),
        limb(7, -34, 7, -18, 7, -2),
        footPath(7, -2, 1),
        limb(-11, -146, -24, -130, -21, -110) // arxa qol (paltar konturunun xaricində)
      ],
      hang: limb(11, -146, 17, -131, 15, -115),           // qaldırılmamış ön qol
      raise: limb(11, -146, 20, -160, 24, -176),          // qaldırılmış ön qol
      cap: cap
    };
  }

  var BUILDERS = [buildBaby, buildKinder, buildSchool, buildTeen, buildGrad];

  /* ---------- Səhnənin qurulması ---------- */

  var refs = {
    figs: [],
    figPaths: [],
    labels: [],
    msDots: [],
    line: null,
    tipDot: null,
    starG: null,
    capG: null,
    raisePath: null,
    hangPath: null
  };

  function buildScene() {
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    refs.line = mk("path", { "class": "ln line-gold", pathLength: 100, d: "" });
    svg.appendChild(refs.line);

    var tipWrap = mk("g", {});
    refs.tipDot = mk("circle", { "class": "dot", r: 5 });
    tipWrap.appendChild(refs.tipDot);
    svg.appendChild(tipWrap);

    for (var i = 0; i < 5; i++) {
      var w = mk("g", {});
      var dot = mk("circle", { "class": "dot ms-dot", r: 4.5 });
      w.appendChild(dot);
      svg.appendChild(w);
      refs.msDots.push({ wrap: w, dot: dot });
    }

    BUILDERS.forEach(function (builder, idx) {
      var data = builder();
      var g = mk("g", { "class": "fig" });
      var arr = [];

      data.paths.forEach(function (d) {
        var p = mk("path", { "class": "ln", d: d, pathLength: 100 });
        g.appendChild(p);
        arr.push(p);
      });

      if (data.hang) {
        refs.hangPath = mk("path", { "class": "ln", d: data.hang, pathLength: 100 });
        g.appendChild(refs.hangPath);
        arr.push(refs.hangPath);
      }
      if (data.raise) {
        refs.raisePath = mk("path", { "class": "ln arm-raise", d: data.raise, pathLength: 100 });
        g.appendChild(refs.raisePath);
      }
      if (data.cap) {
        var capWrap = mk("g", { transform: "translate(0," + CAP_Y + ")" });
        refs.capG = mk("g", { "class": "cap" });
        data.cap.forEach(function (d) {
          var p = mk("path", { "class": "ln", d: d, pathLength: 100 });
          refs.capG.appendChild(p);
          arr.push(p);
        });
        var ball = mk("circle", { "class": "ln", cx: 17, cy: 3.5, r: 1.8, pathLength: 100 });
        refs.capG.appendChild(ball);
        arr.push(ball);
        capWrap.appendChild(refs.capG);
        g.appendChild(capWrap);
      }

      svg.appendChild(g);
      refs.figs.push(g);
      refs.figPaths.push(arr);
    });

    STAGE_LABELS.forEach(function (txt) {
      var t = mk("text", { "class": "stage-label", "text-anchor": "middle" });
      t.textContent = txt;
      svg.appendChild(t);
      refs.labels.push(t);
    });

    var starWrap = mk("g", {});
    refs.starG = mk("g", { "class": "star" });
    refs.starG.appendChild(mk("path", {
      "class": "star-ray",
      d: "M0 -13 L0 13 M -13 0 L13 0 M -9 -9 L9 9 M -9 9 L9 -9"
    }));
    starWrap.appendChild(refs.starG);
    svg.appendChild(starWrap);
  }

  /* ---------- Tərtibat (viewBox, mövqelər) ---------- */

  function milestoneX(L, i) {
    if (!L.single) return L.figXs[i];
    return L.lineStart + (L.lineEnd - L.lineStart) * (STAGE_STARTS[i] / 100);
  }

  function applyLayout(L) {
    svg.setAttribute("viewBox", L.viewBox);
    refs.line.setAttribute("d", "M " + L.lineStart + " " + L.groundY + " L " + L.lineEnd + " " + L.groundY);
    refs.tipDot.parentNode.setAttribute("transform", "translate(" + L.lineStart + "," + L.groundY + ")");
    refs.starG.parentNode.setAttribute("transform", "translate(" + L.lineEnd + "," + L.groundY + ")");

    refs.figs.forEach(function (g, i) {
      g.setAttribute("transform", "translate(" + L.figXs[i] + "," + L.groundY + ")");
    });
    refs.labels.forEach(function (t, i) {
      t.setAttribute("x", L.figXs[i]);
      t.setAttribute("y", L.labelY);
      t.setAttribute("font-size", L.labelSize);
    });
    refs.msDots.forEach(function (m, i) {
      m.wrap.setAttribute("transform", "translate(" + milestoneX(L, i) + "," + L.groundY + ")");
    });
  }

  /* ---------- Statik son vəziyyət (reduced-motion / fallback)
     !important — gsap tərəfindən sonradan yazıla bilən inline
     dəyərlərə qarşı son vəziyyəti qorumaq üçün ---------- */

  function setFinalState(L) {
    var allLn = svg.querySelectorAll(".ln");
    for (var i = 0; i < allLn.length; i++) {
      allLn[i].style.setProperty("stroke-dasharray", "100");
      allLn[i].style.setProperty("stroke-dashoffset", "0", "important");
      allLn[i].style.setProperty("opacity", "1", "important");
    }
    refs.labels.forEach(function (t, i) {
      var hide = L.single && i < refs.labels.length - 1;
      t.style.setProperty("opacity", hide ? "0" : "1", "important");
      t.style.setProperty("visibility", "visible", "important");
    });
    refs.msDots.forEach(function (m) {
      m.dot.style.setProperty("opacity", "1", "important");
      m.dot.style.setProperty("transform", "scale(1)", "important");
    });
    refs.starG.style.setProperty("opacity", "1", "important");
    refs.starG.style.setProperty("transform", "scale(1)", "important");
    if (refs.hangPath) refs.hangPath.style.setProperty("opacity", "0", "important");
    if (refs.raisePath) refs.raisePath.style.setProperty("opacity", "1", "important");
    if (refs.capG) {
      refs.capG.style.setProperty("transform", "translate(" + L.capFlyX + "px," + CAP_LAND + "px)", "important");
    }
    refs.tipDot.style.setProperty("opacity", "0", "important");
  }

  /* ---------- GSAP olmadıqda statik fallback ---------- */

  function staticFallback() {
    document.documentElement.classList.remove("js");
    var L = LAYOUTS[window.matchMedia("(max-width: 760px)").matches ? "mobile" : "desktop"];
    applyLayout(L);
    // Başlıqlar: masaüstündə hamısı, mobildə yalnız sonuncu (üst-üstə düşməsin)
    refs.labels.forEach(function (t, i) {
      if (L.single && i < refs.labels.length - 1) t.style.opacity = "0";
    });
    if (refs.raisePath) refs.raisePath.style.opacity = "0";
    refs.tipDot.style.opacity = "0";
  }

  /* ---------- Başlanğıc ---------- */

  buildScene();

  if (typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
    staticFallback();
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  function buildTimeline(mode) {
    var L = LAYOUTS[mode];
    applyLayout(L);

    /* Başlanğıc vəziyyətləri */
    gsap.set(svg.querySelectorAll(".ln"), { strokeDashoffset: 100, opacity: 0 });
    gsap.set(refs.labels, { autoAlpha: 0, y: 12 });
    gsap.set(refs.msDots.map(function (m) { return m.dot; }), { scale: 0, opacity: 0, transformOrigin: "50% 50%" });
    gsap.set(refs.starG, { scale: 0, opacity: 0, transformOrigin: "50% 50%" });
    gsap.set(refs.tipDot, { x: 0, opacity: 1 });
    gsap.set(refs.raisePath, { opacity: 0 });
    if (refs.capG) gsap.set(refs.capG, { x: 0, y: 0, rotation: 0 });

    /* Vahid 0..100 timeline → ScrollTrigger scrub ilə səhifə sürüşdürməsinə bağlı */
    var tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: ".journey",
        start: "top top",
        end: "+=560%",
        scrub: 0.65,
        pin: true,
        anticipatePin: 1
      }
    });

    /* Qızıl həyat xətti bütün hekayə boyunca uzanır */
    var lineLen = L.lineEnd - L.lineStart;
    tl.to(refs.line, { strokeDashoffset: 0, duration: 100 }, 0);
    tl.to(refs.tipDot, { x: lineLen, duration: 100 }, 0);

    /* Beş mərhələ */
    refs.figPaths.forEach(function (paths, i) {
      var s = STAGE_STARTS[i];
      var isGrad = i === 4;

      tl.to(paths, {
        strokeDashoffset: 0,
        opacity: 1,
        duration: isGrad ? 7 : 8,
        stagger: isGrad ? 0.38 : 0.55
      }, s);

      tl.to(refs.msDots[i].dot, {
        scale: 1,
        opacity: 1,
        duration: 3,
        ease: "back.out(2)"
      }, s);

      tl.to(refs.labels[i], { autoAlpha: 1, y: 0, duration: 5 }, s + 6);

      /* Mobildə yalnız bir fiqur görünür — əvvəlkini yumşaq keçidə yığırıq */
      if (L.single && i > 0) {
        tl.to(refs.figs[i - 1], { autoAlpha: 0, duration: 5 }, s + 1);
        tl.to(refs.labels[i - 1], { autoAlpha: 0, y: -10, duration: 4 }, s);
      }
    });

    /* Final: məzun qolunu qaldırır */
    if (refs.hangPath) {
      tl.to(refs.hangPath, { autoAlpha: 0, duration: 2.5 }, 90);
    }
    tl.to(refs.raisePath, { strokeDashoffset: 0, opacity: 1, duration: 3.5 }, 91.5);

    /* Final: papaq havaya atılır — hamar yayvari hərəkət */
    if (refs.capG) {
      tl.to(refs.capG, { x: L.capFlyX, rotation: 720, duration: 5, ease: "none" }, 95);
      tl.to(refs.capG, { y: CAP_PEAK, duration: 2.5, ease: "power2.out" }, 95);
      tl.to(refs.capG, { y: CAP_LAND, duration: 2.5, ease: "power2.in" }, 97.5);
    }

    /* Xəttin son nöqtəsində ulduz; ucu nöqtəsi yox olur */
    tl.to(refs.starG, { scale: 1, opacity: 1, duration: 3, ease: "back.out(2.2)" }, 96.5);
    tl.to(refs.tipDot, { opacity: 0, duration: 2 }, 96);

    return tl;
  }

  /* Həssaslıq və ekran ölçüsü üzrə quruluş (GSAP matchMedia — avtomatik təmizləmə) */
  var mm = gsap.matchMedia();

  mm.add({
    reduce: "(prefers-reduced-motion: reduce)",
    desktop: "(min-width: 761px) and (prefers-reduced-motion: no-preference)",
    mobile: "(max-width: 760px) and (prefers-reduced-motion: no-preference)"
  }, function (context) {
    var c = context.conditions;

    if (c.reduce) {
      var Lr = LAYOUTS[window.matchMedia("(max-width: 760px)").matches ? "mobile" : "desktop"];
      applyLayout(Lr);
      setFinalState(Lr);
      /* Yarış halına qarşı: sonradan yenidən tətbiq et */
      requestAnimationFrame(function () { setFinalState(Lr); });
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { setFinalState(Lr); });
      }
      return;
    }

    buildTimeline(c.desktop ? "desktop" : "mobile");
  });

  /* Şrift yükləndikdən sonra ScrollTrigger mövqelərini yenilə (skill tövsiyəsi) */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      ScrollTrigger.refresh();
    });
  }
})();

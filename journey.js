/* Mübariz Liseyi — "Həyat yolu" scroll animasiyası
   GSAP ScrollTrigger ilə idarə olunan 2D xətt (line-art) hekayəsi:
   Körpəlik → Bağça → Məktəb → Gənclik → Məzunluq.
   Hər fiqur real vektor konturlarla (SVG path) qurulur — hazır şəkil yoxdur.
   Limblər çıxıntılı (tapered ribbon) konturlar, əllər yumru, ayaqlarda
   ayaqqabı konturu ilə çəkilir; bütün mərhələlər eyni şəxsi təmsil edir. */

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
      labelY: 480,
      labelSize: 17,
      single: false,
      capFlyX: 195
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
      capFlyX: 210
    }
  };

  var CAP_Y = -184;   // məzunluq papağının qrup kökü (fiqur lokal koordinatı)
  var CAP_LAND = 184; // xəttə eniş
  var CAP_PEAK = -160;

  /* ---------- Riyazi köməkçilər ---------- */

  function sub(a, b) { return [a[0] - b[0], a[1] - b[1]]; }
  function addp(a, b) { return [a[0] + b[0], a[1] + b[1]]; }
  function mul(a, s) { return [a[0] * s, a[1] * s]; }
  function vlen(a) { return Math.sqrt(a[0] * a[0] + a[1] * a[1]); }
  function norm(a) { var l = vlen(a) || 1; return [a[0] / l, a[1] / l]; }

  function mk(name, attrs) {
    var e = document.createElementNS(SVG_NS, name);
    if (attrs) {
      for (var k in attrs) e.setAttribute(k, attrs[k]);
    }
    return e;
  }

  function n(v) { return (Math.round(v * 100) / 100).toString(); }
  function P(p) { return n(p[0]) + " " + n(p[1]); }

  /* ---------- Ümumi hissələr ---------- */

  // Profil (sağa baxan) baş: kəllə + burun + çənə
  function headPath(cx, cy, r) {
    return "M " + n(cx - r) + " " + n(cy) +
      " C " + n(cx - r) + " " + n(cy - r * 0.66) + " " + n(cx - r * 0.62) + " " + n(cy - r) + " " + n(cx) + " " + n(cy - r) +
      " C " + n(cx + r * 0.44) + " " + n(cy - r) + " " + n(cx + r * 0.76) + " " + n(cy - r * 0.74) + " " + n(cx + r * 0.86) + " " + n(cy - r * 0.42) +
      " L " + n(cx + r * 1.14) + " " + n(cy - r * 0.12) +
      " L " + n(cx + r * 0.86) + " " + n(cy + r * 0.06) +
      " C " + n(cx + r * 0.84) + " " + n(cy + r * 0.4) + " " + n(cx + r * 0.64) + " " + n(cy + r * 0.64) + " " + n(cx + r * 0.42) + " " + n(cy + r * 0.72) +
      " C " + n(cx + r * 0.08) + " " + n(cy + r * 0.86) + " " + n(cx - r * 0.46) + " " + n(cy + r * 0.8) + " " + n(cx - r * 0.74) + " " + n(cy + r * 0.52) +
      " C " + n(cx - r * 0.95) + " " + n(cy + r * 0.28) + " " + n(cx - r) + " " + n(cy + r * 0.14) + " " + n(cx - r) + " " + n(cy) + " Z";
  }

  // Saç lentı: alın xəttindən kəllə üzəri ilə dipdibinə qədər
  function hairPath(cx, cy, r) {
    return "M " + n(cx + r * 0.52) + " " + n(cy - r * 0.86) +
      " C " + n(cx + r * 0.34) + " " + n(cy - r * 1.24) + " " + n(cx - r * 0.2) + " " + n(cy - r * 1.38) + " " + n(cx - r * 0.62) + " " + n(cy - r * 1.18) +
      " C " + n(cx - r * 0.94) + " " + n(cy - r * 1.02) + " " + n(cx - r * 1.1) + " " + n(cy - r * 0.5) + " " + n(cx - r * 1.06) + " " + n(cy + r * 0.1) +
      " L " + n(cx - r * 0.9) + " " + n(cy + r * 0.06) +
      " C " + n(cx - r * 0.94) + " " + n(cy - r * 0.42) + " " + n(cx - r * 0.78) + " " + n(cy - r * 0.86) + " " + n(cx - r * 0.42) + " " + n(cy - r * 0.98) +
      " C " + n(cx - r * 0.1) + " " + n(cy - r * 1.08) + " " + n(cx + r * 0.28) + " " + n(cy - r * 0.98) + " " + n(cx + r * 0.52) + " " + n(cy - r * 0.86) + " Z";
  }

  // Körpə nazik saç bukləsi
  function babyHair(cx, cy, r) {
    return "M " + n(cx - r * 0.34) + " " + n(cy - r * 1.0) +
      " C " + n(cx - r * 0.18) + " " + n(cy - r * 1.34) + " " + n(cx + r * 0.2) + " " + n(cy - r * 1.4) + " " + n(cx + r * 0.42) + " " + n(cy - r * 1.12) +
      " C " + n(cx + r * 0.28) + " " + n(cy - r * 1.1) + " " + n(cx - r * 0.06) + " " + n(cy - r * 1.12) + " " + n(cx - r * 0.34) + " " + n(cy - r * 1.0) + " Z";
  }

  // Üz detalları: göz + gülüş
  function faceParts(cx, cy, r) {
    var ex = cx + r * 0.36, ey = cy - r * 0.16;
    var er = Math.max(1, r * 0.09);
    var eye = "M " + n(ex - er) + " " + n(ey) +
      " a " + n(er) + " " + n(er) + " 0 1 0 " + n(er * 2) + " 0" +
      " a " + n(er) + " " + n(er) + " 0 1 0 " + n(-er * 2) + " 0";
    var smile = "M " + n(cx + r * 0.5) + " " + n(cy + r * 0.3) +
      " Q " + n(cx + r * 0.68) + " " + n(cy + r * 0.46) + " " + n(cx + r * 0.84) + " " + n(cy + r * 0.32);
    return [eye, smile];
  }

  // Çiyin + boğazı olan qapalı gövdə konturu
  function torsoPath(wS, sY, wH, hY) {
    var mid = (sY + hY) / 2;
    return "M " + n(-wS) + " " + n(sY) +
      " L " + n(-wS * 0.42) + " " + n(sY + 1) +
      " Q 0 " + n(sY + 7.5) + " " + n(wS * 0.42) + " " + n(sY + 1) +
      " L " + n(wS) + " " + n(sY) +
      " C " + n(wS + 1.2) + " " + n(mid) + " " + n(wH + 1.4) + " " + n(hY - (hY - sY) * 0.2) + " " + n(wH) + " " + n(hY) +
      " L " + n(-wH) + " " + n(hY) +
      " C " + n(-wH - 1.4) + " " + n(hY - (hY - sY) * 0.2) + " " + n(-wS - 1.2) + " " + n(mid) + " " + n(-wS) + " " + n(sY) + " Z";
  }

  // Üzük (yaxa) detallı V yaxası
  function collarV(wS, sY) {
    return "M " + n(-wS * 0.46) + " " + n(sY + 2) +
      " L 0 " + n(sY + 11) +
      " L " + n(wS * 0.46) + " " + n(sY + 2);
  }

  /* ---------- Çıxıntılı limblar (konturlu əl/ayaq) ---------- */

  function ribbon(center, widths, capR) {
    var cnt = center.length, i;
    var dirs = [];
    for (i = 0; i < cnt - 1; i++) dirs.push(norm(sub(center[i + 1], center[i])));
    var normals = [];
    for (i = 0; i < cnt; i++) {
      var d = i === 0 ? dirs[0] : (i === cnt - 1 ? dirs[cnt - 2] : norm(addp(dirs[i - 1], dirs[i])));
      normals.push([d[1], -d[0]]);
    }
    var A = [], B = [];
    for (i = 0; i < cnt; i++) {
      A.push(addp(center[i], mul(normals[i], widths[i])));
      B.push(addp(center[i], mul(normals[i], -widths[i])));
    }
    var fwd = dirs[cnt - 2];
    var dstr = "M " + P(A[0]);
    for (i = 1; i < cnt; i++) dstr += " L " + P(A[i]);
    var k = capR * 1.3;
    dstr += " C " + P(addp(A[cnt - 1], mul(fwd, k))) + " " + P(addp(B[cnt - 1], mul(fwd, k))) + " " + P(B[cnt - 1]);
    for (i = cnt - 2; i >= 0; i--) dstr += " L " + P(B[i]);
    dstr += " Z";
    return dstr;
  }

  // Ayaqqabı konturu — təkər xəttin (y=0) üzərində dayanır
  function shoe(ax, ay) {
    return "M " + n(ax - 5) + " 0" +
      " L " + n(ax + 6) + " 0" +
      " Q " + n(ax + 10.5) + " 0 " + n(ax + 10.5) + " -3" +
      " Q " + n(ax + 10.5) + " -5.6 " + n(ax + 4.5) + " -5.6" +
      " L " + n(ax + 1) + " " + n(ay) +
      " L " + n(ax - 4) + " " + n(ay) +
      " Q " + n(ax - 6.6) + " -3 " + n(ax - 5) + " 0 Z";
  }

  function roundRect(x, y, w, h, r) {
    return "M " + n(x + r) + " " + n(y) +
      " L " + n(x + w - r) + " " + n(y) + " Q " + n(x + w) + " " + n(y) + " " + n(x + w) + " " + n(y + r) +
      " L " + n(x + w) + " " + n(y + h - r) + " Q " + n(x + w) + " " + n(y + h) + " " + n(x + w - r) + " " + n(y + h) +
      " L " + n(x + r) + " " + n(y + h) + " Q " + n(x) + " " + n(y + h) + " " + n(x) + " " + n(y + h - r) +
      " L " + n(x) + " " + n(y + r) + " Q " + n(x) + " " + n(y) + " " + n(x + r) + " " + n(y) + " Z";
  }

  /* ---------- Beş həyat mərhələsi ---------- */

  // 1) KÖRPƏLİK — dördayavuşan körpə (böyük baş, yumru bədən)
  function buildBaby() {
    var hx = 26, hy = -40, hr = 12.5;
    var face = faceParts(hx, hy, hr);
    return {
      paths: [
        headPath(hx, hy, hr),
        babyHair(hx, hy, hr),
        face[0], face[1],
        // yumru bədən: boyundan bud qədər
        "M 14 -37 C 4 -45 -12 -43 -20.5 -30 C -24.5 -24 -22.5 -15.5 -13.5 -13.5 C -3 -11.5 8 -18 16 -28.5 Z",
        // ön qol (yerə dayaq)
        ribbon([[13, -31], [20.5, -17.5], [19.5, -4]], [5, 4, 4], 4.4),
        // arxa qol
        ribbon([[5, -30.5], [11.5, -16.5], [9.5, -4]], [4.6, 3.8, 3.8], 4.1),
        // arxa ayaq (diz üstə)
        ribbon([[-15.5, -23], [-26.5, -11], [-23.5, -4]], [5.5, 4.5, 3.9], 3.9),
        // ön ayaq
        ribbon([[-11.5, -19], [-6.5, -9], [-2.5, -3.8]], [5, 4.2, 3.7], 3.7)
      ]
    };
  }

  // 2) BAĞÇA — kiçik uşaq: şalvar/köynək, balaca çanta, şar oyuncağı
  function buildKinder() {
    var hx = 0, hy = -90, hr = 13.5;
    var face = faceParts(hx, hy, hr);
    return {
      paths: [
        headPath(hx, hy, hr),
        hairPath(hx, hy, hr),
        face[0], face[1],
        // boyun
        "M -3.8 -80 L -3.8 -75",
        "M 3.8 -80 L 3.8 -75",
        // arxada balaca məktəb çantası
        roundRect(-20, -70, 8.5, 16, 3),
        "M -19.5 -63 L -11.8 -63",
        "M -12.5 -71.5 Q -6 -76.5 1 -72",
        // arxa qol
        ribbon([[-10.5, -73], [-15.5, -60], [-14, -47]], [4.6, 3.9, 3.8], 4.2),
        // ayaqlar (qısa şalvar)
        ribbon([[-4.8, -48], [-6, -27], [-6.5, -7]], [5.6, 4.9, 4.2], 4.2),
        ribbon([[4.8, -48], [6.5, -27], [7.5, -7]], [5.6, 4.9, 4.2], 4.2),
        // qısa şalvar hissələri
        "M -11.5 -31 L -1.5 -31",
        "M 1.8 -31 L 12.2 -31",
        shoe(-6.5, -7),
        shoe(7.5, -7),
        // köynək: gövdə + yaxa
        torsoPath(11.5, -75, 9, -48),
        collarV(11.5, -75),
        "M -9.8 -50.5 L 9.8 -50.5",
        // ön qol qaldırılıb — şar bağlanıb
        ribbon([[10.5, -73], [17.5, -66], [21.5, -54]], [4.6, 3.9, 3.8], 4.3),
        // şar + sapı
        "M 34.5 -95 A 8 9.5 0 1 0 18.5 -95 A 8 9.5 0 1 0 34.5 -95 Z",
        "M 26.5 -85.5 L 24.5 -82.5 L 28.5 -82.5 Z",
        "M 26.5 -82.5 Q 24.5 -68 21.5 -54"
      ]
    };
  }

  // 3) MƏKTƏB — ibtidai məktəbli: böyük çanta, dəftər, uzun şalvar
  function buildSchool() {
    var hx = 0, hy = -132, hr = 12;
    var face = faceParts(hx, hy, hr);
    return {
      paths: [
        headPath(hx, hy, hr),
        hairPath(hx, hy, hr),
        face[0], face[1],
        "M -3.8 -133 L -3.8 -126",
        "M 3.8 -133 L 3.8 -126",
        // böyük məktəb çantası
        roundRect(-23.5, -118, 11, 23, 4),
        "M -23 -109 L -13 -109",
        "M -19.5 -118 Q -18 -122 -16.5 -118",
        "M -13.5 -120 Q -7 -125 1.5 -120",
        // arxa qol
        ribbon([[-11.5, -124], [-16.5, -108], [-15, -92]], [5, 4.2, 4], 4.5),
        // ayaqlar (uzun şalvar)
        ribbon([[-5, -92], [-6.2, -50], [-7, -7]], [6, 5.1, 4.4], 4.4),
        ribbon([[5, -92], [6.8, -50], [8, -7]], [6, 5.1, 4.4], 4.4),
        // şalvar paçı
        "M -12.8 -15 L -1.2 -15",
        "M 2 -15 L 13.8 -15",
        shoe(-7, -7),
        shoe(8, -7),
        // köynək: gövdə + yaxa
        torsoPath(12.5, -126, 9.5, -92),
        collarV(12.5, -126),
        // dəftər (qurşağın altında, ön əldə)
        roundRect(2, -108, 13.5, 18, 2),
        "M 4.5 -108 L 4.5 -90",
        "M 8 -104 L 13 -104",
        "M 8 -100 L 13 -100",
        // ön qol dəftəri kənarından tutur (dəftər oxunur qalır)
        ribbon([[11.5, -124], [19.5, -110], [16.5, -95]], [5, 4.2, 4], 4.4)
      ]
    };
  }

  // 4) GƏNCLİK — yetkin nisbətlər, əldə kitablar
  function buildTeen() {
    var hx = 0, hy = -158, hr = 11.5;
    var face = faceParts(hx, hy, hr);
    return {
      paths: [
        headPath(hx, hy, hr),
        hairPath(hx, hy, hr),
        face[0], face[1],
        "M -3.6 -159 L -3.6 -152",
        "M 3.6 -159 L 3.6 -152",
        // arxa qol (dinc)
        ribbon([[-12, -150], [-17, -133], [-15.5, -116]], [5, 4.4, 4.2], 4.6),
        // ayaqlar (uzun şalvar)
        ribbon([[-5.5, -116], [-6.5, -62], [-7.5, -7]], [6.2, 5.2, 4.5], 4.5),
        ribbon([[5.5, -116], [7, -62], [8.5, -7]], [6.2, 5.2, 4.5], 4.5),
        "M -13.3 -15 L -1.7 -15",
        "M 2.7 -15 L 14.3 -15",
        shoe(-7.5, -7),
        shoe(8.5, -7),
        // köynək
        torsoPath(13, -152, 10.5, -116),
        collarV(13, -152),
        "M -10.8 -118.5 L 10.8 -118.5",
        // kitab (dik, gövdənin önündə)
        roundRect(13, -146, 13, 28, 2),
        "M 15.5 -146 L 15.5 -118",
        "M 19 -142 L 24 -142",
        "M 19 -137 L 24 -137",
        // ön qol kitabı tutur
        ribbon([[12, -150], [21, -140], [16, -127]], [5, 4.4, 4.2], 4.6)
      ]
    };
  }

  // 5) MƏZUNLUQ — gəlinlik paltarı + məzunluq papağı; finalda qol qaldırıb papaq atır
  function buildGrad() {
    var hx = 0, hy = -176, hr = 11;
    var face = faceParts(hx, hy, hr);
    var cap = [
      "M -16 -14 L 0 -21 L 16 -14 L 0 -7 Z",            // lövhə (romb)
      "M -7 -7 Q -7 0 0 0 Q 7 0 7 -7",                   // başa oturan hissə
      "M 0 -15.6 a 1.6 1.6 0 1 0 3.2 0 a 1.6 1.6 0 1 0 -3.2 0", // mərkız düymə
      "M 16 -14 Q 20 -6 19 0"                            // kəndir
    ];
    return {
      paths: [
        headPath(hx, hy, hr),
        hairPath(hx, hy, hr),
        face[0], face[1],
        "M -3.4 -177 L -3.4 -170",
        "M 3.4 -177 L 3.4 -170",
        // gəlinlik paltarı
        "M -13.5 -170 L -5 -169 Q 0 -161 5 -169 L 13.5 -170" +
          " C 16 -140 25 -80 27 -40 L -27 -40 C -25 -80 -16 -140 -13.5 -170 Z",
        "M 0 -161 L 0 -40",
        // paltar ətəyi (yüngül əyri)
        "M -27 -40 Q 0 -34 27 -40",
        // ayaqlar paltarın altından
        ribbon([[-7.5, -40], [-7.5, -24], [-7.5, -7]], [5.4, 4.8, 4.3], 4.3),
        ribbon([[7.5, -40], [7.5, -24], [7.5, -7]], [5.4, 4.8, 4.3], 4.3),
        shoe(-7.5, -7),
        shoe(7.5, -7),
        // arxa qol (ətək qolu kimi)
        ribbon([[-13, -168], [-20, -148], [-18, -128]], [7, 5.4, 4.2], 4.6),
        // papaq çəkiləcək yer (qrup ayrıca)
        // qapalı ön qol — finalda yox olacaq
      ],
      hang: ribbon([[13, -168], [20, -150], [18, -130]], [7, 5.4, 4.2], 4.6),
      raise: ribbon([[14, -166], [27, -173], [33, -196]], [7, 5.4, 4.2], 4.8),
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
    refs.tipDot = mk("circle", { "class": "dot", r: 5.5 });
    tipWrap.appendChild(refs.tipDot);
    svg.appendChild(tipWrap);

    for (var i = 0; i < 4; i++) {
      var w = mk("g", {});
      var dot = mk("circle", { "class": "dot ms-dot", r: 4.5 });
      w.appendChild(dot);
      svg.appendChild(w);
      refs.msDots.push({ wrap: w, dot: dot });
    }

    BUILDERS.forEach(function (builder) {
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
        var ball = mk("circle", { "class": "ln", cx: 19, cy: 2.5, r: 2, pathLength: 100 });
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
      d: "M 0 -14 C 1.6 -5 5 -1.6 14 0 C 5 1.6 1.6 5 0 14 C -1.6 5 -5 1.6 -14 0 C -5 -1.6 -1.6 -5 0 -14 Z"
    }));
    starWrap.appendChild(refs.starG);
    svg.appendChild(starWrap);
  }

  /* ---------- Tərtibat (viewBox, mövqelər) ---------- */

  // Mərhələ mövqeyi (masaüstündə fiqur, mobildə zaman mövqeyi)
  function stageAnchor(L, i) {
    if (!L.single) return L.figXs[i];
    return L.lineStart + (L.lineEnd - L.lineStart) * (STAGE_STARTS[i] / 100);
  }

  // Mərhələlər ARASINDAKI mərhələ nöqtələri — ayaqlara toxunmur, təmiz görünüş
  function milestoneX(L, i) {
    return (stageAnchor(L, i) + stageAnchor(L, i + 1)) / 2;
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
      // nöqtə xəttin ondan keçdiyi an partlayır
      m.t = (milestoneX(L, i) - L.lineStart) / (L.lineEnd - L.lineStart) * 100;
    });
  }

  /* ---------- Statik son vəziyyət (reduced-motion / fallback) ---------- */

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

    /* Qızıl həyat xətti bütün hekayə boyunca uzanır — fasiləsiz, görünən */
    var lineLen = L.lineEnd - L.lineStart;
    tl.to(refs.line, { strokeDashoffset: 0, opacity: 1, duration: 100 }, 0);
    tl.to(refs.tipDot, { x: lineLen, duration: 100 }, 0);

    /* Beş mərhələ */
    refs.figPaths.forEach(function (paths, i) {
      var s = STAGE_STARTS[i];
      var isGrad = i === 4;

      tl.to(paths, {
        strokeDashoffset: 0,
        opacity: 1,
        duration: isGrad ? 7 : 8,
        stagger: isGrad ? 0.32 : 0.45
      }, s);

      tl.to(refs.labels[i], { autoAlpha: 1, y: 0, duration: 5 }, s + 6);

      /* Mobildə yalnız bir fiqur görünür — əvvəlkini yumşaq keçidə yığırıq */
      if (L.single && i > 0) {
        tl.to(refs.figs[i - 1], { autoAlpha: 0, duration: 5 }, s + 1);
        tl.to(refs.labels[i - 1], { autoAlpha: 0, y: -10, duration: 4 }, s);
      }
    });

    /* Mərhələ nöqtələri — xətt onlardan keçəndə partlayır */
    refs.msDots.forEach(function (m) {
      tl.to(m.dot, {
        scale: 1,
        opacity: 1,
        duration: 3,
        ease: "back.out(2)"
      }, m.t);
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

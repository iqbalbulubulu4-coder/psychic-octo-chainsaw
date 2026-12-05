/* Mübariz Liseyi — "Kitabın içindən açılan təhsil dünyası"
   Premium 2D editorial animasiya (24s, 5 səhnə):
   Bağlı kitab → açılış → səhifədə elm → sinif otağı → məktəb binası → diplom → final.
   GSAP core timeline (ScrollTrigger yoxdur) — viewport-a daxil olanda autoplay,
   final kadrda dayanır, replay düyməsi. QA üçün ?t=<saniyə> seek + renderAt(t) kontraktı. */

(function () {
  "use strict";

  var svg = document.getElementById("bookSvg");
  if (!svg) return;

  var SVG_NS = "http://www.w3.org/2000/svg";
  var TOTAL = 24;

  /* ---------- köməkçilər ---------- */

  function mk(name, attrs, cls) {
    var e = document.createElementNS(SVG_NS, name);
    if (cls) e.setAttribute("class", cls);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function n(v) { return (Math.round(v * 100) / 100).toString(); }
  function q(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }

  // Çəkilən xətt elementi (pathLength=100 — vahid dash matematiği)
  // Həmişə "ln" sinifi → CSS fill:none işləyir (əks halda SVG default qara fill!)
  function draw(parent, d, cls, attrs) {
    var a = attrs || {};
    a.d = d;
    a.pathLength = 100;
    var p = mk("path", a, "draw ln " + (cls || ""));
    parent.appendChild(p);
    return p;
  }
  // Ani görünən element (fill/mətn)
  function pop(parent, name, attrs, cls) {
    var e = mk(name, attrs, "pop " + (cls || ""));
    parent.appendChild(e);
    return e;
  }
  // Qrup-uşağı: sinifsiz — opacity-ni qrup idarə edir (.pop CSS0 qrup-uşağı gizləyirdi)
  function raw(parent, name, attrs) {
    var e = mk(name, attrs);
    parent.appendChild(e);
    return e;
  }
  function g(parent, attrs, cls) {
    var e = mk("g", attrs, cls || "");
    parent.appendChild(e);
    return e;
  }

  /* ================================================================
     SƏHNƏ A — bağlı kitab → açılış (viewBox 960×540)
     ================================================================ */
  function buildA(root) {
    var sc = g(root, { "class": "scene scene-a" });
    var R = { sc: sc };

    // kölgə
    R.shadow = pop(sc, "ellipse", { cx: 480, cy: 452, rx: 215, ry: 22, fill: "#14213d", opacity: 0.1 });
    R.shadow.setAttribute("class", ""); // başlanğıcda görünür (intro ilə birlikdə)

    // səhifə bloku (bağlı kitabın kənarı)
    var block = g(sc, {});
    pop(block, "rect", { x: 332, y: 104, width: 300, height: 330, rx: 7, fill: "#ffffff", stroke: "#14213d", "stroke-width": 2.5 });
    pop(block, "line", { x1: 620, y1: 120, x2: 620, y2: 420, stroke: "#e7dfcd", "stroke-width": 2 });
    pop(block, "line", { x1: 626, y1: 128, x2: 626, y2: 412, stroke: "#e7dfcd", "stroke-width": 1.5, opacity: 0.7 });

    // qapaq (spine oxunda fırlanır: 326,263)
    var cover = g(sc, { id: "aCover" });
    R.cover = cover;
    pop(cover, "rect", { x: 326, y: 98, width: 300, height: 330, rx: 7, fill: "#14213d" });
    pop(cover, "rect", { x: 326, y: 98, width: 30, height: 330, rx: 7, fill: "#0e1729" });
    pop(cover, "line", { x1: 356, y1: 104, x2: 356, y2: 424, stroke: "#b98a2f", "stroke-width": 1.6, opacity: 0.85 });
    pop(cover, "rect", { x: 378, y: 132, width: 224, height: 262, fill: "none", stroke: "#b98a2f", "stroke-width": 2.2 });
    pop(cover, "rect", { x: 386, y: 140, width: 208, height: 246, fill: "none", stroke: "#b98a2f", "stroke-width": 1, opacity: 0.55 });
    // emblem
    var em = g(cover, { id: "aEmblem" });
    R.emblem = em;
    pop(em, "circle", { cx: 490, cy: 242, r: 40, fill: "none", stroke: "#b98a2f", "stroke-width": 2.2 });
    pop(em, "path", { d: "M466 246 Q478 236 490 244 Q502 236 514 246 L514 262 Q502 252 490 260 Q478 252 466 262 Z", fill: "none", stroke: "#b98a2f", "stroke-width": 2, "stroke-linejoin": "round" });
    pop(em, "line", { x1: 490, y1: 214, x2: 490, y2: 206, stroke: "#b98a2f", "stroke-width": 2 });
    pop(em, "line", { x1: 470, y1: 220, x2: 465, y2: 213, stroke: "#b98a2f", "stroke-width": 2 });
    pop(em, "line", { x1: 510, y1: 220, x2: 515, y2: 213, stroke: "#b98a2f", "stroke-width": 2 });
    pop(em, "line", { x1: 490, y1: 330, x2: 490, y2: 356, stroke: "#b98a2f", "stroke-width": 1.4, opacity: 0.8 });
    pop(em, "circle", { cx: 490, cy: 366, r: 3, fill: "#b98a2f" });
    // qızıl işıq keçidi (glint)
    R.glint = pop(cover, "path", { d: "M400 120 L444 120 L420 406 L382 406 Z", fill: "#ffffff", opacity: 0 });
    // bordo fitil
    pop(cover, "path", { d: "M576 428 L576 476 L588 464 L600 476 L600 428 Z", fill: "#6e2433" });

    // pərvaz səhifələri (spine-dən açılır)
    R.fan1 = pop(sc, "path", { d: "M326 170 L640 132 L640 396 L326 356 Z", fill: "#f4efe5", stroke: "#14213d", "stroke-width": 1.6, opacity: 0 });
    R.fan2 = pop(sc, "path", { d: "M326 178 L634 148 L634 388 L326 350 Z", fill: "#ffffff", stroke: "#14213d", "stroke-width": 1.6, opacity: 0 });
    R.fan3 = pop(sc, "path", { d: "M326 186 L628 164 L628 380 L326 344 Z", fill: "#f4efe5", stroke: "#14213d", "stroke-width": 1.6, opacity: 0 });

    // açıq yayılma (son vəziyyət)
    var spread = g(sc, { id: "aSpread", opacity: 0 });
    R.spread = spread;
    pop(spread, "path", { d: "M244 178 Q244 166 258 166 L474 176 L474 438 L258 428 Q244 426 244 414 Z", fill: "#ffffff", stroke: "#14213d", "stroke-width": 2.5, "stroke-linejoin": "round" });
    pop(spread, "path", { d: "M716 178 Q716 166 702 166 L486 176 L486 438 L702 428 Q716 426 716 414 Z", fill: "#ffffff", stroke: "#14213d", "stroke-width": 2.5, "stroke-linejoin": "round" });
    R.gutter = draw(spread, "M480 176 L480 438", "ln");
    pop(spread, "line", { x1: 286, y1: 250, x2: 440, y2: 244, stroke: "#e7dfcd", "stroke-width": 2 });
    pop(spread, "line", { x1: 286, y1: 288, x2: 440, y2: 282, stroke: "#e7dfcd", "stroke-width": 2 });
    pop(spread, "line", { x1: 520, y1: 246, x2: 674, y2: 252, stroke: "#e7dfcd", "stroke-width": 2 });
    pop(spread, "line", { x1: 520, y1: 284, x2: 674, y2: 290, stroke: "#e7dfcd", "stroke-width": 2 });
    // qızıl işıq büxtəsi
    R.light = pop(sc, "path", { d: "M480 430 L360 190 L600 190 Z", fill: "#f3e8cf", opacity: 0 });
    R.light2 = pop(sc, "path", { d: "M480 430 L414 170 L546 170 Z", fill: "#f3e8cf", opacity: 0 });

    return R;
  }

  /* ================================================================
     SƏHNƏ B — səhifə canlanır (qələm + elm elementləri)
     ================================================================ */
  function buildB(root) {
    var sc = g(root, { "class": "scene scene-b" });
    var R = { sc: sc, draws: [], pops: [] };
    function D(d, cls) { var p = draw(sc, d, cls || "ln"); R.draws.push(p); return p; }
    function P(name, attrs, cls) { var e = pop(sc, name, attrs, cls); R.pops.push(e); return e; }

    // açıq səhifə
    D("M96 96 Q96 84 112 84 L468 96 Q480 100 480 112 L480 440 Q480 452 468 456 L112 444 Q96 440 96 428 Z");
    D("M864 96 Q864 84 848 84 L492 96 Q480 100 480 112 L480 440 Q480 452 492 456 L848 444 Q864 440 864 428 Z");
    D("M480 106 L480 446");
    P("line", { x1: 130, y1: 150, x2: 430, y2: 158, stroke: "#e7dfcd", "stroke-width": 2 });
    P("line", { x1: 530, y1: 158, x2: 830, y2: 150, stroke: "#e7dfcd", "stroke-width": 2 });

    // sol səhifə: həndəsə
    R.circle = D("M268 154 A86 86 0 1 1 267.9 154", "ln-gold");
    D("M268 168 L334 292 L202 292 Z");
    D("M268 240 L334 292", null); // dashed sonra
    R.draws[R.draws.length - 1].setAttribute("stroke-dasharray", "5 5");
    R.draws[R.draws.length - 1].removeAttribute("pathLength");
    R.draws[R.draws.length - 1].setAttribute("class", "ln pop"); // dash-drawn deyil — sadəcə pop
    D("M196 342 Q268 374 340 342");
    D("M196 342 L196 328");
    D("M340 342 L340 328");
    P("text", { x: 258, y: 364, "font-family": "Georgia, serif", "font-style": "italic", "font-size": 26, fill: "#14213d" }).textContent = "θ";

    // sağ səhifə: qızıl yay + qələm
    R.arc = D("M540 356 Q640 268 790 236", "ln-gold");
    var pen = g(sc, { id: "bPencil" });
    R.pencil = pen;
    var pg = g(pen, { transform: "rotate(38 800 210)" });
    raw(pg, "rect", { x: 778, y: 128, width: 26, height: 150, rx: 4, fill: "#14213d" });
    raw(pg, "rect", { x: 778, y: 128, width: 26, height: 16, fill: "#b98a2f" });
    raw(pg, "path", { d: "M778 278 L791 312 L804 278 Z", fill: "#f4efe5", stroke: "#14213d", "stroke-width": 2 });
    raw(pg, "path", { d: "M786 296 L791 312 L796 296 Z", fill: "#14213d" });
    R.pencil.setAttribute("class", "pop");

    // üzən elm elementləri
    var pi = P("text", { x: 556, y: 172, "font-family": "Georgia, serif", "font-style": "italic", "font-size": 46, fill: "#14213d" }); pi.textContent = "π";
    var f = P("text", { x: 636, y: 150, "font-family": "Georgia, serif", "font-size": 22, fill: "#3d4a63" }); f.textContent = "a²+b²=c²";
    var atom = g(sc, { transform: "translate(714 322)", stroke: "#14213d", "stroke-width": 2, fill: "none", "class": "pop" });
    raw(atom, "ellipse", { rx: 34, ry: 13 });
    raw(atom, "ellipse", { rx: 34, ry: 13, transform: "rotate(60)" });
    raw(atom, "ellipse", { rx: 34, ry: 13, transform: "rotate(120)" });
    raw(atom, "circle", { r: 5, fill: "#b98a2f", stroke: "none" });
    R.pops.push(atom);
    var gl = g(sc, { transform: "translate(600 336)", stroke: "#14213d", "stroke-width": 2, fill: "none", "class": "pop" });
    raw(gl, "circle", { r: 24 });
    raw(gl, "ellipse", { rx: 10, ry: 24 });
    raw(gl, "line", { x1: -24, y1: 0, x2: 24, y2: 0 });
    raw(gl, "path", { d: "M-20 -12 Q0 -20 20 -12", stroke: "#b98a2f" });
    R.pops.push(gl);
    var bk = g(sc, { transform: "translate(352 150)", stroke: "#14213d", "stroke-width": 2, "class": "pop" });
    raw(bk, "rect", { x: -26, y: -4, width: 52, height: 10, rx: 2, fill: "#f3e8cf" });
    raw(bk, "rect", { x: -22, y: 6, width: 44, height: 10, rx: 2, fill: "#ffffff" });
    raw(bk, "rect", { x: -18, y: 16, width: 36, height: 10, rx: 2, fill: "#6e2433" });
    R.pops.push(bk);
    P("path", { d: "M452 424 L452 468 L464 456 L476 468 L476 424 Z", fill: "#6e2433", opacity: 0.9 });

    return R;
  }

  /* ================================================================
     SƏHNƏ C — sinif otağı
     ================================================================ */
  function buildC(root) {
    var sc = g(root, { "class": "scene scene-c" });
    var R = { sc: sc, draws: [], pops: [], desks: [] };
    function D(d, cls) { var p = draw(sc, d, cls || "ln"); R.draws.push(p); return p; }
    function P(name, attrs, cls) { var e = pop(sc, name, attrs, cls); R.pops.push(e); return e; }

    D("M0 452 L960 452");

    // pəncərə (böyüyərək keçid verir)
    var win = g(sc, { id: "cWin" });
    R.win = win;
    pop(win, "rect", { x: 56, y: 112, width: 150, height: 204, fill: "#fdf9ef", stroke: "#14213d", "stroke-width": 2.5 });
    var wCross = g(win, {});
    pop(wCross, "line", { x1: 131, y1: 112, x2: 131, y2: 316, stroke: "#14213d", "stroke-width": 2 });
    pop(wCross, "line", { x1: 56, y1: 214, x2: 206, y2: 214, stroke: "#14213d", "stroke-width": 2 });
    pop(win, "path", { d: "M56 100 L206 100 L206 114 L56 114 Z", fill: "#6e2433" }); // bordo pərdə
    R.shaft = pop(sc, "path", { d: "M206 316 L340 452 L206 452 Z", fill: "#f3e8cf", opacity: 0 });
    R.win.setAttribute("class", "");

    // lövhə
    var board = g(sc, { id: "cBoard" });
    R.board = board;
    R.boardFill = pop(board, "rect", { x: 300, y: 88, width: 428, height: 248, rx: 6, fill: "#14213d", opacity: 0 });
    R.boardFrame = draw(board, "M300 94 Q300 88 306 88 L722 88 Q728 88 728 94 L728 330 Q728 336 722 336 L306 336 Q300 336 300 330 Z", "ln-gold");
    R.draws.push(R.boardFrame);
    R.tray = pop(board, "rect", { x: 300, y: 336, width: 428, height: 14, rx: 4, fill: "#9c7324", opacity: 0 });
    pop(board, "rect", { x: 330, y: 330, width: 34, height: 8, rx: 3, fill: "#faf7f2", opacity: 0 }).setAttribute("class", "pop chalk");
    pop(board, "rect", { x: 372, y: 330, width: 22, height: 8, rx: 3, fill: "#f3e8cf", opacity: 0 }).setAttribute("class", "pop chalk");

    // təbaşir
    var t1 = pop(board, "text", { x: 344, y: 176, "font-family": "Georgia, serif", "font-style": "italic", "font-size": 34, fill: "#faf7f2", opacity: 0 }); t1.textContent = "a² + b² = c²";
    var chalkTri = draw(board, "M360 300 L360 210 L470 300 Z", "ln-chalk");
    R.draws.push(chalkTri);
    draw(board, "M360 284 L376 284 L376 300", "ln-chalk");
    R.draws.push(R.draws[R.draws.length - 1]);
    var la = pop(board, "text", { x: 336, y: 262, "font-family": "Georgia, serif", "font-style": "italic", "font-size": 20, fill: "#faf7f2", opacity: 0 }); la.textContent = "a";
    var lb = pop(board, "text", { x: 404, y: 318, "font-family": "Georgia, serif", "font-style": "italic", "font-size": 20, fill: "#faf7f2", opacity: 0 }); lb.textContent = "b";
    var lc = pop(board, "text", { x: 474, y: 272, "font-family": "Georgia, serif", "font-style": "italic", "font-size": 20, fill: "#faf7f2", opacity: 0 }); lc.textContent = "c";
    var circ = draw(board, "M618 144 A52 52 0 1 1 617.9 144", "ln-gold");
    R.draws.push(circ);
    var tri2 = draw(board, "M618 144 L662 232 L574 232 Z", "ln-gold");
    tri2.setAttribute("opacity", 0.85);
    R.draws.push(tri2);
    var pi2 = pop(board, "text", { x: 596, y: 296, "font-family": "Georgia, serif", "font-style": "italic", "font-size": 30, fill: "#f3e8cf", opacity: 0 }); pi2.textContent = "π";
    var x12 = pop(board, "text", { x: 648, y: 132, "font-family": "Georgia, serif", "font-style": "italic", "font-size": 22, fill: "#faf7f2", opacity: 0 }); x12.textContent = "x = 12";
    R.chalkPops = [t1, la, lb, lc, pi2, x12].concat(q(board, ".chalk"));

    // partalar (paper-cut kascad)
    function desk(cx, cy, w, h, back) {
      var d = g(sc, { transform: "translate(0 46)" });
      var half = w / 2;
      raw(d, "ellipse", { cx: cx, cy: cy + h + 24, rx: w * 0.62, ry: 10, fill: "#14213d", opacity: back ? 0.06 : 0.08 });
      raw(d, "path", {
        d: "M" + (cx - half) + " " + cy + " L" + (cx + half) + " " + cy + " L" + (cx + half + 18) + " " + (cy + 22) + " L" + (cx - half - 18) + " " + (cy + 22) + " Z",
        fill: back ? "#ffffff" : "#f4efe5", stroke: "#14213d", "stroke-width": 2.5, "stroke-linejoin": "round"
      });
      raw(d, "line", { x1: cx - half + 8, y1: cy + 12, x2: cx + half - 8, y2: cy + 12, stroke: "#b98a2f", "stroke-width": 2, opacity: 0.7 });
      raw(d, "line", { x1: cx - half + 12, y1: cy + 22, x2: cx - half + 20, y2: cy + 64, stroke: "#14213d", "stroke-width": 3 });
      raw(d, "line", { x1: cx + half - 12, y1: cy + 22, x2: cx + half - 20, y2: cy + 64, stroke: "#14213d", "stroke-width": 3 });
      d.setAttribute("class", "pop");
      R.desks.push(d);
      return d;
    }
    desk(420, 402, 230, 22, false);
    desk(660, 368, 186, 20, true);

    // kitab dəsti
    var books = g(sc, { transform: "translate(368 372)", stroke: "#14213d", "stroke-width": 1.5, "class": "pop" });
    pop(books, "rect", { x: -34, y: -6, width: 68, height: 12, rx: 2, fill: "#14213d" });
    pop(books, "rect", { x: -30, y: -18, width: 60, height: 12, rx: 2, fill: "#f3e8cf" });
    pop(books, "rect", { x: -26, y: -30, width: 52, height: 12, rx: 2, fill: "#6e2433" });
    R.pops.push(books);
    // qlobus
    var globe = g(sc, { transform: "translate(700 342)", stroke: "#14213d", "stroke-width": 2.5, "class": "pop" });
    pop(globe, "circle", { r: 24, fill: "#fdf9ef" });
    pop(globe, "ellipse", { rx: 10, ry: 24, fill: "none", "stroke-width": 1.8 });
    pop(globe, "line", { x1: -24, y1: 0, x2: 24, y2: 0, "stroke-width": 1.8 });
    pop(globe, "path", { d: "M-19 -12 Q0 -19 19 -12", fill: "none", stroke: "#b98a2f", "stroke-width": 2 });
    pop(globe, "line", { x1: 0, y1: 24, x2: 0, y2: 36 });
    pop(globe, "line", { x1: -12, y1: 40, x2: 12, y2: 40, "stroke-width": 3 });
    R.pops.push(globe);

    return R;
  }

  /* ================================================================
     SƏHNƏ D — məktəb binası
     ================================================================ */
  function buildD(root) {
    var sc = g(root, { "class": "scene scene-d" });
    var R = { sc: sc, draws: [], pops: [], lits: [] };
    function D(d, cls) { var p = draw(sc, d, cls || "ln"); R.draws.push(p); return p; }
    function P(name, attrs, cls) { var e = pop(sc, name, attrs, cls); R.pops.push(e); return e; }

    // paper layer
    R.paper = pop(sc, "path", { d: "M244 176 L716 176 L716 448 L244 448 Z", fill: "#f4efe5", stroke: "#e7dfcd", "stroke-width": 2, transform: "translate(12 -9)", opacity: 0 });
    P("ellipse", { cx: 480, cy: 462, rx: 280, ry: 16, fill: "#14213d", opacity: 0.08 });

    D("M244 186 L716 186 L716 442 L244 442 Z");

    // qanad pəncərə konturları
    var wx = [272, 356, 540, 624], wy = [216, 322];
    for (var i = 0; i < wx.length; i++) {
      for (var j = 0; j < wy.length; j++) {
        D("M" + wx[i] + " " + wy[j] + " h64 v76 h-64 Z");
      }
    }
    // pəncərə xaçları
    for (i = 0; i < wx.length; i++) {
      for (j = 0; j < wy.length; j++) {
        D("M" + (wx[i] + 32) + " " + wy[j] + " L" + (wx[i] + 32) + " " + (wy[j] + 76));
        D("M" + wx[i] + " " + (wy[j] + 38) + " L" + (wx[i] + 64) + " " + (wy[j] + 38));
      }
    }
    // işıqlı pəncərələr + iç mühit
    R.lits.push(P("rect", { x: 356, y: 216, width: 64, height: 76, fill: "#f3e8cf", stroke: "#b98a2f", "stroke-width": 2.2, opacity: 0 }));
    R.lits.push(P("rect", { x: 624, y: 322, width: 64, height: 76, fill: "#f3e8cf", stroke: "#b98a2f", "stroke-width": 2.2, opacity: 0 }));
    var inside1 = g(sc, { fill: "#14213d", opacity: 0, "class": "pop" });
    raw(inside1, "rect", { x: 368, y: 262, width: 40, height: 6, rx: 2 });
    raw(inside1, "rect", { x: 372, y: 248, width: 24, height: 14, rx: 2 });
    var inside2 = g(sc, { fill: "#14213d", opacity: 0, "class": "pop" });
    raw(inside2, "circle", { cx: 656, cy: 352, r: 12 });
    raw(inside2, "rect", { x: 644, y: 366, width: 24, height: 5, rx: 2 });
    R.pops.push(inside1, inside2);

    // mərkəz hissə + pediment
    D("M416 150 L416 442 L544 442 L544 150 Z");
    D("M406 150 L480 102 L554 150 Z");
    P("circle", { cx: 480, cy: 132, r: 10, fill: "none", stroke: "#b98a2f", "stroke-width": 2.4 });
    P("circle", { cx: 480, cy: 132, r: 3.5, fill: "#b98a2f" });
    // sütunlar
    D("M436 172 L436 326");
    D("M524 172 L524 326");
    D("M428 172 L444 172");
    D("M516 172 L532 172");
    // qapı
    R.door = pop(sc, "path", { d: "M458 326 Q458 306 480 306 Q502 306 502 326 L502 442 L458 442 Z", fill: "#6e2433", stroke: "#14213d", "stroke-width": 2.4, opacity: 0 });
    P("circle", { cx: 494, cy: 378, r: 3.5, fill: "#b98a2f" });
    D("M480 310 L480 442");
    // pillələr
    D("M436 442 L524 442");
    D("M426 452 L534 452");
    D("M416 462 L544 462");
    // bayraq
    D("M480 102 L480 58");
    R.flag = pop(sc, "path", { d: "M480 60 Q510 68 536 60 L536 84 Q510 92 480 84 Z", fill: "#6e2433", opacity: 0 });
    // yol + ağaclar
    D("M0 478 L960 478");
    var treeL = g(sc, {});
    raw(treeL, "circle", { cx: 150, cy: 404, r: 40, fill: "#f4efe5", stroke: "#14213d", "stroke-width": 2.4 });
    raw(treeL, "line", { x1: 150, y1: 444, x2: 150, y2: 478, stroke: "#14213d", "stroke-width": 2.4 });
    var treeR = g(sc, {});
    raw(treeR, "circle", { cx: 810, cy: 404, r: 40, fill: "#f4efe5", stroke: "#14213d", "stroke-width": 2.4 });
    raw(treeR, "line", { x1: 810, y1: 444, x2: 810, y2: 478, stroke: "#14213d", "stroke-width": 2.4 });
    R.pops.push(treeL, treeR);
    P("path", { d: "M446 478 L514 478 L544 540 L416 540 Z", fill: "#f3e8cf", opacity: 0.7 });

    return R;
  }

  /* ================================================================
     SƏHNƏ E — diplom + final
     ================================================================ */
  function buildE(root) {
    var sc = g(root, { "class": "scene scene-e" });
    var R = { sc: sc, tokens: [], draws: [], pops: [] };
    function P(name, attrs, cls) { var e = pop(sc, name, attrs, cls); R.pops.push(e); return e; }

    // fon (D-ni örtür)
    R.bg = pop(sc, "rect", { x: 0, y: 0, width: 960, height: 540, fill: "#faf7f2", opacity: 0 });

    // toplanan simvollar (yuvada mövqe; from() ilə səpələnmişdən uçur)
    var slots = [
      [170, 120], [480, 92], [790, 120], [826, 330],
      [480, 448], [134, 330], [148, 420], [812, 420]
    ];
    var off = [[-90, 60], [0, -70], [90, 60], [70, 40], [0, 80], [-70, 40], [-60, 70], [60, 70]];
    function token(i, inner) {
      var t = g(sc, { transform: "translate(" + slots[i][0] + " " + slots[i][1] + ")", "class": "pop token" });
      raw(t, "circle", { r: 24, fill: "#ffffff", stroke: "#14213d", "stroke-width": 2.2 });
      inner(t);
      // sx/sy: slot mövqeyi — gsap x/y ATTR-i əvəz edir (absolut koordinat lazımdır)
      R.tokens.push({ g: t, sx: slots[i][0], sy: slots[i][1], dx: off[i][0], dy: off[i][1] });
      return t;
    }
    token(0, function (t) { raw(t, "circle", { r: 12, fill: "none", stroke: "#b98a2f", "stroke-width": 2.4 }); });
    token(1, function (t) { raw(t, "path", { d: "M-10 8 L0 -10 L10 8 Z", fill: "none", stroke: "#14213d", "stroke-width": 2.2 }); });
    token(2, function (t) {
      raw(t, "ellipse", { rx: 14, ry: 6, fill: "none", stroke: "#14213d", "stroke-width": 1.8 });
      raw(t, "ellipse", { rx: 14, ry: 6, fill: "none", stroke: "#14213d", "stroke-width": 1.8, transform: "rotate(60)" });
      raw(t, "ellipse", { rx: 14, ry: 6, fill: "none", stroke: "#14213d", "stroke-width": 1.8, transform: "rotate(120)" });
      raw(t, "circle", { r: 2.6, fill: "#b98a2f" });
    });
    token(3, function (t) { raw(t, "rect", { x: -12, y: -8, width: 24, height: 16, rx: 2, fill: "#f3e8cf", stroke: "#14213d", "stroke-width": 1.8 }); });
    token(4, function (t) {
      raw(t, "circle", { r: 11, fill: "none", stroke: "#14213d", "stroke-width": 1.8 });
      raw(t, "ellipse", { rx: 5, ry: 11, fill: "none", stroke: "#14213d", "stroke-width": 1.4 });
      raw(t, "line", { x1: -11, y1: 0, x2: 11, y2: 0, stroke: "#14213d", "stroke-width": 1.4 });
    });
    token(5, function (t) {
      raw(t, "rect", { x: -11, y: -9, width: 22, height: 7, rx: 1.5, fill: "#14213d" });
      raw(t, "rect", { x: -8, y: 0, width: 16, height: 7, rx: 1.5, fill: "#f3e8cf", stroke: "#14213d", "stroke-width": 1.4 });
    });
    token(6, function (t) { var x = raw(t, "text", { y: 8, "text-anchor": "middle", "font-family": "Georgia, serif", "font-style": "italic", "font-size": 26, fill: "#14213d" }); x.textContent = "π"; });
    token(7, function (t) { var x = raw(t, "text", { y: 8, "text-anchor": "middle", "font-family": "Georgia, serif", "font-style": "italic", "font-size": 24, fill: "#14213d" }); x.textContent = "Σ"; });

    // uçuş izləri
    R.trails = pop(sc, "path", { d: "M170 120 Q320 150 396 214 M806 128 Q660 150 566 216 M148 420 Q300 400 398 330", fill: "none", stroke: "#b98a2f", "stroke-width": 1.6, "stroke-dasharray": "4 7", opacity: 0 });

    // halo
    R.halo = pop(sc, "circle", { cx: 480, cy: 216, r: 128, fill: "#f3e8cf", opacity: 0 });
    P("circle", { cx: 480, cy: 216, r: 96, fill: "#f3e8cf", opacity: 0.5 }).setAttribute("class", "pop halo2");

    // diplom
    var scroll = g(sc, { id: "eScroll" });
    R.scroll = scroll;
    pop(scroll, "ellipse", { cx: 480, cy: 368, rx: 200, ry: 16, fill: "#14213d", opacity: 0.09 });
    var inner = g(scroll, {});
    R.unfurl = inner;
    pop(inner, "path", { d: "M344 214 Q344 202 358 202 L602 202 Q616 202 616 214 L616 344 Q616 356 602 356 L358 356 Q344 356 344 344 Z", fill: "#ffffff", stroke: "#14213d", "stroke-width": 2.8 });
    pop(inner, "path", { d: "M344 226 Q320 226 320 250 Q320 274 344 274", fill: "#f4efe5", stroke: "#14213d", "stroke-width": 2.4 });
    pop(inner, "path", { d: "M616 226 Q640 226 640 250 Q640 274 616 274", fill: "#f4efe5", stroke: "#14213d", "stroke-width": 2.4 });
    pop(inner, "line", { x1: 376, y1: 240, x2: 584, y2: 240, stroke: "#e7dfcd", "stroke-width": 3 });
    pop(inner, "line", { x1: 376, y1: 266, x2: 560, y2: 266, stroke: "#e7dfcd", "stroke-width": 3 });
    pop(inner, "line", { x1: 376, y1: 292, x2: 520, y2: 292, stroke: "#e7dfcd", "stroke-width": 3 });
    pop(inner, "path", { d: "M344 312 L616 312 L616 344 Q616 356 602 356 L358 356 Q344 356 344 344 Z", fill: "#14213d" });
    R.seal = g(inner, { transform: "translate(560 330)", "class": "pop" });
    raw(R.seal, "circle", { r: 34, fill: "#f3e8cf", stroke: "#b98a2f", "stroke-width": 3 });
    raw(R.seal, "circle", { r: 26, fill: "none", stroke: "#b98a2f", "stroke-width": 1.4 });
    raw(R.seal, "path", { d: "M-12 0 Q-6 -6 0 -1 Q6 -6 12 0 L12 10 Q6 4 0 9 Q-6 4 -12 10 Z", fill: "none", stroke: "#9c7324", "stroke-width": 2 });
    R.ribbon = pop(inner, "path", { d: "M548 358 L548 402 L560 390 L572 402 L572 358 Z", fill: "#6e2433", opacity: 0 });

    // möhür işığı (flash)
    R.flash = pop(sc, "circle", { cx: 560, cy: 330, r: 40, fill: "#f3e8cf", opacity: 0 });

    // shimmer
    R.shimmer = pop(sc, "path", { d: "M430 158 L470 158 L420 272 L392 272 L392 250 Z", fill: "#ffffff", opacity: 0 });

    // açıq kitab (final)
    var book = g(sc, { id: "eBook", opacity: 0 });
    R.book = book;
    pop(book, "ellipse", { cx: 480, cy: 418, rx: 170, ry: 14, fill: "#14213d", opacity: 0.09 });
    pop(book, "path", { d: "M304 372 Q304 362 318 362 L472 372 Q480 376 480 386 L480 448 Q480 458 470 460 L316 450 Q304 446 304 436 Z", fill: "#ffffff", stroke: "#14213d", "stroke-width": 2.6 });
    pop(book, "path", { d: "M656 372 Q656 362 642 362 L488 372 Q480 376 480 386 L480 448 Q480 458 490 460 L644 450 Q656 446 656 436 Z", fill: "#ffffff", stroke: "#14213d", "stroke-width": 2.6 });
    pop(book, "line", { x1: 480, y1: 376, x2: 480, y2: 456, stroke: "#14213d", "stroke-width": 2.6 });
    pop(book, "line", { x1: 336, y1: 400, x2: 452, y2: 406, stroke: "#e7dfcd", "stroke-width": 2 });
    pop(book, "line", { x1: 508, y1: 406, x2: 624, y2: 400, stroke: "#e7dfcd", "stroke-width": 2 });
    pop(book, "path", { d: "M586 372 L586 418 L596 408 L606 418 L606 372 Z", fill: "#6e2433" });
    pop(book, "circle", { cx: 548, cy: 416, r: 16, fill: "none", stroke: "#b98a2f", "stroke-width": 2 });
    pop(book, "path", { d: "M541 416 Q544 412 548 415 Q552 412 555 416 L555 422 Q552 418 548 421 Q544 418 541 422 Z", fill: "none", stroke: "#b98a2f", "stroke-width": 1.6 });

    // qızıl final çərçivəsi
    R.frame = draw(sc, "M36 36 L924 36 L924 504 L36 504 Z", "ln-gold");
    R.draws.push(R.frame);
    R.frame2 = draw(sc, "M46 46 L914 46 L914 494 L46 494 Z", "ln-gold");
    R.frame2.setAttribute("opacity", 0.45);
    R.draws.push(R.frame2);
    [[36, 36], [924, 36], [36, 504], [924, 504]].forEach(function (c) {
      R.pops.push(P("circle", { cx: c[0], cy: c[1], r: 4, fill: "#b98a2f" }));
    });

    return R;
  }

  /* ---------- quruluş ---------- */

  while (svg.firstChild) svg.removeChild(svg.firstChild);

  var fxBloom = mk("circle", { cx: 480, cy: 270, r: 420, fill: "#f3e8cf", opacity: 0 }, "fx-bloom");
  var A = buildA(svg);
  var B = buildB(svg);
  var C = buildC(svg);
  var Dd = buildD(svg);
  var E = buildE(svg);
  svg.appendChild(fxBloom);
  var sweep = mk("g", { opacity: 0 }, "fx-sweep");
  var sweepInner = mk("g", {});
  sweepInner.appendChild(mk("rect", { x: -20, y: -10, width: 1000, height: 560, fill: "#faf7f2" }));
  sweepInner.appendChild(mk("path", { d: "M-20 -10 Q10 270 -20 550", fill: "none", stroke: "#e7dfcd", "stroke-width": 3 }));
  sweepInner.appendChild(mk("path", { d: "M-20 -10 Q26 270 -20 550", fill: "none", stroke: "#14213d", "stroke-width": 1.4, opacity: 0.18 }));
  sweep.appendChild(sweepInner);
  svg.appendChild(sweep);

  var replayBtn = document.getElementById("bookReplay");

  /* ---------- statik final vəziyyəti (reduced-motion / gsap yoxdura) ---------- */

  function setFinal() {
    var i;
    var scenes = [A.sc, B.sc, C.sc, Dd.sc];
    for (i = 0; i < scenes.length; i++) scenes[i].style.setProperty("opacity", "0", "important");
    E.sc.style.setProperty("opacity", "1", "important");
    E.bg.style.setProperty("opacity", "1", "important");
    E.book.style.setProperty("opacity", "1", "important");
    E.unfurl.style.setProperty("opacity", "1", "important");
    E.halo.style.setProperty("opacity", "0.55", "important");
    var qs = svg.querySelectorAll(".draw");
    for (i = 0; i < qs.length; i++) {
      qs[i].style.setProperty("stroke-dashoffset", "0", "important");
      qs[i].style.setProperty("opacity", "1", "important");
    }
    var ps = svg.querySelectorAll(".pop, .token, .halo2");
    for (i = 0; i < ps.length; i++) ps[i].style.setProperty("opacity", "1", "important");
    E.trails.style.setProperty("opacity", "0", "important");
    fxBloom.style.setProperty("opacity", "0", "important");
    sweep.style.setProperty("opacity", "0", "important");
    if (replayBtn) replayBtn.classList.remove("is-visible");
  }

  /* ---------- GSAP zaman çizelgesi ---------- */

  if (typeof gsap === "undefined") {
    setFinal();
    return;
  }

  var qParams = new URLSearchParams(location.search);
  var seekT = qParams.has("t") ? Math.max(0, Math.min(TOTAL, parseFloat(qParams.get("t")) || 0)) : null;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Başlanğıc vəziyyətləri
  gsap.set([B.sc, C.sc, Dd.sc, E.sc], { opacity: 0 });
  gsap.set(A.sc, { opacity: 1 });
  // Səhnə A-nın əvvəlcədən görünən hissələri (sonrakı set-lər bunları yenidən gizlədir)
  gsap.set(q(A.sc, ".pop"), { opacity: 1 });
  gsap.set(fxBloom, { opacity: 0, scale: 0, transformOrigin: "50% 50%" });
  gsap.set(sweep, { x: 1300, opacity: 1 });
  gsap.set(E.tokens.map(function (t) { return t.g; }), { opacity: 0 });
  gsap.set(A.glint, { opacity: 0 });
  gsap.set(A.light, { opacity: 0 });
  gsap.set(A.light2, { opacity: 0 });
  gsap.set(A.spread, { opacity: 0, scale: 0.8, transformOrigin: "50% 50%" });
  gsap.set([A.fan1, A.fan2, A.fan3], { opacity: 0, rotation: 0, svgOrigin: "326 263" });
  gsap.set(A.cover, { rotation: 0, svgOrigin: "326 263" });
  gsap.set(C.shaft, { opacity: 0 });
  gsap.set(C.desks, { opacity: 0, y: 46 });
  gsap.set(Dd.lits.concat([Dd.door, Dd.flag]), { opacity: 0 });
  gsap.set(Dd.paper, { opacity: 0, x: 12, y: -9 });
  gsap.set(E.bg, { opacity: 0 });
  gsap.set(E.book, { opacity: 0, y: 26 });
  gsap.set(E.unfurl, { scaleY: 0.06, opacity: 0, transformOrigin: "50% 0%" });
  gsap.set(E.seal, { opacity: 0, scale: 2.2, transformOrigin: "50% 50%" });
  gsap.set(E.ribbon, { opacity: 0 });
  gsap.set(E.flash, { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" });
  gsap.set(E.shimmer, { opacity: 0, x: -160 });
  gsap.set(E.halo, { opacity: 0, scale: 0.7, transformOrigin: "50% 50%" });
  gsap.set(E.trails, { opacity: 0 });
  gsap.set(C.win, { svgOrigin: "131 214" });

  var tl = gsap.timeline({ paused: true, defaults: { ease: "none" } });

  /* --- Səhnə A: giriş (0–2.8) --- */
  tl.fromTo(A.sc, { opacity: 0, y: -34, scale: 0.96, transformOrigin: "50% 55%" },
    { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "expo.out" }, 0);
  tl.fromTo(A.shadow, { opacity: 0, scaleX: 0.55, transformOrigin: "50% 50%" },
    { opacity: 0.1, scaleX: 1, duration: 0.9, ease: "expo.out" }, 0.12);
  tl.fromTo(A.glint, { x: -150, opacity: 0 }, { x: 40, opacity: 0.5, duration: 0.8, ease: "power1.inOut" }, 1.0);
  tl.to(A.glint, { x: 260, opacity: 0, duration: 0.7, ease: "power1.in" }, 1.8);
  tl.to(A.emblem, { scale: 1.05, duration: 0.5, yoyo: true, repeat: 1, ease: "power1.inOut", transformOrigin: "50% 50%" }, 1.5);

  /* --- açılış (2.9–6.2) --- */
  tl.to(A.cover, { rotation: -158, duration: 2.6, ease: "power2.inOut" }, 2.9);
  tl.to(A.fan1, { rotation: -128, opacity: 1, duration: 2.2, ease: "power2.out" }, 3.25);
  tl.to(A.fan2, { rotation: -102, opacity: 1, duration: 2.2, ease: "power2.out" }, 3.5);
  tl.to(A.fan3, { rotation: -76, opacity: 1, duration: 2.2, ease: "power2.out" }, 3.75);
  tl.to(A.spread, { opacity: 1, scale: 1, duration: 1.1, ease: "power2.out" }, 4.7);
  tl.to(A.gutter, { strokeDashoffset: 0, opacity: 1, duration: 0.7 }, 5.2);
  tl.to(A.light, { opacity: 0.65, duration: 1.1, ease: "power1.out" }, 4.9);
  tl.to(A.light2, { opacity: 0.6, duration: 1.1, ease: "power1.out" }, 5.1);

  /* --- A → B: push-through (5.9–6.9) --- */
  tl.to(A.sc, { opacity: 0, scale: 1.18, duration: 0.8, ease: "power2.in", transformOrigin: "50% 45%" }, 5.95);
  tl.fromTo(B.sc, { opacity: 0, scale: 0.9, transformOrigin: "50% 50%" },
    { opacity: 1, scale: 1, duration: 0.9, ease: "power2.out" }, 6.15);
  tl.fromTo(fxBloom, { scale: 0, opacity: 0.55 }, { scale: 1.9, opacity: 0, duration: 1.0, ease: "power2.out" }, 6.1);

  /* --- Səhnə B: elm canlanır (6.5–10.2) --- */
  tl.to(B.draws, { strokeDashoffset: 0, opacity: 1, duration: 0.9, stagger: 0.14 }, 6.5);
  tl.fromTo(B.pencil, { opacity: 0, x: 60, y: -40 }, { opacity: 1, x: 0, y: 0, duration: 0.7, ease: "power2.out" }, 6.8);
  tl.fromTo(B.pencil, { x: 0, y: 0 }, { x: -210, y: 108, duration: 1.7, ease: "power1.inOut" }, 7.5);
  tl.to(B.pops, { opacity: 1, duration: 0.55, stagger: 0.16, ease: "power1.out" }, 7.6);

  /* --- B → C: dairə lövhəyə morph (10.2–11.4) --- */
  tl.to(B.pops, { opacity: 0, duration: 0.5, stagger: 0.03 }, 10.2);
  tl.to(B.draws, { opacity: 0, duration: 0.5, stagger: 0.02 }, 10.3);
  tl.to(B.sc, { opacity: 0, duration: 0.5 }, 10.7);
  tl.fromTo(C.sc, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 10.6);
  tl.to(C.draws, { strokeDashoffset: 0, opacity: 1, duration: 0.8, stagger: 0.09 }, 10.9);
  tl.to(q(C.win, ".pop"), { opacity: 1, duration: 0.5, stagger: 0.07 }, 11.15);
  tl.to(C.boardFill, { opacity: 1, duration: 0.55 }, 11.0);
  tl.to(C.tray, { opacity: 1, duration: 0.4 }, 11.5);
  tl.to(C.chalkPops, { opacity: 1, duration: 0.5, stagger: 0.12 }, 11.4);
  tl.to(C.shaft, { opacity: 1, duration: 0.9 }, 11.3);
  tl.to(C.desks, { opacity: 1, y: 0, duration: 0.8, stagger: 0.28, ease: "power2.out" }, 11.8);
  tl.to(C.pops, { opacity: 1, duration: 0.55, stagger: 0.18 }, 12.6);

  /* --- C → D: pəncərə böyüyür (14.0–15.1) --- */
  tl.to(C.win, { scale: 9, opacity: 1, duration: 0.7, ease: "power2.in" }, 14.0);
  tl.to(C.sc, { opacity: 0, duration: 0.5 }, 14.55);
  tl.fromTo(Dd.sc, { opacity: 0 }, { opacity: 1, duration: 0.55 }, 14.5);
  tl.to(Dd.paper, { opacity: 1, x: 0, y: 0, duration: 0.9, ease: "power2.out" }, 14.6);
  tl.to(Dd.draws, { strokeDashoffset: 0, opacity: 1, duration: 0.7, stagger: 0.07 }, 14.7);
  tl.to(Dd.door, { opacity: 1, duration: 0.5 }, 16.0);
  tl.to(Dd.lits, { opacity: 1, duration: 0.6, stagger: 0.45 }, 16.2);
  tl.to(Dd.flag, { opacity: 1, duration: 0.4 }, 16.4);
  tl.to(Dd.flag, { rotation: 7, duration: 0.9, yoyo: true, repeat: 3, ease: "sine.inOut", svgOrigin: "480 72" }, 16.9);
  tl.to(Dd.pops, { opacity: 1, duration: 0.5, stagger: 0.1 }, 16.5);

  /* --- D → E: səhifə süpürgüsü (18.2–19.4) --- */
  tl.to(sweep, { x: -40, duration: 0.55, ease: "power2.in" }, 18.2);
  tl.set(Dd.sc, { opacity: 0 }, 18.6);
  tl.set(E.sc, { opacity: 1 }, 18.6);
  tl.set(E.bg, { opacity: 1 }, 18.6);
  tl.to(sweep, { x: -1340, duration: 0.7, ease: "power2.out" }, 18.75);
  tl.set(sweep, { opacity: 0 }, 19.5);

  /* --- Səhnə E: diplom yığılır (18.9–21.5) --- */
  tl.to(E.trails, { opacity: 0.7, duration: 0.4 }, 18.9);
  E.tokens.forEach(function (t, i) {
    // başlanğıc = slot + off, son = slot (gsap x/y absolutdur — 0,0 yox!)
    tl.fromTo(t.g, { opacity: 0, x: t.sx + t.dx, y: t.sy + t.dy, scale: 0.6 },
      { opacity: 1, x: t.sx, y: t.sy, scale: 1, duration: 0.85, ease: "power2.out", transformOrigin: "50% 50%" },
      19.0 + i * 0.13);
  });
  tl.to(E.trails, { opacity: 0, duration: 0.6 }, 20.4);
  tl.to(E.unfurl, { scaleY: 1, opacity: 1, duration: 0.9, ease: "power2.out" }, 19.7);
  tl.to(q(E.scroll, ".pop"), { opacity: 1, duration: 0.5, stagger: 0.05 }, 19.85);
  tl.to(E.seal, { opacity: 1, scale: 1, duration: 0.55, ease: "back.out(1.9)" }, 20.95);
  tl.to(E.ribbon, { opacity: 1, duration: 0.4 }, 21.15);
  // immediateRender:false — əks halda from-state (op0.9) build-də tətbiq olunub bütün zaman boyu görünürdü
  tl.fromTo(E.flash, { opacity: 0.9, scale: 0.5 }, { opacity: 0, scale: 2.6, duration: 0.75, ease: "power2.out", immediateRender: false }, 21.05);

  /* --- Final (21.3–24.0) --- */
  tl.to(E.book, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out" }, 21.3);
  tl.to(q(E.book, ".pop"), { opacity: 1, duration: 0.5, stagger: 0.05 }, 21.45);
  tl.to(E.frame, { strokeDashoffset: 0, opacity: 1, duration: 1.0 }, 21.5);
  tl.to(E.frame2, { strokeDashoffset: 0, opacity: 0.45, duration: 1.0 }, 21.65);
  tl.to(E.halo, { opacity: 0.55, scale: 1, duration: 1.0, ease: "power1.out" }, 21.5);
  tl.to(q(E.sc, ".halo2"), { opacity: 0.5, duration: 0.9 }, 21.7);
  tl.to(E.pops.filter(function (p) { return p.parentNode === E.sc && p.getAttribute("r") === "4"; }), { opacity: 1, duration: 0.4, stagger: 0.08 }, 22.3);
  tl.fromTo(E.shimmer, { x: -160, opacity: 0 }, { x: 120, opacity: 0.5, duration: 0.7, ease: "power1.inOut" }, 22.2);
  tl.to(E.shimmer, { x: 420, opacity: 0, duration: 0.7, ease: "power1.in" }, 22.9);
  tl.to(E.halo, { scale: 1.045, duration: 0.6, yoyo: true, repeat: 1, ease: "sine.inOut" }, 22.6);
  // timeline-in tam 24s-ə uzanması
  tl.to({}, { duration: 0.01 }, 23.99);

  /* ---------- İdarəetmə: autoplay / replay / seek ---------- */

  window.TOTAL = TOTAL;
  window.renderAt = function (t) { tl.pause(Math.max(0, Math.min(TOTAL, t))); };
  window.bookTl = tl; // QA hook (funksional testlər)
  window.ready = Promise.resolve(true);

  function showReplay() { if (replayBtn && !reduce && seekT === null) replayBtn.classList.add("is-visible"); }
  tl.eventCallback("onComplete", showReplay);

  if (replayBtn) {
    replayBtn.addEventListener("click", function () {
      replayBtn.classList.remove("is-visible");
      tl.restart();
    });
  }

  if (reduce) {
    tl.pause(TOTAL);
    setFinal();
    return;
  }

  if (seekT !== null) {
    tl.pause(seekT);
    if (seekT >= TOTAL - 0.01) showReplay();
    return;
  }

  // Viewport-a daxil olanda autoplay (bir dəfə); scroll-a qilit yoxdur
  var started = false;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting && !started) {
        started = true;
        io.disconnect();
        tl.play(0);
      }
    });
  }, { threshold: 0.4 });
  io.observe(document.getElementById("bookStage"));
})();

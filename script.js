/* Mübariz Liseyi — sayt funksionallığı */

(function () {
  "use strict";

  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Footer ili ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- Header: scroll zamanı yığcam vəziyyət ---------- */
  var header = document.getElementById("siteHeader");
  var ticking = false;

  function updateHeader() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 24);
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateHeader);
      }
    },
    { passive: true }
  );
  updateHeader();

  /* ---------- Mobil menyu ---------- */
  var menuToggle = document.getElementById("menuToggle");
  var mobileMenu = document.getElementById("mobileMenu");

  function setMenu(open) {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Menyunu bağla" : "Menyunu aç");
    mobileMenu.hidden = !open;
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", function () {
      setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
    });
    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuToggle.focus();
      }
    });
  }

  /* ---------- Aktiv naviqasiya linki ---------- */
  var navLinks = document.querySelectorAll(".nav-link");
  var sectionIds = [];
  navLinks.forEach(function (link) {
    var href = link.getAttribute("href");
    if (href && href.charAt(0) === "#") sectionIds.push(href.slice(1));
  });

  if ("IntersectionObserver" in window && sectionIds.length) {
    var visibleSections = new Set();
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) visibleSections.add(entry.target.id);
          else visibleSections.delete(entry.target.id);
        });
        /* Sənəd ardıcıllığına görə ən son görünən bölmə aktiv olsun
           (journey bölməsində daxili #tedbirler lövhəsi doğru keçidi verir) */
        var activeId = null;
        sectionIds.forEach(function (id) {
          if (visibleSections.has(id)) activeId = id;
        });
        navLinks.forEach(function (link) {
          link.classList.toggle("active", link.getAttribute("href") === "#" + activeId);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sectionIds.forEach(function (id) {
      var section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });
  }

  /* ---------- Reveal animasiyaları ---------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("in");
    });
  }

  /* ---------- Hero video: dayandır/oynat ---------- */
  var heroVideo = document.getElementById("heroVideo");
  var heroToggle = document.getElementById("heroMediaToggle");

  function setHeroToggle(playing) {
    if (!heroToggle) return;
    heroToggle.setAttribute("aria-pressed", String(!playing));
    heroToggle.setAttribute("aria-label", playing ? "Videonu dayandır" : "Videonu oynat");
    var pauseIcon = heroToggle.querySelector(".icon-pause");
    var playIcon = heroToggle.querySelector(".icon-play");
    if (pauseIcon) pauseIcon.hidden = !playing;
    if (playIcon) playIcon.hidden = playing;
  }

  if (heroVideo && heroToggle) {
    if (prefersReducedMotion) {
      heroVideo.pause();
      setHeroToggle(false);
    } else {
      setHeroToggle(true);
    }
    heroToggle.addEventListener("click", function () {
      if (heroVideo.paused) {
        heroVideo.play();
        setHeroToggle(true);
      } else {
        heroVideo.pause();
        setHeroToggle(false);
      }
    });
    heroVideo.addEventListener("play", function () {
      setHeroToggle(true);
    });
    heroVideo.addEventListener("pause", function () {
      setHeroToggle(false);
    });
  }

  /* ---------- Qalereya (hər iki nəticə bloku): oxlar, sürükləmə, tərəqqi ---------- */
  function initGalleryTrack(track, prevBtn, nextBtn, progressBar) {
    if (!track) return [];
    var galleryItems = Array.prototype.slice.call(track.querySelectorAll(".gallery-item"));

    function stepSize() {
      if (!galleryItems.length) return 0;
      var gap = 20;
      return galleryItems[0].getBoundingClientRect().width + gap;
    }

    function updateGalleryUI() {
      var maxScroll = track.scrollWidth - track.clientWidth;
      if (prevBtn) prevBtn.disabled = track.scrollLeft <= 4;
      if (nextBtn) nextBtn.disabled = track.scrollLeft >= maxScroll - 4;
      if (progressBar) {
        var ratio = maxScroll > 0 ? track.scrollLeft / maxScroll : 0;
        progressBar.style.width = String(Math.round(8 + ratio * 92)) + "%";
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        track.scrollBy({ left: -stepSize(), behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        track.scrollBy({ left: stepSize(), behavior: prefersReducedMotion ? "auto" : "smooth" });
      });
    }
    track.addEventListener("scroll", updateGalleryUI, { passive: true });
    window.addEventListener("resize", updateGalleryUI);
    updateGalleryUI();

    /* Sürükleyərək sürüşdürmə (mouse) */
    var isDown = false;
    var startX = 0;
    var startScroll = 0;
    var dragged = false;

    track.addEventListener("pointerdown", function (event) {
      if (event.pointerType !== "mouse") return;
      isDown = true;
      dragged = false;
      startX = event.clientX;
      startScroll = track.scrollLeft;
      track.classList.add("dragging");
    });

    track.addEventListener("pointermove", function (event) {
      if (!isDown) return;
      var dx = event.clientX - startX;
      if (Math.abs(dx) > 4) dragged = true;
      track.scrollLeft = startScroll - dx;
    });

    function endDrag() {
      if (!isDown) return;
      isDown = false;
      track.classList.remove("dragging");
    }

    track.addEventListener("pointerup", endDrag);
    track.addEventListener("pointercancel", endDrag);
    track.addEventListener("pointerleave", endDrag);

    /* Sürüklemədən sonra klikin qarşısını al */
    track.addEventListener(
      "click",
      function (event) {
        if (dragged) {
          event.preventDefault();
          event.stopPropagation();
          dragged = false;
        }
      },
      true
    );

    /* Klaviatura dəstəyi */
    track.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        track.scrollBy({ left: stepSize(), behavior: prefersReducedMotion ? "auto" : "smooth" });
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        track.scrollBy({ left: -stepSize(), behavior: prefersReducedMotion ? "auto" : "smooth" });
      }
    });

    return galleryItems;
  }

  var qebulItems = initGalleryTrack(
    document.getElementById("galleryTrack"),
    document.getElementById("galleryPrev"),
    document.getElementById("galleryNext"),
    document.getElementById("galleryProgressBar")
  );
  var olimpiadaItems = initGalleryTrack(
    document.getElementById("olimpiadaTrack"),
    document.getElementById("olimpiadaPrev"),
    document.getElementById("olimpiadaNext"),
    document.getElementById("olimpiadaProgressBar")
  );
  var alimlerItems = initGalleryTrack(
    document.getElementById("alimlerTrack"),
    document.getElementById("alimlerPrev"),
    document.getElementById("alimlerNext"),
    document.getElementById("alimlerProgressBar")
  );

  /* ---------- Lightbox ---------- */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxCounter = document.getElementById("lightboxCounter");
  var lightboxClose = document.getElementById("lightboxClose");
  var lightboxPrev = document.getElementById("lightboxPrev");
  var lightboxNext = document.getElementById("lightboxNext");
  var currentIndex = 0;
  var lastFocused = null;
  var activeEntries = []; // hazırda lightbox-da olan şəkil siyahısı {src, alt} (tək və ya qrup)

  // Adi qalereya: hər kartda1 şəkil → düz siyahı
  function entriesFromItems(items) {
    return items
      .map(function (item) {
        var img = item.querySelector("img");
        return img ? { src: img.src, alt: img.alt } : null;
      })
      .filter(Boolean);
  }

  // Qrup kartı: data-images JSON ([url, ...]) → qrupun bütün şəkilləri ardıcıllıqla
  function entriesFromGroup(item) {
    var img = item.querySelector("img");
    var raw = item.getAttribute("data-images");
    if (raw) {
      try {
        var urls = JSON.parse(raw);
        if (urls && urls.length) {
          return urls.map(function (u) { return { src: u, alt: img ? img.alt : "" }; });
        }
      } catch (e) { /* JSON pozulubsa thumbnail-ə qayıt */ }
    }
    return img ? [{ src: img.src, alt: img.alt }] : [];
  }

  function showLightboxImage(index) {
    var total = activeEntries.length;
    if (!total) return;
    currentIndex = (index + total) % total;
    var data = activeEntries[currentIndex];
    if (!data) return;
    lightboxImg.src = data.src;
    lightboxImg.alt = data.alt;
    if (lightboxCounter) {
      lightboxCounter.textContent = String(currentIndex + 1) + " / " + String(total);
    }
  }

  function openLightbox(entries, index) {
    if (!lightbox) return;
    activeEntries = entries || [];
    lastFocused = document.activeElement;
    showLightboxImage(index);
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  }

  if (lightbox) {
    var lightboxSets = [
      { items: qebulItems, grouped: false },
      { items: olimpiadaItems, grouped: false },
      { items: alimlerItems, grouped: true } // hər kart = 1 şəkil qrupu (data-images)
    ];
    lightboxSets.forEach(function (set) {
      set.items.forEach(function (item, index) {
        var img = item.querySelector("img");
        if (!img) return;
        item.setAttribute("tabindex", "0");
        item.setAttribute("role", "button");
        item.setAttribute("aria-label", (img.alt ? img.alt + " — " : "") + "böyütmək üçün klikləyin");
        var open = function () {
          openLightbox(set.grouped ? entriesFromGroup(item) : entriesFromItems(set.items), set.grouped ? 0 : index);
        };
        item.addEventListener("click", open);
        item.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            open();
          }
        });
      });
    });

    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", function () {
        showLightboxImage(currentIndex - 1);
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener("click", function () {
        showLightboxImage(currentIndex + 1);
      });
    }
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", function (event) {
      if (lightbox.hidden) return;
      if (event.key === "Escape") closeLightbox();
      else if (event.key === "ArrowLeft") showLightboxImage(currentIndex - 1);
      else if (event.key === "ArrowRight") showLightboxImage(currentIndex + 1);
    });
  }

  /* ---------- Xəbər pəncərəsi (Son xəbərlər: bir xəbər —4 şəkil + tam mətn) ---------- */
  var newsCard = document.getElementById("newsCard");
  var newsModal = document.getElementById("newsModal");
  var newsModalImg = document.getElementById("newsModalImg");
  var newsModalCounter = document.getElementById("newsModalCounter");
  var newsModalClose = document.getElementById("newsModalClose");
  var newsModalPrev = document.getElementById("newsModalPrev");
  var newsModalNext = document.getElementById("newsModalNext");
  var newsImages = [];
  var newsIndex = 0;
  var newsLastFocused = null;

  function showNewsImage(index) {
    var total = newsImages.length;
    if (!total) return;
    newsIndex = (index + total) % total;
    newsModalImg.src = newsImages[newsIndex];
    if (newsModalCounter) {
      newsModalCounter.textContent = String(newsIndex + 1) + " / " + String(total);
    }
  }

  function openNews() {
    if (!newsModal || !newsCard) return;
    var raw = newsCard.getAttribute("data-images");
    try {
      newsImages = raw ? JSON.parse(raw) : [];
    } catch (e) {
      newsImages = [];
    }
    if (!newsImages.length) return;
    newsLastFocused = document.activeElement;
    showNewsImage(0);
    newsModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (newsModalClose) newsModalClose.focus();
  }

  function closeNews() {
    if (!newsModal || newsModal.hidden) return;
    newsModal.hidden = true;
    document.body.style.overflow = "";
    if (newsLastFocused && typeof newsLastFocused.focus === "function") {
      newsLastFocused.focus();
    }
  }

  if (newsCard && newsModal) {
    newsCard.addEventListener("click", openNews);
    newsCard.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openNews();
      }
    });
    if (newsModalClose) newsModalClose.addEventListener("click", closeNews);
    if (newsModalPrev) {
      newsModalPrev.addEventListener("click", function () {
        showNewsImage(newsIndex - 1);
      });
    }
    if (newsModalNext) {
      newsModalNext.addEventListener("click", function () {
        showNewsImage(newsIndex + 1);
      });
    }
    newsModal.addEventListener("click", function (event) {
      if (event.target === newsModal) closeNews(); // yalnız fona klik bağlayır
    });
    document.addEventListener("keydown", function (event) {
      if (newsModal.hidden) return;
      if (event.key === "Escape") closeNews();
      else if (event.key === "ArrowLeft") showNewsImage(newsIndex - 1);
      else if (event.key === "ArrowRight") showNewsImage(newsIndex + 1);
    });
  }

  /* ---------- Son xəbərlər: ikinci xəbər (Polis Akademiyası) — müstəqil pəncərə ---------- */
  var newsCard2 = document.getElementById("newsCard2");
  var newsModal2 = document.getElementById("newsModal2");
  var newsModalImg2 = document.getElementById("newsModalImg2");
  var newsModalCounter2 = document.getElementById("newsModalCounter2");
  var newsModalClose2 = document.getElementById("newsModalClose2");
  var newsModalPrev2 = document.getElementById("newsModalPrev2");
  var newsModalNext2 = document.getElementById("newsModalNext2");
  var news2Images = [];
  var news2Index = 0;
  var news2LastFocused = null;

  function showNews2Image(index) {
    var total = news2Images.length;
    if (!total) return;
    news2Index = (index + total) % total;
    newsModalImg2.src = news2Images[news2Index];
    if (newsModalCounter2) {
      newsModalCounter2.textContent = String(news2Index + 1) + " / " + String(total);
    }
  }

  function openNews2() {
    if (!newsModal2 || !newsCard2) return;
    var raw = newsCard2.getAttribute("data-images");
    try {
      news2Images = raw ? JSON.parse(raw) : [];
    } catch (e) {
      news2Images = [];
    }
    if (!news2Images.length) return;
    news2LastFocused = document.activeElement;
    showNews2Image(0);
    newsModal2.hidden = false;
    document.body.style.overflow = "hidden";
    if (newsModalClose2) newsModalClose2.focus();
  }

  function closeNews2() {
    if (!newsModal2 || newsModal2.hidden) return;
    newsModal2.hidden = true;
    document.body.style.overflow = "";
    if (news2LastFocused && typeof news2LastFocused.focus === "function") {
      news2LastFocused.focus();
    }
  }

  if (newsCard2 && newsModal2) {
    newsCard2.addEventListener("click", openNews2);
    newsCard2.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openNews2();
      }
    });
    if (newsModalClose2) newsModalClose2.addEventListener("click", closeNews2);
    if (newsModalPrev2) {
      newsModalPrev2.addEventListener("click", function () {
        showNews2Image(news2Index - 1);
      });
    }
    if (newsModalNext2) {
      newsModalNext2.addEventListener("click", function () {
        showNews2Image(news2Index + 1);
      });
    }
    newsModal2.addEventListener("click", function (event) {
      if (event.target === newsModal2) closeNews2(); // yalnız fona klik bağlayır
    });
    document.addEventListener("keydown", function (event) {
      if (newsModal2.hidden) return;
      if (event.key === "Escape") closeNews2();
      else if (event.key === "ArrowLeft") showNews2Image(news2Index - 1);
      else if (event.key === "ArrowRight") showNews2Image(news2Index + 1);
    });
  }

  /* ---------- Son xəbərlər: üçüncü xəbər (Xaqani Şirvani900 illik yubileyi) ---------- */
  var newsCard3 = document.getElementById("newsCard3");
  var newsModal3 = document.getElementById("newsModal3");
  var newsModalImg3 = document.getElementById("newsModalImg3");
  var newsModalCounter3 = document.getElementById("newsModalCounter3");
  var newsModalClose3 = document.getElementById("newsModalClose3");
  var newsModalPrev3 = document.getElementById("newsModalPrev3");
  var newsModalNext3 = document.getElementById("newsModalNext3");
  var news3Images = [];
  var news3Index = 0;
  var news3LastFocused = null;

  function showNews3Image(index) {
    var total = news3Images.length;
    if (!total) return;
    news3Index = (index + total) % total;
    newsModalImg3.src = news3Images[news3Index];
    if (newsModalCounter3) {
      newsModalCounter3.textContent = String(news3Index + 1) + " / " + String(total);
    }
  }

  function openNews3() {
    if (!newsModal3 || !newsCard3) return;
    var raw = newsCard3.getAttribute("data-images");
    try {
      news3Images = raw ? JSON.parse(raw) : [];
    } catch (e) {
      news3Images = [];
    }
    if (!news3Images.length) return;
    news3LastFocused = document.activeElement;
    showNews3Image(0);
    newsModal3.hidden = false;
    document.body.style.overflow = "hidden";
    if (newsModalClose3) newsModalClose3.focus();
  }

  function closeNews3() {
    if (!newsModal3 || newsModal3.hidden) return;
    newsModal3.hidden = true;
    document.body.style.overflow = "";
    if (news3LastFocused && typeof news3LastFocused.focus === "function") {
      news3LastFocused.focus();
    }
  }

  if (newsCard3 && newsModal3) {
    newsCard3.addEventListener("click", openNews3);
    newsCard3.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openNews3();
      }
    });
    if (newsModalClose3) newsModalClose3.addEventListener("click", closeNews3);
    if (newsModalPrev3) {
      newsModalPrev3.addEventListener("click", function () {
        showNews3Image(news3Index - 1);
      });
    }
    if (newsModalNext3) {
      newsModalNext3.addEventListener("click", function () {
        showNews3Image(news3Index + 1);
      });
    }
    newsModal3.addEventListener("click", function (event) {
      if (event.target === newsModal3) closeNews3(); // yalnız fona klik bağlayır
    });
    document.addEventListener("keydown", function (event) {
      if (newsModal3.hidden) return;
      if (event.key === "Escape") closeNews3();
      else if (event.key === "ArrowLeft") showNews3Image(news3Index - 1);
      else if (event.key === "ArrowRight") showNews3Image(news3Index + 1);
    });
  }

  /* ---------- Son xəbərlər lenti: oxlar + siçan ilə sürüşdürmə ---------- */
  var newsRail = document.getElementById("newsRail");
  var newsRailPrev = document.getElementById("newsRailPrev");
  var newsRailNext = document.getElementById("newsRailNext");

  if (newsRail) {
    function railStep() {
      var card = newsRail.querySelector(".news-card");
      return card ? card.getBoundingClientRect().width + 20 : 380;
    }

    function updateRailBtns() {
      if (!newsRailPrev || !newsRailNext) return;
      var scrollable = newsRail.scrollWidth - newsRail.clientWidth > 4;
      newsRailPrev.hidden = !scrollable;
      newsRailNext.hidden = !scrollable;
      if (!scrollable) return;
      newsRailPrev.disabled = newsRail.scrollLeft <= 2;
      newsRailNext.disabled = newsRail.scrollLeft >= newsRail.scrollWidth - newsRail.clientWidth - 2;
    }

    if (newsRailPrev) {
      newsRailPrev.addEventListener("click", function () {
        newsRail.scrollBy({ left: -railStep(), behavior: "smooth" });
      });
    }
    if (newsRailNext) {
      newsRailNext.addEventListener("click", function () {
        newsRail.scrollBy({ left: railStep(), behavior: "smooth" });
      });
    }
    newsRail.addEventListener("scroll", updateRailBtns, { passive: true });
    newsRail.addEventListener("load", updateRailBtns, true); // şəkil yüklənəndə en yenilənir
    window.addEventListener("resize", updateRailBtns);
    window.addEventListener("load", updateRailBtns);
    updateRailBtns();

    // Siçan ilə sürüşdürmə — kart klikini qorumaq üçün hərəkət eşiklənir
    var railDrag = false;
    var railMoved = false;
    var railStartX = 0;
    var railStartScroll = 0;
    newsRail.addEventListener("pointerdown", function (event) {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      railDrag = true;
      railMoved = false;
      railStartX = event.clientX;
      railStartScroll = newsRail.scrollLeft;
      newsRail.classList.add("dragging");
      newsRail.style.scrollSnapType = "none"; // çəkmə zamanı snap mane olmasın
    });
    window.addEventListener("pointermove", function (event) {
      if (!railDrag) return;
      var dx = event.clientX - railStartX;
      if (Math.abs(dx) > 5) railMoved = true;
      newsRail.scrollLeft = railStartScroll - dx;
    });
    function endRailDrag() {
      if (!railDrag) return;
      railDrag = false;
      newsRail.classList.remove("dragging");
      newsRail.style.scrollSnapType = ""; // snap bərpa olunur — ən yaxın kart hizalanır
    }
    window.addEventListener("pointerup", function () {
      endRailDrag();
      // click gəlmədisə (hədəf dəyişibsa) bayraq qalmasın — növbəti adi klik işləsin
      setTimeout(function () { railMoved = false; }, 0);
    });
    window.addEventListener("pointercancel", endRailDrag);
    newsRail.addEventListener("dragstart", function (event) {
      event.preventDefault(); // şəkil sürükləməsini dayandır
    });
    newsRail.addEventListener("click", function (event) {
      if (railMoved) { // sürükdən sonra kart açılmasın
        event.stopPropagation();
        event.preventDefault();
        railMoved = false;
      }
    }, true);
  }

  /* ---------- Sınaq müraciət forması → WhatsApp ---------- */
  var formToggle = document.getElementById("examFormToggle");
  var examForm = document.getElementById("examForm");
  var formStatus = document.getElementById("formStatus");

  if (formToggle && examForm) {
    formToggle.addEventListener("click", function () {
      var willOpen = examForm.hidden;
      examForm.hidden = !willOpen;
      formToggle.setAttribute("aria-expanded", String(willOpen));
      formToggle.textContent = willOpen ? "Formu bağla" : "Müraciət et";
      if (willOpen) {
        var firstInput = examForm.querySelector("input");
        if (firstInput) firstInput.focus();
      }
    });
  }

  var fields = [
    { input: document.getElementById("fieldAd"), error: document.getElementById("errorAd"), label: "Ad" },
    { input: document.getElementById("fieldSoyad"), error: document.getElementById("errorSoyad"), label: "Soyad" },
    { input: document.getElementById("fieldAtaAdi"), error: document.getElementById("errorAtaAdi"), label: "Ata adı" },
    { input: document.getElementById("fieldSinif"), error: document.getElementById("errorSinif"), label: "Sinif" },
    { input: document.getElementById("fieldTelefon"), error: document.getElementById("errorTelefon"), label: "Əlaqə nömrəsi" }
  ];

  function validateField(field) {
    var value = field.input.value.trim();
    var valid = value.length > 0;
    if (valid && field.input.type === "tel") {
      var digits = value.replace(/\D/g, "");
      valid = digits.length >= 7;
    }
    field.input.setAttribute("aria-invalid", String(!valid));
    if (field.error) field.error.hidden = valid;
    return valid;
  }

  fields.forEach(function (field) {
    if (!field.input) return;
    field.input.addEventListener("input", function () {
      if (field.input.getAttribute("aria-invalid") === "true") {
        validateField(field);
      }
    });
  });

  if (examForm) {
    examForm.addEventListener("submit", function (event) {
      event.preventDefault();
      var firstInvalid = null;
      var values = {};
      var allValid = true;

      fields.forEach(function (field) {
        var valid = validateField(field);
        values[field.label] = field.input.value.trim();
        if (!valid) {
          allValid = false;
          if (!firstInvalid) firstInvalid = field.input;
        }
      });

      if (!allValid) {
        if (formStatus) {
          formStatus.textContent = "Zəhmət olmasa bütün sahələri düzgün doldurun.";
        }
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var message =
        "Salam! Aylıq sınaq imtahanına müraciət etmək istəyirəm.\n\n" +
        "Ad: " + values["Ad"] + "\n" +
        "Soyad: " + values["Soyad"] + "\n" +
        "Ata adı: " + values["Ata adı"] + "\n" +
        "Sinif: " + values["Sinif"] + "\n" +
        "Əlaqə nömrəsi: " + values["Əlaqə nömrəsi"];

      var url = "https://wa.me/994772202021?text=" + encodeURIComponent(message);
      window.open(url, "_blank", "noopener,noreferrer");

      if (formStatus) {
        formStatus.textContent = "WhatsApp açıldı — mesajı yoxlayıb göndərə bilərsiniz.";
      }
    });
  }
})();

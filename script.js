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
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navLinks.forEach(function (link) {
              link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
            });
          }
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

  /* ---------- Timeline xətti ---------- */
  var timeline = document.getElementById("timeline");
  if (timeline && "IntersectionObserver" in window) {
    var timelineObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            timeline.classList.add("in-view");
            timelineObserver.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );
    timelineObserver.observe(timeline);
  } else if (timeline) {
    timeline.classList.add("in-view");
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

  /* ---------- Qalereya: oxlar, sürükləmə, tərəqqi ---------- */
  var track = document.getElementById("galleryTrack");
  var prevBtn = document.getElementById("galleryPrev");
  var nextBtn = document.getElementById("galleryNext");
  var progressBar = document.getElementById("galleryProgressBar");
  var galleryItems = track ? Array.prototype.slice.call(track.querySelectorAll(".gallery-item")) : [];

  function stepSize() {
    if (!track || !galleryItems.length) return 0;
    var gap = 20;
    return galleryItems[0].getBoundingClientRect().width + gap;
  }

  function updateGalleryUI() {
    if (!track) return;
    var maxScroll = track.scrollWidth - track.clientWidth;
    if (prevBtn) prevBtn.disabled = track.scrollLeft <= 4;
    if (nextBtn) nextBtn.disabled = track.scrollLeft >= maxScroll - 4;
    if (progressBar) {
      var ratio = maxScroll > 0 ? track.scrollLeft / maxScroll : 0;
      progressBar.style.width = String(Math.round(8 + ratio * 92)) + "%";
    }
  }

  if (track) {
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
  }

  /* ---------- Lightbox ---------- */
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightboxImg");
  var lightboxCounter = document.getElementById("lightboxCounter");
  var lightboxClose = document.getElementById("lightboxClose");
  var lightboxPrev = document.getElementById("lightboxPrev");
  var lightboxNext = document.getElementById("lightboxNext");
  var currentIndex = 0;
  var lastFocused = null;

  function galleryImageData(index) {
    var item = galleryItems[index];
    if (!item) return null;
    var img = item.querySelector("img");
    if (!img) return null;
    return { src: img.src, alt: img.alt };
  }

  function showLightboxImage(index) {
    var total = galleryItems.length;
    if (!total) return;
    currentIndex = (index + total) % total;
    var data = galleryImageData(currentIndex);
    if (!data) return;
    lightboxImg.src = data.src;
    lightboxImg.alt = data.alt;
    if (lightboxCounter) {
      lightboxCounter.textContent = String(currentIndex + 1) + " / " + String(total);
    }
  }

  function openLightbox(index) {
    if (!lightbox) return;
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

  if (lightbox && galleryItems.length) {
    galleryItems.forEach(function (item, index) {
      var img = item.querySelector("img");
      if (!img) return;
      item.setAttribute("tabindex", "0");
      item.setAttribute("role", "button");
      item.setAttribute("aria-label", img.alt + " — böyütmək üçün klikləyin");
      item.addEventListener("click", function () {
        openLightbox(index);
      });
      item.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openLightbox(index);
        }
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

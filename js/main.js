(function () {
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  var menuBtn = document.querySelector(".menu-btn");
  var mobileNav = document.getElementById("mobile-nav");
  if (menuBtn && mobileNav) {
    var menuLabel = menuBtn.querySelector(".sr-only");
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menuBtn.setAttribute("aria-expanded", open ? "false" : "true");
      mobileNav.hidden = open;
      menuLabel.textContent = open ? "Open menu" : "Close menu";
    });
  }

  // Progressive scroll reveals with a reliable scroll fallback.
  var revealTargets = document.querySelectorAll(
    "main > section, main .stage-card, main .story-visual, main .story-copy, main .campus-feature, main .visit-panel, main .excursion-section, main .gallery > li, main .level, main .photo-card, main .about-photo-grid img, main .pillars > li, main .steps > li, main .contact-card, main .head-row"
  );
  var revealObserver = null;
  function revealVisibleItems() {
    var viewHeight = window.innerHeight || document.documentElement.clientHeight;
    revealTargets.forEach(function (item) {
      if (item.classList.contains("scroll-revealed")) return;
      var rect = item.getBoundingClientRect();
      if (rect.top < viewHeight * 0.92 && rect.bottom > 0) {
        item.classList.add("scroll-revealed");
        if (revealObserver) revealObserver.unobserve(item);
      }
    });
  }
  revealTargets.forEach(function (item, index) {
    item.classList.add("scroll-reveal");
    item.style.setProperty("--reveal-delay", (index % 3) * 100 + "ms");
  });
  if ("IntersectionObserver" in window) {
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("scroll-revealed");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.04, rootMargin: "0px 0px -5% 0px" });
    revealTargets.forEach(function (item) { revealObserver.observe(item); });
  }
  window.addEventListener("scroll", revealVisibleItems, { passive: true });
  window.addEventListener("resize", revealVisibleItems);
  window.requestAnimationFrame(revealVisibleItems);

  var lightbox = document.getElementById("lightbox");
  if (lightbox) {
    var lightboxImg = document.getElementById("lightbox-img");
    var closeLightbox = function () {
      lightbox.hidden = true;
      lightboxImg.removeAttribute("src");
    };
    document.querySelectorAll(".gallery button").forEach(function (button) {
      button.addEventListener("click", function () {
        lightboxImg.src = button.getAttribute("data-full");
        lightboxImg.alt = button.querySelector("img").alt;
        lightbox.hidden = false;
      });
    });
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
    document.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !lightbox.hidden) closeLightbox(); });
  }

  // True two-layer crossfade: outgoing image fades away above incoming image.
  var heroCarousel = document.querySelector(".hero-slideshow");
  if (heroCarousel) {
    var heroSlides = Array.prototype.slice.call(heroCarousel.querySelectorAll(".hero-image"));
    var slideCaption = heroCarousel.querySelector(".slide-caption");
    var activeSlide = 0;
    var slideTimer = null;
    var changing = false;
    heroSlides.forEach(function (slide) {
      slide.loading = "eager";
      slide.decoding = "async";
      slide.classList.remove("is-leaving");
    });
    function showSlide(index) {
      if (heroSlides.length < 2 || changing) return;
      changing = true;
      var nextIndex = (index + heroSlides.length) % heroSlides.length;
      var outgoing = heroSlides[activeSlide];
      var incoming = heroSlides[nextIndex];
      incoming.classList.remove("is-leaving");
      incoming.classList.add("is-active");
      incoming.setAttribute("aria-hidden", "false");
      outgoing.classList.remove("is-active");
      outgoing.classList.add("is-leaving");
      outgoing.setAttribute("aria-hidden", "true");
      activeSlide = nextIndex;
      if (slideCaption) slideCaption.textContent =
        incoming.getAttribute("data-caption") || "Life at Procon Comprehensive Academy.";
      window.setTimeout(function () {
        outgoing.classList.remove("is-leaving");
        changing = false;
      }, 1500);
    }
    heroSlides.forEach(function (slide, index) {
      if (index !== 0) slide.setAttribute("aria-hidden", "true");
    });
    if (heroSlides.length > 1) {
      slideTimer = window.setInterval(function () {
        showSlide(activeSlide + 1);
      }, 2500);
      document.addEventListener("visibilitychange", function () {
        if (document.hidden && slideTimer) {
          window.clearInterval(slideTimer);
          slideTimer = null;
        } else if (!document.hidden && !slideTimer) {
          slideTimer = window.setInterval(function () { showSlide(activeSlide + 1); }, 2500);
        }
      });
    }
  }

  var whatsappLink = document.createElement("a");
  whatsappLink.className = "whatsapp-float";
  whatsappLink.href = "https://wa.me/2348055242610?text=Hello%20Procon%20Comprehensive%20Academy%2C%20I%20have%20an%20enquiry.";
  whatsappLink.target = "_blank";
  whatsappLink.rel = "noopener noreferrer";
  whatsappLink.setAttribute("aria-label", "Chat with Procon Comprehensive Academy on WhatsApp");
  whatsappLink.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3.2A12.6 12.6 0 0 0 5.2 22.3L3.5 28.8l6.7-1.7A12.7 12.7 0 1 0 16 3.2Zm0 22.9a10.2 10.2 0 0 1-5.2-1.4l-.4-.2-3.9 1 1-3.8-.3-.4A10.2 10.2 0 1 1 16 26.1Zm5.6-7.7c-.3-.2-1.8-.9-2.1-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.3-.5-2.5-1.6-.9-.8-1.6-1.8-1.8-2.1-.2-.3 0-.5.1-.7l.5-.5.3-.6c.1-.2 0-.4 0-.6l-1-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.7s1.2 3.1 1.4 3.3c.2.2 2.4 3.7 5.9 5.1.8.3 1.4.5 1.9.6.8.2 1.5.2 2 .1.6-.1 1.8-.7 2.1-1.4.3-.7.3-1.3.2-1.4-.1-.2-.3-.3-.6-.4Z" fill="currentColor"/></svg>';
  document.body.appendChild(whatsappLink);

  var form = document.getElementById("enquiry");
  if (form) {
    var errorEl = document.getElementById("form-error");
    var noteEl = document.getElementById("form-note");
    var submitButton = document.getElementById("enquiry-submit");
    var successDialog = document.getElementById("success-dialog");
    var successClose = document.getElementById("success-close");
    var confettiContainer = document.getElementById("success-confetti");

    function showSuccess(data) {
      noteEl.textContent = data.confirmationSent
        ? "Your enquiry has been sent. A confirmation email is on its way."
        : "Your enquiry has been sent to Procon Comprehensive Academy. The team will get back to you shortly.";
      if (!successDialog) return;
      if (confettiContainer && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        var pieces = document.createDocumentFragment();
        for (var i = 0; i < 36; i += 1) {
          var piece = document.createElement("span");
          piece.className = "confetti-piece";
          piece.style.left = Math.round(Math.random() * 100) + "%";
          piece.style.setProperty("--drift", Math.round(Math.random() * 120 - 60) + "px");
          piece.style.animationDelay = Math.round(Math.random() * 350) + "ms";
          pieces.appendChild(piece);
        }
        confettiContainer.replaceChildren(pieces);
        window.setTimeout(function () { confettiContainer.replaceChildren(); }, 2200);
      }
      successDialog.showModal();
      if (successClose) successClose.focus();
    }

    if (successClose && successDialog) {
      successClose.addEventListener("click", function () { successDialog.close(); });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var formData = new FormData(form);
      var name = formData.get("name").trim();
      var message = formData.get("message").trim();

      if (name.length < 2) {
        errorEl.hidden = false;
        errorEl.textContent = "Please add your name so the school knows who is writing.";
        return;
      }
      if (message.length < 8) {
        errorEl.hidden = false;
        errorEl.textContent = "Write a short message — a class, a question, or a visit.";
        return;
      }

      errorEl.hidden = true;
      submitButton.disabled = true;
      submitButton.textContent = "Sending…";
      noteEl.textContent = "Sending your enquiry…";

      fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(formData.entries()))
      })
        .then(function (response) {
          return response.json().then(function (data) {
            if (!response.ok) throw new Error(data.error || "Your enquiry could not be sent. Please try again.");
            return data;
          });
        })
        .then(function (data) {
          form.reset();
          showSuccess(data);
        })
        .catch(function (error) {
          errorEl.hidden = false;
          errorEl.textContent = error.message || "We couldn’t send your enquiry. Please try again or email the school directly.";
          noteEl.textContent = "Your enquiry was not sent.";
        })
        .finally(function () {
          submitButton.disabled = false;
          submitButton.textContent = "Send enquiry";
        });
    });
    form.addEventListener("input", function () { errorEl.hidden = true; });
  }
})();

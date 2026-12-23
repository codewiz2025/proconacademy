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

  var revealTargets = document.querySelectorAll(".section-heading, .stage-card, .story-visual, .story-copy, .campus-feature, .visit-panel, .page-hero .wrap, .excursion-section, .gallery li, .level-photo, .photo-card");
  if (revealTargets.length && "IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealTargets.forEach(function (target, index) {
      target.setAttribute("data-reveal", "");
      target.style.setProperty("--reveal-delay", (index % 4) * 70 + "ms");
    });
    document.body.classList.add("reveal-ready");
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
    revealTargets.forEach(function (target) { revealObserver.observe(target); });
  }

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

  var heroCarousel = document.querySelector(".hero-slideshow");
  if (heroCarousel) {
    var heroSlides = Array.prototype.slice.call(heroCarousel.querySelectorAll(".hero-image"));
    var slideCount = heroCarousel.querySelector(".slide-count");
    var previousSlide = heroCarousel.querySelector(".slide-prev");
    var nextSlide = heroCarousel.querySelector(".slide-next");
    var toggleSlideshow = heroCarousel.querySelector(".slide-toggle");
    var slideCaption = heroCarousel.querySelector(".slide-caption");
    var activeSlide = 0;
    var isPaused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var timer;
    if (isPaused) {
      toggleSlideshow.textContent = "▶";
      toggleSlideshow.setAttribute("aria-label", "Play slideshow");
    }

    function showSlide(index) {
      activeSlide = (index + heroSlides.length) % heroSlides.length;
      heroSlides.forEach(function (slide, slideIndex) {
        var isActive = slideIndex === activeSlide;
        slide.classList.toggle("is-active", isActive);
        slide.setAttribute("aria-hidden", isActive ? "false" : "true");
      });
      slideCount.textContent = (activeSlide + 1) + " / " + heroSlides.length;
      slideCaption.textContent = heroSlides[activeSlide].getAttribute("data-caption") || "Life at Procon Comprehensive Academy.";
    }

    showSlide(0);

    function restartSlideshow() {
      window.clearInterval(timer);
      if (!isPaused) timer = window.setInterval(function () { showSlide(activeSlide + 1); }, 6000);
    }

    previousSlide.addEventListener("click", function () { showSlide(activeSlide - 1); restartSlideshow(); });
    nextSlide.addEventListener("click", function () { showSlide(activeSlide + 1); restartSlideshow(); });
    toggleSlideshow.addEventListener("click", function () {
      isPaused = !isPaused;
      toggleSlideshow.textContent = isPaused ? "▶" : "Ⅱ";
      toggleSlideshow.setAttribute("aria-label", isPaused ? "Play slideshow" : "Pause slideshow");
      restartSlideshow();
    });
    heroCarousel.addEventListener("mouseenter", function () { window.clearInterval(timer); });
    heroCarousel.addEventListener("mouseleave", restartSlideshow);
    heroCarousel.addEventListener("focusin", function () { window.clearInterval(timer); });
    heroCarousel.addEventListener("focusout", restartSlideshow);
    restartSlideshow();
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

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

  // Scroll animations. Content is only hidden once this script runs, and not at all for reduced motion.
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion) {
    var groups = [
      ["up", ".page-hero .wrap > *:not(.admissions-hero-grid), .section-heading, .head-row, .story-copy > *, .excursion-section > :not(.gallery), .pillars > li, .steps > li, .faq details, .contact-card, .card.visit, .cta-row > *, .footer-grid > *"],
      ["zoom", ".stage-card, .campus-feature, .gallery > li, .about-photo-grid img, .visit-panel"],
      ["left", ".story-visual, .split > :nth-child(odd), .admissions-hero-grid > :first-child, .contact-grid > :first-child"],
      ["right", ".split > :nth-child(even), .admissions-hero-grid > :last-child, .contact-grid > :last-child"]
    ];
    var pending = [];
    groups.forEach(function (group) {
      document.querySelectorAll(group[1]).forEach(function (item) {
        if (pending.indexOf(item) !== -1) return;
        var position = Array.prototype.indexOf.call(item.parentNode.children, item);
        item.setAttribute("data-anim", group[0]);
        item.style.setProperty("--reveal-delay", (position % 4) * 110 + "ms");
        item.classList.add("scroll-reveal");
        pending.push(item);
      });
    });

    var progress = document.createElement("div");
    progress.className = "scroll-progress";
    progress.setAttribute("aria-hidden", "true");
    document.body.appendChild(progress);

    var queued = false;
    var update = function () {
      queued = false;
      var viewHeight = window.innerHeight;
      var scrollable = document.documentElement.scrollHeight - viewHeight;
      var atEnd = window.scrollY >= scrollable - 4;
      progress.style.transform = "scaleX(" + (scrollable > 0 ? window.scrollY / scrollable : 0) + ")";
      pending = pending.filter(function (item) {
        if (!atEnd && item.getBoundingClientRect().top > viewHeight * 0.9) return true;
        item.classList.add("scroll-revealed");
        // Drop the helper classes afterwards so hover effects work normally.
        window.setTimeout(function () {
          item.classList.remove("scroll-reveal", "scroll-revealed");
        }, 1800);
        return false;
      });
    };
    var requestUpdate = function () {
      if (!queued) { queued = true; window.requestAnimationFrame(update); }
    };
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    window.addEventListener("load", requestUpdate);
    // Wait one painted frame so items already on screen animate in too.
    window.requestAnimationFrame(requestUpdate);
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

  // Hero slideshow: the next photo dissolves in over the current one.
  var heroCarousel = document.querySelector(".hero-slideshow");
  if (heroCarousel) {
    var heroSlides = Array.prototype.slice.call(heroCarousel.querySelectorAll(".hero-image"));
    var captionBox = heroCarousel.querySelector(".image-caption");
    var slideCaption = heroCarousel.querySelector(".slide-caption");
    var activeSlide = 0;
    var slideTimer = null;
    var SLIDE_MS = 6500;

    heroSlides.forEach(function (slide, index) {
      slide.loading = "eager";
      if (index !== 0) slide.setAttribute("aria-hidden", "true");
    });

    var showSlide = function (index) {
      var incoming = heroSlides[index];
      var reveal = function () {
        var outgoing = heroSlides[activeSlide];
        heroSlides.forEach(function (slide) { slide.classList.remove("is-previous"); });
        outgoing.classList.remove("is-active");
        outgoing.classList.add("is-previous");
        outgoing.setAttribute("aria-hidden", "true");
        incoming.classList.add("is-active");
        incoming.setAttribute("aria-hidden", "false");
        activeSlide = index;
        window.setTimeout(function () {
          heroSlides.forEach(function (slide) {
            if (!slide.classList.contains("is-active")) slide.classList.remove("is-previous");
          });
        }, 2700);
        if (!slideCaption) return;
        captionBox.classList.add("is-changing");
        window.setTimeout(function () {
          slideCaption.textContent = incoming.getAttribute("data-caption") || "Life at Procon Comprehensive Academy.";
          captionBox.classList.remove("is-changing");
        }, 700);
      };
      // Only start the fade once the photo has downloaded, so it never pops in half-loaded.
      if (incoming.decode) incoming.decode().then(reveal, reveal);
      else reveal();
    };

    var start = function () {
      if (slideTimer || heroSlides.length < 2) return;
      slideTimer = window.setInterval(function () {
        showSlide((activeSlide + 1) % heroSlides.length);
      }, SLIDE_MS);
    };
    var stop = function () {
      window.clearInterval(slideTimer);
      slideTimer = null;
    };
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });
    start();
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

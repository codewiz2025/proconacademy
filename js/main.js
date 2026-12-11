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

  var lightbox = document.getElementById("lightbox");
  if (lightbox) {
    var lightboxImg = document.getElementById("lightbox-img");
    var lightboxCaption = document.getElementById("lightbox-caption");
    var closeLightbox = function () {
      lightbox.hidden = true;
      lightboxImg.removeAttribute("src");
    };
    document.querySelectorAll(".gallery button").forEach(function (button) {
      button.addEventListener("click", function () {
        lightboxImg.src = button.getAttribute("data-full");
        lightboxImg.alt = button.querySelector("img").alt;
        lightboxCaption.textContent = button.getAttribute("data-caption");
        lightbox.hidden = false;
      });
    });
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLightbox(); });
    document.querySelector(".lightbox-close").addEventListener("click", closeLightbox);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !lightbox.hidden) closeLightbox(); });
  }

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

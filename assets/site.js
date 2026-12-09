/* PostVibeCoding — shared site script. One file, used by every page. */
/* FORM BACKEND: wired to PostVibeCoding Leads Apps Script (own sheet + script).
   before launch. Until then the form shows the confirmation message
   locally and nothing is sent anywhere. */
const FORM_ENDPOINT = "https://script.google.com/macros/s/AKfycbzL-oZSQKRA1pU_KIkgOWRaglNqPdX_fFkm3F56f4XMBafY8yxFSzkyREtcIEtK83sF/exec";

(function () {
  "use strict";

  /* Mobile nav */
  var menuBtn = document.querySelector(".menu-btn");
  var navlinks = document.querySelector(".navlinks");
  if (menuBtn && navlinks) {
    menuBtn.addEventListener("click", function () {
      navlinks.classList.toggle("open");
    });
  }

  /* Scroll reveal */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* Enquiry forms — one handler for every form on the site */
  document.querySelectorAll("form.enquiry").forEach(function (form) {
    /* Enter in name/email must not submit the form */
    form.addEventListener("keydown", function (e) {
      if (e.key === "Enter" && (e.target.name === "name" || e.target.name === "email")) {
        e.preventDefault();
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var err = form.querySelector(".err");
      var ok = form.querySelector(".ok");
      var btn = form.querySelector('button[type="submit"]');
      if (err) err.style.display = "none";

      var name = (form.querySelector('[name="name"]').value || "").trim();
      var email = (form.querySelector('[name="email"]').value || "").trim();
      var toolEl = form.querySelector('[name="tool"]');
      var tool = toolEl ? toolEl.value : "";
      var message = (form.querySelector('[name="message"]').value || "").trim();
      var honeypot = form.querySelector('[name="f_website"]');
      if (honeypot && honeypot.value) return; /* bot */

      if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
        if (err) {
          err.textContent = "Please fill in your name, a valid email address, and tell us what is wrong.";
          err.style.display = "block";
        }
        return;
      }

      function showSuccess() {
        if (ok) ok.style.display = "block";
        if (btn) { btn.disabled = true; btn.textContent = "Sent \u2714"; }
        form.querySelectorAll("input, select, textarea").forEach(function (f) { f.disabled = true; });
      }

      if (!FORM_ENDPOINT) {
        /* No backend wired yet — show the confirmation locally. */
        showSuccess();
        return;
      }

      var fd = new FormData();
      fd.append("name", name);
      fd.append("email", email);
      if (tool) fd.append("tool", tool);
      fd.append("message", message);
      fd.append("mysource", "PostVibeCoding");
      btn.disabled = true;
      fetch(FORM_ENDPOINT, { method: "POST", body: fd, mode: "no-cors" })
        .then(showSuccess)
        .catch(function () {
          btn.disabled = false;
          if (err) { err.textContent = "Something went wrong. Please try again."; err.style.display = "block"; }
        });
    });
  });
})();

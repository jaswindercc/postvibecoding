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

/* Floating fast-quote popup -> WhatsApp Business + lead log (Dec 16, 2026) */
(function () {
  "use strict";
  var WA_NUMBER = "16472618184"; /* Jas, WhatsApp Business */

  var btn = document.createElement("button");
  btn.className = "fq-btn";
  btn.type = "button";
  btn.setAttribute("aria-haspopup", "dialog");
  btn.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3C9.4 3 4 8.3 4 14.9c0 2.6.8 5 2.3 7L4.6 29l7.3-1.9c1.2.7 2.6 1 4.1 1 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm0 21.6c-1.5 0-3-.4-4.3-1.2l-.3-.2-3.2.8.9-3.1-.2-.3c-.9-1.4-1.4-3-1.4-4.7 0-4.7 3.8-8.5 8.5-8.5s8.5 3.8 8.5 8.5-3.8 8.7-8.5 8.7zm4.7-6.3c-.3-.1-1.5-.8-1.8-.8-.2-.1-.4-.1-.6.1-.2.3-.7.8-.8 1-.1.2-.3.2-.5.1-.3-.1-1.1-.4-2-1.3-.8-.7-1.3-1.5-1.4-1.8-.1-.3 0-.4.1-.6l.4-.4c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.9.9-1.1 2.1-.2 3.9.8 1.7 2 3.1 3.6 4.1 1.4.9 2.4 1.2 3.2 1.2.5 0 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1 0-.1-.2-.2-.4-.3z"/></svg>Get fast quote';

  var pop = document.createElement("div");
  pop.className = "fq-pop";
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-label", "Get a fast quote");
  pop.innerHTML =
    '<button class="fq-close" type="button" aria-label="Close">&times;</button>' +
    "<h3>Get a fast quote</h3>" +
    "<p>Tell us what is wrong. We reply on WhatsApp.</p>" +
    '<form class="fq-form" novalidate>' +
    '<label>Your name<input name="name" type="text" autocomplete="name" required></label>' +
    '<label>Email<input name="email" type="email" autocomplete="email" required></label>' +
    '<label>App link (optional)<input name="applink" type="text" placeholder="https://your-app..."></label>' +
    '<label>What is wrong?<textarea name="message" required placeholder="e.g. Login breaks, payments fail, cannot launch..."></textarea></label>' +
    '<input name="f_website" type="text" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">' +
    '<button class="fq-send" type="submit">Get my fast quote</button>' +
    '<div class="fq-err"></div>' +
    "</form>";

  document.body.appendChild(btn);
  document.body.appendChild(pop);

  function toggle(open) { pop.classList.toggle("open", open); }
  btn.addEventListener("click", function () { toggle(!pop.classList.contains("open")); });
  pop.querySelector(".fq-close").addEventListener("click", function () { toggle(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") toggle(false); });
  document.addEventListener("click", function (e) {
    if (pop.classList.contains("open") && !pop.contains(e.target) && !btn.contains(e.target)) toggle(false);
  });

  pop.querySelector(".fq-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var form = e.target;
    var err = form.querySelector(".fq-err");
    var name = (form.querySelector('[name="name"]').value || "").trim();
    var email = (form.querySelector('[name="email"]').value || "").trim();
    var applink = (form.querySelector('[name="applink"]').value || "").trim();
    var message = (form.querySelector('[name="message"]').value || "").trim();
    var honeypot = form.querySelector('[name="f_website"]');
    if (honeypot && honeypot.value) return; /* bot */
    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !message) {
      err.textContent = "Please fill in your name, a valid email, and what is wrong.";
      err.style.display = "block";
      return;
    }
    err.style.display = "none";

    /* Log the lead to the same sheet/email backend as the page forms.
       Jas likes the email lead (Dec 16, 2026) — no auto WhatsApp redirect,
       it lands on WhatsApp's ugly long-link page on desktop. */
    if (typeof FORM_ENDPOINT !== "undefined" && FORM_ENDPOINT) {
      var fd = new FormData();
      fd.append("name", name);
      fd.append("email", email);
      fd.append("message", "[Fast quote popup] " + message + (applink ? "\nApp link: " + applink : ""));
      fd.append("mysource", "PostVibeCoding");
      fetch(FORM_ENDPOINT, { method: "POST", body: fd, mode: "no-cors" }).catch(function () {});
    }

    form.innerHTML =
      '<p style="color:var(--ink);font-weight:700;font-size:16px;margin:6px 0 4px">Sent &#10004;</p>' +
      '<p style="margin:0 0 14px">We got your request and will reply fast. Want to talk right now?</p>' +
      '<a class="fq-send" style="display:block;text-align:center;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/' + WA_NUMBER + '?text=' +
      encodeURIComponent("Hi, I'm " + name + ". I just sent a fast quote request for my app.") +
      '">Chat on WhatsApp</a>';
  });
})();

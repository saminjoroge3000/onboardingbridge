/* ============================================================================
   security-check.js - payment integrity monitor
   ----------------------------------------------------------------------------
   Applies every payment link from config/payments.js, then re-checks the live
   DOM on load, on any href change, and every 30 seconds. On any mismatch it
   locks all payment buttons, raises a red banner and logs TAMPER DETECTED.

   This is defence in depth, not a substitute for account security: anyone who
   can edit the deployed HTML can edit this file too. The real protections are
   2FA on GitHub/Netlify/PayPal and owner-only deploys.
   ========================================================================== */
(function () {
  "use strict";

  var CONFIG = window.ONBOARDBRIDGE_PAYMENTS || null;
  var CONTACT = {
    whatsapp: (CONFIG && CONFIG.whatsapp) || "254740417197",
    email: (CONFIG && CONFIG.email) || "onboardbridge@gmail.com"
  };
  var CHECK_INTERVAL_MS = 30000;
  var ALERT_COOLDOWN_MS = 10 * 60 * 1000;
  var PAY_URL_RE = /paypal\.me|paypal\.com\/paypalme|pesapal\.com|pesapal\.co\.ke/i;

  var locked = false;
  var lastAlertAt = 0;

  function timestamp() {
    return new Date().toISOString();
  }

  function lockButton(el) {
    el.removeAttribute("href");
    el.removeAttribute("target");
    el.removeAttribute("rel");
    el.setAttribute("aria-disabled", "true");
    el.classList.add("is-locked");
    el.textContent = "Payments Temporarily Disabled - Contact +" + CONTACT.whatsapp;
  }

  function showBanner(detail) {
    var banner = document.getElementById("securityBanner");
    if (!banner) return;
    banner.textContent = "";
    var title = document.createElement("strong");
    title.textContent = "Security Alert: Payment info tampered. Do not pay.";
    banner.appendChild(title);
    if (detail) {
      banner.appendChild(document.createTextNode(" " + detail));
    }
    var help = document.createElement("span");
    help.textContent = " Contact +" + CONTACT.whatsapp + " or " + CONTACT.email + ".";
    banner.appendChild(help);
    banner.hidden = false;
  }

  function report(reason, expected, actual) {
    var now = Date.now();
    if (now - lastAlertAt < ALERT_COOLDOWN_MS) return;
    lastAlertAt = now;
    try {
      var body = new URLSearchParams();
      body.set("form-name", "security-alert");
      body.set("event", String(reason).slice(0, 300));
      body.set("page", String(location.href).slice(0, 300));
      body.set("expected", String(expected).slice(0, 300));
      body.set("actual", String(actual).slice(0, 300));
      body.set("time", timestamp());
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
        keepalive: true
      }).catch(function () {});
    } catch (err) {
      /* reporting must never break the lockout */
    }
  }

  function lockPayments(reason, expected, actual) {
    if (locked) return;
    locked = true;
    document.documentElement.setAttribute("data-pay-locked", "true");

    Array.prototype.forEach.call(document.querySelectorAll("[data-pay]"), function (el) {
      if (el.getAttribute("data-pay") === "honeypot") {
        if (el.parentNode) el.parentNode.removeChild(el);
        return;
      }
      lockButton(el);
    });

    showBanner("Payment links were changed after the page loaded.");
    console.error("TAMPER DETECTED", timestamp(), {
      reason: reason,
      expected: expected,
      actual: actual,
      page: location.href
    });
    report(reason, expected, actual);
  }

  function expectedHref(kind) {
    if (!CONFIG) return null;
    if (kind === "paypal") return CONFIG.paypal;
    if (kind === "pesapal") return CONFIG.pesapal || "#";
    if (kind === "honeypot") return "#honeypot";
    return null;
  }

  function applyLinks() {
    if (locked || !CONFIG) return;

    Array.prototype.forEach.call(document.querySelectorAll('[data-pay="paypal"]'), function (a) {
      a.setAttribute("href", CONFIG.paypal);
      a.setAttribute("target", "_blank");
      a.setAttribute("rel", "noopener noreferrer");
      a.removeAttribute("aria-disabled");
      a.classList.remove("is-locked");
    });

    var pesapal = CONFIG.pesapal || "#";
    Array.prototype.forEach.call(document.querySelectorAll('[data-pay="pesapal"]'), function (a) {
      a.setAttribute("href", pesapal);
      if (pesapal === "#") {
        a.removeAttribute("target");
        a.removeAttribute("rel");
        a.setAttribute("aria-disabled", "true");
        a.setAttribute("title", "PesaPal payment page coming soon");
      } else {
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noopener noreferrer");
        a.removeAttribute("aria-disabled");
        a.removeAttribute("title");
      }
    });

    Array.prototype.forEach.call(document.querySelectorAll('[data-pay="honeypot"]'), function (a) {
      a.setAttribute("href", "#honeypot");
    });

    Array.prototype.forEach.call(document.querySelectorAll("[data-paypal-note]"), function (el) {
      el.textContent =
        "Verify PayPal is " + CONFIG.paypalLabel +
        " before paying. If different, DO NOT PAY.";
    });
  }

  function verify() {
    if (locked) return false;

    if (!CONFIG) {
      lockPayments("payment config missing or blocked", "config/payments.js", "not available");
      return false;
    }

    var problem = null;

    Array.prototype.forEach.call(document.querySelectorAll("[data-pay]"), function (a) {
      if (problem) return;
      var kind = a.getAttribute("data-pay");
      var want = expectedHref(kind);
      if (want === null) return;
      var got = a.getAttribute("href");
      if (got !== want) {
        problem = { reason: "button href mismatch (" + kind + ")", expected: want, actual: got };
      }
    });

    if (!problem) {
      Array.prototype.forEach.call(document.querySelectorAll("a[href]"), function (a) {
        if (problem) return;
        if (a.getAttribute("data-pay") === "honeypot") return;
        var href = a.getAttribute("href") || "";
        if (!PAY_URL_RE.test(href)) return;
        if (href === CONFIG.paypal) return;
        if (CONFIG.pesapal && CONFIG.pesapal !== "#" && href === CONFIG.pesapal) return;
        problem = { reason: "unexpected payment link on page", expected: "no other payment links", actual: href };
      });
    }

    if (problem) {
      lockPayments(problem.reason, problem.expected, problem.actual);
      return false;
    }
    return true;
  }

  function watch() {
    if (!window.MutationObserver || locked) return;
    var observer = new MutationObserver(function (mutations) {
      for (var i = 0; i < mutations.length; i += 1) {
        if (mutations[i].type === "attributes" && mutations[i].attributeName === "href") {
          verify();
          return;
        }
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-pay]"), function (el) {
      observer.observe(el, { attributes: true, attributeFilter: ["href"] });
    });
  }

  function bindHoneypot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-pay="honeypot"]'), function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        lockPayments("honeypot payment button clicked", "no click", location.href);
      });
    });
  }

  function init() {
    if (!CONFIG) {
      lockPayments("payment config missing or blocked", "config/payments.js", "not available");
      return;
    }
    applyLinks();
    bindHoneypot();
    verify();
    watch();
    window.setInterval(verify, CHECK_INTERVAL_MS);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();

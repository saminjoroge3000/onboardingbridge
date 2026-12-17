/* ============================================================================
   DO NOT EDIT - PAYMENT LINKS - OWNER ONLY
   ----------------------------------------------------------------------------
   Single source of truth for every payment and contact destination used by the
   OnboardBridge website. Change a value here, commit, and deploy. No other file
   should hard-code a PayPal or PesaPal payment link.
   ========================================================================== */
(function () {
  "use strict";

  var links = {
    paypal: "https://paypal.me/saminjoroge",
    paypalLabel: "paypal.me/saminjoroge",
    // Replace "#" with the PesaPal payment page URL once KYC is approved.
    pesapal: "#",
    whatsapp: "254740417197",
    email: "onboardbridge@gmail.com",
    website: "https://onboardbridge.netlify.app/"
  };

  Object.freeze(links);

  try {
    Object.defineProperty(window, "ONBOARDBRIDGE_PAYMENTS", {
      value: links,
      writable: false,
      configurable: false,
      enumerable: true
    });
  } catch (err) {
    window.ONBOARDBRIDGE_PAYMENTS = links;
  }
})();

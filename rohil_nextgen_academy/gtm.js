(function (window, document) {
  "use strict";

  var CONTAINER_ID = "GTM-MCPHVK36";
  var GTM_SRC = "https://www.googletagmanager.com/gtm.js?id=" + CONTAINER_ID;
  var SCRIPT_ID = "rn-gtm-mcphvk36";

  window.dataLayer = window.dataLayer || [];
  window.__rnGtmInitialized = window.__rnGtmInitialized || {};
  if (window.__rnGtmInitialized[CONTAINER_ID]) {
    return;
  }
  window.__rnGtmInitialized[CONTAINER_ID] = true;

  var hasGtmStart = false;
  for (var i = 0; i < window.dataLayer.length; i++) {
    if (window.dataLayer[i] && window.dataLayer[i].event === "gtm.js") {
      hasGtmStart = true;
      break;
    }
  }
  if (!hasGtmStart) {
    window.dataLayer.push({
      "gtm.start": new Date().getTime(),
      event: "gtm.js"
    });
  }

  if (
    document.getElementById(SCRIPT_ID) ||
    document.querySelector('script[src*="googletagmanager.com/gtm.js?id=' + CONTAINER_ID + '"]')
  ) {
    return;
  }

  var firstScript = document.getElementsByTagName("script")[0];
  var gtmScript = document.createElement("script");
  gtmScript.id = SCRIPT_ID;
  gtmScript.async = true;
  gtmScript.src = GTM_SRC;

  if (firstScript && firstScript.parentNode) {
    firstScript.parentNode.insertBefore(gtmScript, firstScript);
  } else if (document.head) {
    document.head.appendChild(gtmScript);
  }
})(window, document);

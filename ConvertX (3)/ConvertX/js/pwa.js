/* ConvertX - pwa.js  (every page)
 * Registers the service worker, shows an "Install app" button when the browser
 * allows installing, and tells the user when the connection drops or returns.
 * Installing needs https:// or http://localhost. */
(function () {
  "use strict";

  var secure = location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";

  if ("serviceWorker" in navigator && secure) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function (e) { console.warn("Service worker:", e); });
    });
  }

  function toast(msg, type) { if (window.cxToast) window.cxToast(msg, type); }
  function standalone() {
    return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  }
  function isIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent); }

  var deferred = null, btn = null;

  function ensureButton() {
    if (btn || standalone()) return;
    var nav = document.querySelector(".nav-links");
    if (!nav) return;
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-secondary install-btn";
    btn.textContent = "⬇ Install app";
    btn.addEventListener("click", function () {
      if (deferred) {
        deferred.prompt();
        deferred.userChoice.then(function () { deferred = null; hide(); });
      } else if (isIOS()) {
        toast('On iPhone/iPad: tap Share, then "Add to Home Screen".');
      }
    });
    nav.appendChild(btn);
  }
  function hide() { if (btn) { btn.remove(); btn = null; } }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    if (document.readyState !== "loading") ensureButton();
    else document.addEventListener("DOMContentLoaded", ensureButton);
  });

  window.addEventListener("appinstalled", function () { hide(); toast("ConvertX installed."); });

  document.addEventListener("DOMContentLoaded", function () {
    if (isIOS() && !standalone()) ensureButton();
  });

  window.addEventListener("offline", function () { toast("You are offline. Conversions still work; live rates and saving need internet.", "error"); });
  window.addEventListener("online", function () { toast("Back online."); });
})();

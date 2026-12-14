/* ConvertX - theme.js
 * Loaded on every page. Provides:
 *  - light/dark theme (saved in localStorage, defaults to the system setting)
 *  - window.cxToast(message, "error"?)   small notification
 *  - window.cxGetRate(from, to)          exchange rate -> Promise<{rate, source}>
 */
(function () {
  "use strict";

  /* ---------- Theme ---------- */
  var KEY = "convertx_theme";

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function systemDark() {
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }
  function current() {
    var s = stored();
    return s === "dark" || s === "light" ? s : (systemDark() ? "dark" : "light");
  }
  function apply(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    var b = document.getElementById("themeBtn");
    if (b) {
      b.textContent = theme === "dark" ? "☀️" : "🌙";
      b.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    }
  }

  window.toggleTheme = function () {
    var next = current() === "dark" ? "light" : "dark";
    try { localStorage.setItem(KEY, next); } catch (e) {}
    apply(next);
    var b = document.getElementById("themeBtn");
    if (b) { b.classList.remove("spin"); void b.offsetWidth; b.classList.add("spin"); }
  };

  apply(current());

  document.addEventListener("DOMContentLoaded", function () {
    if (!document.getElementById("themeBtn")) {
      var nav = document.querySelector(".nav-links");
      if (nav) {
        var b = document.createElement("button");
        b.id = "themeBtn";
        b.type = "button";
        b.className = "theme-btn";
        b.addEventListener("click", window.toggleTheme);
        nav.appendChild(b);
      }
    }
    apply(current());
  });

  /* ---------- Toast ---------- */
  window.cxToast = function (message, type) {
    var el = document.createElement("div");
    el.className = "toast" + (type === "error" ? " toast-error" : "");
    el.setAttribute("role", "status");
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2800);
  };

  /* ---------- Exchange rates ---------- */
  // Rough values per 1 USD, used ONLY when both online services are unreachable.
  var FALLBACK = { USD: 1, INR: 85, EUR: 0.92, GBP: 0.78, JPY: 150, AUD: 1.52, CAD: 1.37 };
  var cache = {};
  var TTL = 10 * 60 * 1000; // reuse a downloaded table for 10 minutes unless refresh is forced

  function getJSON(url) {
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, 6000);
    return fetch(url, { signal: ctl.signal })
      .then(function (r) {
        clearTimeout(timer);
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .catch(function (e) { clearTimeout(timer); throw e; });
  }

  // Service 1: open.er-api.com (all rates for a base in one call)
  function fromErApi(base) {
    return getJSON("https://open.er-api.com/v6/latest/" + encodeURIComponent(base)).then(function (a) {
      if (!a || a.result === "error" || !a.rates || !a.rates[base]) throw new Error("bad response");
      return {
        rates: a.rates,
        updated: a.time_last_update_unix ? new Date(a.time_last_update_unix * 1000) : new Date(),
        source: "live"
      };
    });
  }

  // Service 2: frankfurter.dev (European Central Bank reference rates)
  function fromFrankfurter(base) {
    return getJSON("https://api.frankfurter.dev/v1/latest?base=" + encodeURIComponent(base)).then(function (b) {
      if (!b || !b.rates) throw new Error("bad response");
      var rates = {};
      Object.keys(b.rates).forEach(function (k) { rates[k] = b.rates[k]; });
      rates[base] = 1;
      return { rates: rates, updated: b.date ? new Date(b.date + "T16:00:00Z") : new Date(), source: "live" };
    });
  }

  function estimate(base) {
    if (!FALLBACK[base]) throw new Error("Rate unavailable");
    var rates = {};
    Object.keys(FALLBACK).forEach(function (k) { rates[k] = FALLBACK[k] / FALLBACK[base]; });
    return { rates: rates, updated: null, source: "estimate" };
  }

  /* cxGetRates(base, force?) -> Promise<{rates:{CODE:number}, updated:Date|null, source:"live"|"estimate"}> */
  window.cxGetRates = async function (base, force) {
    var hit = cache[base];
    if (!force && hit && Date.now() - hit.at < TTL) return hit.value;
    var value;
    try {
      value = await fromErApi(base);
    } catch (e1) {
      try { value = await fromFrankfurter(base); }
      catch (e2) { return estimate(base); } // never cached
    }
    cache[base] = { at: Date.now(), value: value };
    return value;
  };

  /* cxGetRate(from, to, force?) -> Promise<{rate, source, updated}> */
  window.cxGetRate = async function (from, to, force) {
    if (from === to) return { rate: 1, source: "live", updated: new Date() };
    var t = await window.cxGetRates(from, force);
    if (t.rates[to] == null) throw new Error("Rate unavailable");
    return { rate: t.rates[to], source: t.source, updated: t.updated };
  };
})();

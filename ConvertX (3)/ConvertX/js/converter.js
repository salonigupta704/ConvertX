/* ConvertX - converter.js
 * Unit + currency conversion for converter.php.
 * Option values are the English unit names (e.g. "Meter"); the database stores
 * those same names, so history and favorites work in every UI language.
 */
(function () {
  "use strict";

  /* ---------- Data ---------- */
  // Each number = how many BASE units one of this unit equals.
  var UNITS = {
    length: { "Millimeter": 0.001, "Centimeter": 0.01, "Meter": 1, "Kilometer": 1000,
              "Inch": 0.0254, "Foot": 0.3048, "Yard": 0.9144, "Mile": 1609.344 },
    weight: { "Milligram": 1e-6, "Gram": 0.001, "Kilogram": 1, "Ton (metric)": 1000,
              "Ounce": 0.028349523125, "Pound": 0.45359237 },
    temperature: { "Celsius": 1, "Fahrenheit": 1, "Kelvin": 1 }, // handled separately
    area: { "Square Meter": 1, "Square Kilometer": 1e6, "Hectare": 1e4,
            "Acre": 4046.8564224, "Square Foot": 0.09290304 },
    volume: { "Milliliter": 0.001, "Liter": 1, "Cubic Meter": 1000, "Gallon (US)": 3.785411784 },
    speed: { "Meter per Second": 1, "Kilometer per Hour": 1 / 3.6,
             "Mile per Hour": 0.44704, "Knot": 1852 / 3600 },
    time: { "Second": 1, "Minute": 60, "Hour": 3600, "Day": 86400, "Week": 604800,
            "Month": 2629746, "Year": 31556952 },
    data: { "Bit": 1, "Byte": 8, "Kilobyte": 8 * 1024, "Megabyte": 8 * Math.pow(1024, 2),
            "Gigabyte": 8 * Math.pow(1024, 3), "Terabyte": 8 * Math.pow(1024, 4) }
  };

  var DEFAULTS = {
    length: ["Meter", "Kilometer"], weight: ["Kilogram", "Pound"],
    temperature: ["Celsius", "Fahrenheit"], area: ["Square Meter", "Square Foot"],
    volume: ["Liter", "Gallon (US)"], speed: ["Kilometer per Hour", "Mile per Hour"],
    time: ["Hour", "Minute"], data: ["Megabyte", "Gigabyte"]
  };

  /* ---------- Helpers ---------- */
  function $(id) { return document.getElementById(id); }
  function val(id) { return $(id).value; }
  function toast(msg, type) { if (window.cxToast) window.cxToast(msg, type); else alert(msg); }

  function fmt(n, places) {
    if (!isFinite(n)) return String(n);
    if (n !== 0 && Math.abs(n) < Math.pow(10, -places)) return n.toExponential(3);
    return n.toLocaleString("en-US", { maximumFractionDigits: places });
  }

  function post(url, payload) {
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.text(); }).then(function (t) {
      try { return JSON.parse(t); }
      catch (e) { return { success: false, message: "Server error: " + t.slice(0, 100) }; }
    });
  }

  // History is saved to MySQL. If the network is down the entry waits in this
  // device's storage and is sent when the connection returns.
  var PENDING_KEY = "convertx_pending";

  function readList(key) {
    try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; }
  }
  function writeList(key, list) {
    try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) {}
  }

  function saveHistory(entry) {
    post("save_history.php", entry).then(function (res) {
      if (!res.success) console.warn("History not saved:", res.message);
    }).catch(function () {
      var q = readList(PENDING_KEY);
      q.push(entry);
      writeList(PENDING_KEY, q.slice(-200));
    });
  }

  function flushPending() {
    var q = readList(PENDING_KEY);
    if (!q.length || (navigator.onLine === false)) return;
    writeList(PENDING_KEY, []);
    q.forEach(saveHistory); // anything that fails again is queued again
  }

  /* ---------- Conversion maths ---------- */
  function toCelsius(v, u) {
    if (u === "Fahrenheit") return (v - 32) * 5 / 9;
    if (u === "Kelvin") return v - 273.15;
    return v;
  }
  function fromCelsius(c, u) {
    if (u === "Fahrenheit") return c * 9 / 5 + 32;
    if (u === "Kelvin") return c + 273.15;
    return c;
  }
  function calc(cat, from, to, v) {
    if (cat === "temperature") return fromCelsius(toCelsius(v, from), to);
    var table = UNITS[cat];
    return v * table[from] / table[to];
  }
  window.cxCalc = calc; // exposed for testing

  /* ---------- Unit UI ---------- */
  function fillUnits(cat, from, to) {
    var names = Object.keys(UNITS[cat]);
    var defs = DEFAULTS[cat];
    [["fromUnit", from || defs[0]], ["toUnit", to || defs[1]]].forEach(function (p) {
      var sel = $(p[0]);
      sel.innerHTML = "";
      names.forEach(function (n) {
        var o = document.createElement("option");
        o.value = n;
        o.textContent = n;
        sel.appendChild(o);
      });
      sel.value = names.indexOf(p[1]) >= 0 ? p[1] : names[0];
    });
  }

  window.showUnitConverter = function () {
    $("unitConverter").style.display = "";
    $("currencyConverter").style.display = "none";
    $("unitTab").classList.add("active");
    $("currencyTab").classList.remove("active");
  };

  window.showCurrencyConverter = function () {
    $("unitConverter").style.display = "none";
    $("currencyConverter").style.display = "";
    $("currencyTab").classList.add("active");
    $("unitTab").classList.remove("active");
  };

  window.swapUnits = function () {
    var f = $("fromUnit"), t = $("toUnit");
    var tmp = f.value;
    f.value = t.value;
    t.value = tmp;
    if ($("inputValue").value !== "" && $("unitResult").style.display !== "none") window.convertUnit();
  };

  window.convertUnit = function () {
    var cat = val("category"), from = val("fromUnit"), to = val("toUnit");
    var raw = val("inputValue");
    if (raw === "" || isNaN(Number(raw))) { toast("Enter a valid number.", "error"); return; }

    var v = Number(raw);
    var places = Number(val("precision"));
    var result = calc(cat, from, to, v);

    $("resultText").textContent = fmt(v, places) + " " + from + " = " + fmt(result, places) + " " + to;
    $("unitResult").style.display = "block";

    saveHistory({ type: cat, from: from, to: to, input: v, result: result });
    renderAllUnits(cat, from, to, v, places);
    rememberRecent({ type: cat, from: from, to: to, value: v });
  };

  /* ---------- Currency UI ---------- */
  window.convertCurrency = async function () {
    var from = val("fromCurrency"), to = val("toCurrency");
    var raw = val("currencyAmount");
    if (raw === "" || isNaN(Number(raw))) { toast("Enter a valid amount.", "error"); return; }

    var amount = Number(raw);
    var btn = document.querySelector('button[onclick="convertCurrency()"]');
    if (btn) btn.disabled = true;

    try {
      var r = await window.cxGetRate(from, to, true); // always ask for the freshest rate
      var result = amount * r.rate;

      $("currencyResultText").textContent = fmt(amount, 2) + " " + from + " = " + fmt(result, 2) + " " + to;
      $("exchangeRateText").textContent =
        "1 " + from + " = " + r.rate.toFixed(4) + " " + to +
        (r.source === "live"
          ? "  ·  live rate" + (r.updated ? ", updated " + timeText(r.updated) : "")
          : "  ·  offline estimate (could not reach rate service)");
      $("currencyResult").style.display = "block";

      saveHistory({ type: "currency", from: from, to: to, input: amount, result: result });
      rememberRecent({ type: "currency", from: from, to: to, value: amount });
    } catch (e) {
      toast("Could not get an exchange rate. Check your connection.", "error");
    } finally {
      if (btn) btn.disabled = false;
    }
  };

  /* ---------- Live rates panel ---------- */
  var CURRENCIES = [["INR", "🇮🇳"], ["USD", "🇺🇸"], ["EUR", "🇪🇺"], ["GBP", "🇬🇧"],
                    ["JPY", "🇯🇵"], ["AUD", "🇦🇺"], ["CAD", "🇨🇦"]];

  function timeText(d) {
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }

  function fmtRate(x) {
    if (x >= 100) return x.toLocaleString("en-US", { maximumFractionDigits: 2 });
    return x.toLocaleString("en-US", { minimumFractionDigits: x >= 1 ? 2 : 4, maximumFractionDigits: 4 });
  }

  function buildRatesPanel() {
    var host = $("currencyConverter");
    var panel = document.createElement("div");
    panel.className = "rates-panel";
    panel.innerHTML =
      '<div class="rates-head">' +
        '<div><h3>Live exchange rates</h3><p class="rates-meta" id="ratesMeta">Loading...</p></div>' +
        '<div class="rates-controls">' +
          '<select id="ratesBase" aria-label="Base currency"></select>' +
          '<button type="button" class="btn btn-secondary" id="ratesRefresh">↻ Refresh</button>' +
        '</div>' +
      '</div>' +
      '<div class="rates-grid" id="ratesGrid"></div>';
    host.appendChild(panel);

    var baseSel = $("ratesBase"), meta = $("ratesMeta"), grid = $("ratesGrid"), refresh = $("ratesRefresh");

    CURRENCIES.forEach(function (c) {
      var o = document.createElement("option");
      o.value = c[0];
      o.textContent = c[1] + " " + c[0];
      baseSel.appendChild(o);
    });
    baseSel.value = val("fromCurrency");

    async function load(force) {
      var base = baseSel.value;
      refresh.disabled = true;
      meta.textContent = "Loading...";
      try {
        var t = await window.cxGetRates(base, force);
        grid.innerHTML = "";
        CURRENCIES.forEach(function (c) {
          if (c[0] === base || t.rates[c[0]] == null) return;
          var chip = document.createElement("button");
          chip.type = "button";
          chip.className = "rate-chip";
          chip.title = "Convert " + base + " to " + c[0];
          var code = document.createElement("span");
          code.className = "rate-code";
          code.textContent = c[1] + " " + c[0];
          var num = document.createElement("span");
          num.className = "rate-num";
          num.textContent = fmtRate(t.rates[c[0]]);
          chip.appendChild(code);
          chip.appendChild(num);
          chip.addEventListener("click", function () {
            $("fromCurrency").value = base;
            $("toCurrency").value = c[0];
            $("currencyAmount").focus();
          });
          grid.appendChild(chip);
        });
        meta.textContent = t.source === "live"
          ? "1 " + base + " in each currency  ·  live, updated " + (t.updated ? timeText(t.updated) : "just now")
          : "Offline estimate (could not reach the rate service). Rates may be out of date.";
      } catch (e) {
        meta.textContent = "Could not load rates. Check your connection.";
      } finally {
        refresh.disabled = false;
      }
    }

    baseSel.addEventListener("change", function () { load(false); });
    refresh.addEventListener("click", function () { load(true); });
    $("fromCurrency").addEventListener("change", function () {
      baseSel.value = val("fromCurrency");
      load(false);
    });

    // keep rates fresh while the page is open and visible
    setInterval(function () {
      if (!document.hidden && $("currencyConverter").style.display !== "none") load(true);
    }, 5 * 60 * 1000);

    load(false);
  }

  /* ---------- Copy & favorites ---------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy") ? resolve() : reject(); } catch (e) { reject(e); }
      ta.remove();
    });
  }

  function doCopy(id) {
    copyText($(id).textContent.trim())
      .then(function () { toast("Copied to clipboard."); })
      .catch(function () { toast("Copy failed.", "error"); });
  }
  window.copyResult = function () { doCopy("resultText"); };
  window.copyCurrencyResult = function () { doCopy("currencyResultText"); };

  function saveFav(type, from, to) {
    post("save_favorite.php", { type: type, from: from, to: to }).then(function (res) {
      toast(res.message || (res.success ? "Saved." : "Could not save."), res.success ? undefined : "error");
    }).catch(function () { toast("Could not reach the server.", "error"); });
  }
  window.saveFavorite = function () { saveFav(val("category"), val("fromUnit"), val("toUnit")); };
  window.saveCurrencyFavorite = function () { saveFav("currency", val("fromCurrency"), val("toCurrency")); };

  function hasOption(sel, v) {
    return !!v && Array.prototype.some.call(sel.options, function (o) { return o.value === v; });
  }

  /* ---------- Convenience features ---------- */
  var RECENT_KEY = "convertx_recent";

  function applyPreset(type, from, to, value) {
    var hasValue = value !== null && value !== undefined && value !== "" && !isNaN(Number(value));
    if (type === "currency") {
      window.showCurrencyConverter();
      if (hasOption($("fromCurrency"), from)) $("fromCurrency").value = from;
      if (hasOption($("toCurrency"), to)) $("toCurrency").value = to;
      if (hasValue) $("currencyAmount").value = value;
      $("fromCurrency").dispatchEvent(new Event("change", { bubbles: true })); // sync the live-rates panel
      return true;
    }
    if (UNITS[type]) {
      window.showUnitConverter();
      $("category").value = type;
      fillUnits(type, from, to);
      $("unitResult").style.display = "none";
      if (hasValue) $("inputValue").value = value;
      return true;
    }
    return false;
  }

  function rememberRecent(item) {
    var list = readList(RECENT_KEY).filter(function (x) {
      return !(x.type === item.type && x.from === item.from && x.to === item.to && x.value === item.value);
    });
    list.unshift(item);
    writeList(RECENT_KEY, list.slice(0, 6));
    renderRecent();
  }

  function renderRecent() {
    var bar = $("recentBar");
    if (!bar) return;
    var list = readList(RECENT_KEY);
    bar.innerHTML = "";
    bar.hidden = !list.length;
    if (!list.length) return;

    var label = document.createElement("span");
    label.className = "recent-label";
    label.textContent = "Recent";
    bar.appendChild(label);

    list.forEach(function (it) {
      var chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip";
      chip.textContent = fmt(Number(it.value), 4) + " " + it.from + " → " + it.to;
      chip.addEventListener("click", function () {
        applyPreset(it.type, it.from, it.to, it.value);
        if (it.type === "currency") window.convertCurrency(); else window.convertUnit();
      });
      bar.appendChild(chip);
    });
  }

  // table of the same value in every unit of the category
  function renderAllUnits(cat, from, to, v, places) {
    var body = $("allUnitsBody");
    if (!body) return;
    body.innerHTML = "";
    Object.keys(UNITS[cat]).forEach(function (name) {
      var tr = document.createElement("tr");
      if (name === to) tr.className = "is-target";
      var a = document.createElement("td");
      a.textContent = name;
      var b = document.createElement("td");
      b.textContent = fmt(calc(cat, from, name, v), places);
      tr.appendChild(a);
      tr.appendChild(b);
      body.appendChild(tr);
    });
  }

  function shareLink(params, text) {
    var u = new URL(location.pathname, location.origin);
    Object.keys(params).forEach(function (k) { u.searchParams.set(k, params[k]); });
    if (navigator.share) {
      navigator.share({ title: "ConvertX", text: text, url: u.href }).catch(function () {});
    } else {
      copyText(u.href).then(function () { toast("Link copied."); }).catch(function () { toast("Copy failed.", "error"); });
    }
  }

  function addShareButton(copyBtnSelector, getArgs) {
    var anchor = document.querySelector(copyBtnSelector);
    if (!anchor) return;
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn-secondary";
    b.textContent = "🔗 Share";
    b.addEventListener("click", function () { var a = getArgs(); shareLink(a[0], a[1]); });
    anchor.parentNode.appendChild(b);
  }

  function buildExtras() {
    // recent conversions bar under the tabs
    var tabs = document.querySelector(".converter-tabs");
    var bar = document.createElement("div");
    bar.id = "recentBar";
    bar.className = "recent-bar";
    bar.hidden = true;
    tabs.parentNode.insertBefore(bar, tabs.nextSibling);
    renderRecent();

    // "show in all units" table inside the unit result box
    var det = document.createElement("details");
    det.className = "all-units";
    det.innerHTML = '<summary>Show in all units</summary>' +
      '<div class="table-container"><table><tbody id="allUnitsBody"></tbody></table></div>';
    $("unitResult").appendChild(det);

    addShareButton('button[onclick="copyResult()"]', function () {
      return [{ type: val("category"), from: val("fromUnit"), to: val("toUnit"), value: val("inputValue") },
              $("resultText").textContent];
    });
    addShareButton('button[onclick="copyCurrencyResult()"]', function () {
      return [{ type: "currency", from: val("fromCurrency"), to: val("toCurrency"), value: val("currencyAmount") },
              $("currencyResultText").textContent];
    });
  }

  /* ---------- Start-up: build lists, apply ?type=&from=&to=&value= ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    var cat = $("category");
    fillUnits(cat.value);
    buildRatesPanel();

    cat.addEventListener("change", function () {
      fillUnits(cat.value);
      $("unitResult").style.display = "none";
    });

    ["inputValue", "currencyAmount"].forEach(function (id) {
      $(id).addEventListener("keydown", function (e) {
        if (e.key === "Enter") (id === "inputValue" ? window.convertUnit : window.convertCurrency)();
      });
    });

    buildExtras();
    flushPending();
    window.addEventListener("online", flushPending);

    var q = new URLSearchParams(location.search);
    applyPreset(q.get("type"), q.get("from"), q.get("to"), q.get("value"));
  });
})();

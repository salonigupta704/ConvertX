/* ConvertX - voice.js  (converter.php only; load after converter.js and i18n.js)
 * Say e.g. "convert 5 kilometer to meter" or "100 dollar to rupee".
 * It fills the existing form and calls your existing convertUnit() /
 * convertCurrency(), so history/favorites keep working unchanged.
 */
(function () {
  "use strict";

  /* ---------- 1. what people can say ---------- */
  // [category, name that must match an option in #fromUnit/#toUnit, spoken aliases]
  var UNITS = [
    ["length", "kilometer", ["kilometre", "kilometer", "km", "किलोमीटर", "কিলোমিটার", "কিলোমিটাৰ", "കിലോമീറ്റർ"]],
    ["length", "meter", ["metre", "meter", "मीटर", "মিটার", "মিটাৰ", "മീറ്റർ"]],
    ["length", "centimeter", ["centimetre", "centimeter", "cm", "सेंटीमीटर", "সেন্টিমিটার"]],
    ["length", "millimeter", ["millimetre", "millimeter", "mm", "मिलीमीटर"]],
    ["length", "mile", ["mile", "मील", "মাইল"]],
    ["length", "foot", ["foot", "feet", "ft", "फुट", "ফুট"]],
    ["length", "inch", ["inch", "inches", "इंच", "ইঞ্চি"]],
    ["length", "yard", ["yard", "यार्ड"]],
    ["weight", "kilogram", ["kilogram", "kilo", "kg", "किलोग्राम", "किलो", "কেজি", "কিলোগ্রাম"]],
    ["weight", "gram", ["gram", "ग्राम", "গ্রাম"]],
    ["weight", "milligram", ["milligram", "mg", "मिलीग्राम"]],
    ["weight", "pound", ["pound", "lb", "lbs", "पाउंड"]],
    ["weight", "ounce", ["ounce", "oz", "औंस"]],
    ["weight", "ton", ["tonne", "ton", "टन"]],
    ["temperature", "celsius", ["celsius", "centigrade", "सेल्सियस", "সেলসিয়াস"]],
    ["temperature", "fahrenheit", ["fahrenheit", "फारेनहाइट", "ফারেনহাইট"]],
    ["temperature", "kelvin", ["kelvin", "केल्विन"]],
    ["area", "square meter", ["square meter", "square metre", "sq m", "वर्ग मीटर"]],
    ["area", "square kilometer", ["square kilometer", "square kilometre", "वर्ग किलोमीटर"]],
    ["area", "hectare", ["hectare", "हेक्टेयर"]],
    ["area", "acre", ["acre", "एकड़"]],
    ["area", "square foot", ["square foot", "square feet", "sq ft", "वर्ग फुट"]],
    ["volume", "liter", ["litre", "liter", "लीटर", "লিটার"]],
    ["volume", "milliliter", ["millilitre", "milliliter", "ml", "मिलीलीटर"]],
    ["volume", "gallon", ["gallon", "गैलन"]],
    ["speed", "kilometer per hour", ["kilometer per hour", "kilometre per hour", "km/h", "kmph", "किलोमीटर प्रति घंटा"]],
    ["speed", "mile per hour", ["mile per hour", "miles per hour", "mph"]],
    ["speed", "meter per second", ["meter per second", "metre per second", "m/s"]],
    ["speed", "knot", ["knot"]],
    ["time", "second", ["second", "सेकंड", "সেকেন্ড"]],
    ["time", "minute", ["minute", "मिनट", "মিনিট"]],
    ["time", "hour", ["hour", "घंटा", "घंटे", "ঘণ্টা"]],
    ["time", "day", ["day", "दिन", "দিন"]],
    ["time", "week", ["week", "सप्ताह", "हफ्ता"]],
    ["time", "month", ["month", "महीना", "महीने"]],
    ["time", "year", ["year", "साल", "वर्ष"]],
    ["data", "byte", ["byte"]],
    ["data", "kilobyte", ["kilobyte", "kb"]],
    ["data", "megabyte", ["megabyte", "mb"]],
    ["data", "gigabyte", ["gigabyte", "gb"]],
    ["data", "terabyte", ["terabyte", "tb"]],
    ["data", "bit", ["bit"]]
  ];
  var CURRENCIES = [
    ["INR", ["rupee", "inr", "रुपया", "रुपये", "রুপি", "টাকা"]],
    ["USD", ["dollar", "usd", "us dollar", "डॉलर", "ডলার"]],
    ["EUR", ["euro", "eur", "यूरो"]],
    ["GBP", ["british pound", "pound sterling", "gbp", "sterling"]],
    ["JPY", ["yen", "jpy", "येन"]],
    ["AUD", ["australian dollar", "aud"]],
    ["CAD", ["canadian dollar", "cad"]]
  ];

  var WORDS = { zero:0, one:1, two:2, three:3, four:4, five:5, six:6, seven:7, eight:8, nine:9, ten:10,
    eleven:11, twelve:12, thirteen:13, fourteen:14, fifteen:15, sixteen:16, seventeen:17, eighteen:18,
    nineteen:19, twenty:20, thirty:30, forty:40, fifty:50, sixty:60, seventy:70, eighty:80, ninety:90 };

  /* ---------- 2. parsing ---------- */
  function asciiDigits(s) {
    var starts = [0x0966, 0x09E6, 0x0A66, 0x0AE6, 0x0D66]; // Devanagari, Bengali/Assamese, Gurmukhi, Gujarati, Malayalam
    return s.replace(/[\u0966-\u096F\u09E6-\u09EF\u0A66-\u0A6F\u0AE6-\u0AEF\u0D66-\u0D6F]/g, function (ch) {
      var c = ch.charCodeAt(0);
      for (var i = 0; i < starts.length; i++) if (c >= starts[i] && c <= starts[i] + 9) return String(c - starts[i]);
      return ch;
    });
  }

  function findNumber(text) {
    var m = text.replace(/(\d),(\d)/g, "$1$2").match(/-?\d+(\.\d+)?/);
    if (m) return parseFloat(m[0]);
    var total = 0, cur = 0, seen = false;
    text.split(/\s+/).forEach(function (w) {
      if (w in WORDS) { cur += WORDS[w]; seen = true; }
      else if (w === "hundred") { cur = (cur || 1) * 100; seen = true; }
      else if (w === "thousand") { total += (cur || 1) * 1000; cur = 0; seen = true; }
    });
    return seen ? total + cur : null;
  }

  function isLatin(s) { return /^[\x00-\x7F]+$/.test(s); }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&"); }

  function findMentions(text, list, kind) {
    var hits = [];
    list.forEach(function (row) {
      var aliases = kind === "unit" ? row[2] : row[1];
      aliases.forEach(function (a) {
        var latin = isLatin(a);
        var re = latin
          ? new RegExp("(^|[^a-z])" + esc(a) + "(s|es)?(?![a-z])", "g")
          : new RegExp(esc(a), "g");
        var m;
        while ((m = re.exec(text))) {
          var start = m.index + (latin ? m[1].length : 0);
          hits.push({ row: row, start: start, end: m.index + m[0].length });
        }
      });
    });
    return hits;
  }

  function pickNonOverlapping(hits) {
    hits.sort(function (a, b) { return (b.end - b.start) - (a.end - a.start); });
    var kept = [];
    hits.forEach(function (h) {
      if (!kept.some(function (k) { return h.start < k.end && h.end > k.start; })) kept.push(h);
    });
    return kept.sort(function (a, b) { return a.start - b.start; });
  }

  function parse(raw) {
    var text = asciiDigits(raw.toLowerCase());
    var value = findNumber(text);
    var cur = pickNonOverlapping(findMentions(text, CURRENCIES, "cur"));
    if (cur.length >= 2) {
      return { mode: "currency", value: value, from: cur[0].row[0], to: cur[1].row[0] };
    }
    var units = pickNonOverlapping(findMentions(text, UNITS, "unit"));
    if (units.length >= 2) {
      return { mode: "unit", value: value, cat: units[0].row[0], from: units[0].row[1], to: units[1].row[1] };
    }
    return null;
  }

  /* ---------- 3. driving the existing page ---------- */
  function norm(s) {
    return s.toLowerCase().replace(/\(.*?\)/g, " ").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  }

  function selectOption(sel, canonical) {
    var best = null, score = 0;
    Array.prototype.forEach.call(sel.options, function (o) {
      [norm(o.text), norm(o.value)].forEach(function (v) {
        var s = 0;
        if (v === canonical || v === canonical + "s") s = 3;
        else if (new RegExp("(^| )" + canonical + "( |$)").test(v)) s = 1;
        if (s > score) { score = s; best = o; }
      });
    });
    if (!best) return false;
    sel.value = best.value;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }

  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  async function readResult(boxId, textId, before) {
    for (var i = 0; i < 20; i++) {
      await wait(200);
      var box = document.getElementById(boxId), el = document.getElementById(textId);
      if (box && el && box.style.display !== "none" && el.textContent.trim() && el.textContent !== before) break;
    }
    return document.getElementById(textId).textContent.trim();
  }

  async function run(cmd) {
    if (cmd.value === null || isNaN(cmd.value)) { showStatus(MSG.noNumber); return; }
    if (cmd.mode === "currency") {
      if (window.showCurrencyConverter) window.showCurrencyConverter();
      document.getElementById("fromCurrency").value = cmd.from;
      document.getElementById("toCurrency").value = cmd.to;
      document.getElementById("currencyAmount").value = cmd.value;
      var beforeC = document.getElementById("currencyResultText").textContent;
      window.convertCurrency();
      var rc = await readResult("currencyResult", "currencyResultText", beforeC);
      showStatus("✔ " + rc);
      speak(rc);
      return;
    }
    if (window.showUnitConverter) window.showUnitConverter();
    var cat = document.getElementById("category");
    cat.value = cmd.cat;
    cat.dispatchEvent(new Event("change", { bubbles: true }));
    await wait(250); // let converter.js refill the unit lists
    var okFrom = selectOption(document.getElementById("fromUnit"), cmd.from);
    var okTo = selectOption(document.getElementById("toUnit"), cmd.to);
    if (!okFrom || !okTo) { showStatus(MSG.noUnit); return; }
    document.getElementById("inputValue").value = cmd.value;
    var before = document.getElementById("resultText").textContent;
    window.convertUnit();
    var r = await readResult("unitResult", "resultText", before);
    showStatus("✔ " + r);
    speak(r);
  }

  /* ---------- 4. speech output ---------- */
  function I18N() {
    return window.ConvertXI18n || { t: function (k) { return k; }, speechCode: function () { return "en-IN"; } };
  }

  function speak(text) {
    var box = document.getElementById("voiceReadAloud");
    if (!box || !box.checked || !("speechSynthesis" in window)) return;
    var u = new SpeechSynthesisUtterance(text.replace(/=/g, " equals "));
    var lang = I18N().speechCode();
    u.lang = lang;
    var base = lang.split("-")[0];
    var has = speechSynthesis.getVoices().some(function (v) { return v.lang.toLowerCase().indexOf(base) === 0; });
    if (!has) showStatus(text + "  (" + MSG.noVoice + ")");
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  /* ---------- 5. UI ---------- */
  var MSG = {
    noNumber: "I couldn't hear a number. Try: \"convert 5 kilometer to meter\".",
    noUnit: "I couldn't match those units to the lists on this page.",
    noMatch: "I couldn't find two units or two currencies in: ",
    noVoice: "no voice installed for this language on this device",
    unsupported: "Voice input is not supported in this browser. Use Chrome or Edge."
  };

  var statusEl, btn, rec, listening = false;

  function showStatus(t) {
    if (!statusEl) return;
    statusEl.textContent = t;
    statusEl.style.display = t ? "block" : "none";
  }

  function label() { return "🎤 " + (listening ? I18N().t("listening") : I18N().t("voice")); }

  function build() {
    var wrap = document.createElement("div");
    wrap.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:50;display:flex;flex-direction:column;align-items:flex-end;gap:8px;max-width:min(92vw,340px);";
    statusEl = document.createElement("div");
    statusEl.setAttribute("aria-live", "polite");
    statusEl.style.cssText = "background:#111827;color:#fff;padding:8px 12px;border-radius:10px;font-size:14px;display:none;";
    var row = document.createElement("label");
    row.style.cssText = "background:var(--surface);color:var(--text);border:1px solid var(--border);border-radius:10px;padding:6px 10px;font-size:13px;display:flex;gap:6px;align-items:center;";
    row.innerHTML = '<input type="checkbox" id="voiceReadAloud" checked> 🔊 Read result aloud';
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-primary";
    btn.style.cssText = "margin:0;border-radius:999px;";
    btn.textContent = label();
    btn.addEventListener("click", toggle);
    wrap.appendChild(statusEl);
    wrap.appendChild(row);
    wrap.appendChild(btn);
    document.body.appendChild(wrap);
  }

  function toggle() {
    if (listening) { rec.stop(); return; }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { showStatus(MSG.unsupported); return; }
    rec = new SR();
    rec.lang = I18N().speechCode();
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    rec.onstart = function () { listening = true; btn.classList.add("listening"); btn.textContent = label(); showStatus(""); };
    rec.onend = function () { listening = false; btn.classList.remove("listening"); btn.textContent = label(); };
    rec.onerror = function (e) {
      showStatus("Mic error: " + e.error + (e.error === "not-allowed" ? " (allow microphone access, and use http://localhost or https)" : ""));
    };
    rec.onresult = function (e) {
      var alts = Array.prototype.map.call(e.results[0], function (a) { return a.transcript; });
      var cmd = null, said = alts[0];
      for (var i = 0; i < alts.length && !cmd; i++) cmd = parse(alts[i]);
      showStatus("“" + said + "”");
      if (cmd) run(cmd); else showStatus(MSG.noMatch + said);
    };
    rec.start();
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!document.getElementById("unitConverter")) return;
    build();
    window.addEventListener("convertx:lang", function () { btn.textContent = label(); });
    if (window.speechSynthesis) speechSynthesis.getVoices(); // warm up voice list
  });
})();

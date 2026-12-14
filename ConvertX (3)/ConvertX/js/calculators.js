/* ConvertX - calculators.js  (calculators.php)
 * EMI, BMI, Age and Discount. Pure maths functions are at the top and are
 * exposed as window.cxTools so they can be tested without a page. */
(function () {
  "use strict";

  /* ================= Pure maths ================= */

  // Monthly instalment, totals and a yearly schedule.
  function emi(principal, annualRatePct, months) {
    var n = Math.round(months);
    var r = annualRatePct / 1200;
    var m = r === 0 ? principal / n
      : principal * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);

    var schedule = [];
    var balance = principal, yearPrincipal = 0, yearInterest = 0;
    for (var i = 1; i <= n; i++) {
      var interest = balance * r;
      var paid = Math.min(m - interest, balance);
      balance = Math.max(balance - paid, 0);
      yearPrincipal += paid;
      yearInterest += interest;
      if (i % 12 === 0 || i === n) {
        schedule.push({
          year: Math.ceil(i / 12),
          principal: yearPrincipal,
          interest: yearInterest,
          balance: balance < 0.005 ? 0 : balance
        });
        yearPrincipal = 0;
        yearInterest = 0;
      }
    }
    return { monthly: m, total: m * n, interest: m * n - principal, months: n, schedule: schedule };
  }

  function bmiCategory(b) {
    if (b < 18.5) return "Underweight";
    if (b < 25) return "Normal";
    if (b < 30) return "Overweight";
    return "Obese";
  }

  // heightM in metres, weightKg in kilograms
  function bmi(heightM, weightKg) {
    var v = weightKg / (heightM * heightM);
    return {
      value: v,
      category: bmiCategory(v),
      minKg: 18.5 * heightM * heightM,
      maxKg: 24.9 * heightM * heightM
    };
  }

  function daysInMonth(year, month1) { return new Date(year, month1, 0).getDate(); }

  // dob / on: {y, m (1-12), d}
  function age(dob, on) {
    var onU0 = Date.UTC(on.y, on.m - 1, on.d);
    // anchor = birth date moved forward N months, day clamped to the month's length
    function anchor(months) {
      var total = dob.m - 1 + months;
      var yy = dob.y + Math.floor(total / 12);
      var mm = ((total % 12) + 12) % 12;            // 0-11
      var dd = Math.min(dob.d, daysInMonth(yy, mm + 1));
      return Date.UTC(yy, mm, dd);
    }
    var months = (on.y - dob.y) * 12 + (on.m - dob.m);
    if (anchor(months) > onU0) months--;
    var y = Math.floor(months / 12), m = months % 12;
    var d = Math.round((onU0 - anchor(months)) / 86400000);

    var dobU = Date.UTC(dob.y, dob.m - 1, dob.d);
    var onU = Date.UTC(on.y, on.m - 1, on.d);

    var nextYear = on.y;
    var next = Date.UTC(nextYear, dob.m - 1, dob.d);
    if (next < onU) { nextYear++; next = Date.UTC(nextYear, dob.m - 1, dob.d); }

    return {
      years: y, months: m, days: d,
      totalDays: Math.round((onU - dobU) / 86400000),
      daysToBirthday: Math.round((next - onU) / 86400000),
      turning: nextYear - dob.y,
      nextDate: new Date(next),
      bornWeekday: new Date(dobU).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" })
    };
  }

  function discount(price, pct, taxPct) {
    var saved = price * pct / 100;
    var after = price - saved;
    var tax = after * taxPct / 100;
    return { saved: saved, tax: tax, final: after + tax };
  }

  function discountPercent(original, sale) {
    return { pct: (original - sale) / original * 100, saved: original - sale };
  }

  window.cxTools = { emi: emi, bmi: bmi, age: age, discount: discount, discountPercent: discountPercent };

  /* ================= Page wiring ================= */
  if (typeof document === "undefined" || !document.addEventListener) return;

  function $(id) { return document.getElementById(id); }
  function num(id) {
    var v = $(id).value;
    if (v === "") return null;
    v = Number(v);
    return isNaN(v) ? null : v;
  }
  function set(id, text) { $(id).textContent = text; }
  function dash(ids) { ids.forEach(function (id) { set(id, "-"); }); }

  function money(sym, x, decimals) {
    var locale = sym === "₹" ? "en-IN" : "en-US";
    return sym + x.toLocaleString(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }

  /* ---------- EMI ---------- */
  function runEmi() {
    var P = num("emiAmount"), rate = num("emiRate"), t = num("emiTenure");
    var months = t === null ? null : ($("emiTenureUnit").value === "years" ? t * 12 : t);
    var ids = ["emiMonthly", "emiInterest", "emiTotal"];

    if (P === null || P <= 0 || rate === null || rate < 0 || months === null || months < 1 || months > 600) {
      dash(ids);
      $("emiBar").style.width = "0";
      set("emiBarText", months > 600 ? "Loan period can be at most 50 years." : "");
      $("emiSchedule").innerHTML = "";
      return;
    }

    var sym = $("emiCurrency").value;
    var r = emi(P, rate, months);
    set("emiMonthly", money(sym, r.monthly, 0));
    set("emiInterest", money(sym, r.interest, 0));
    set("emiTotal", money(sym, r.total, 0));

    var principalShare = P / r.total * 100;
    $("emiBar").style.width = principalShare.toFixed(1) + "%";
    set("emiBarText", "Principal " + principalShare.toFixed(1) + "%  ·  Interest " + (100 - principalShare).toFixed(1) + "%");

    var body = $("emiSchedule");
    body.innerHTML = "";
    r.schedule.forEach(function (row) {
      var tr = document.createElement("tr");
      [String(row.year), money(sym, row.principal, 0), money(sym, row.interest, 0), money(sym, row.balance, 0)]
        .forEach(function (txt) {
          var td = document.createElement("td");
          td.textContent = txt;
          tr.appendChild(td);
        });
      body.appendChild(tr);
    });
  }

  /* ---------- BMI ---------- */
  function runBmi() {
    var metric = $("bmiUnit").value === "metric";
    $("bmiMetric").hidden = !metric;
    $("bmiImperial").hidden = metric;

    var h, w;
    if (metric) {
      var cm = num("bmiCm"), kg = num("bmiKg");
      h = cm === null ? null : cm / 100;
      w = kg;
    } else {
      var ft = num("bmiFt"), inch = num("bmiIn"), lb = num("bmiLb");
      h = ft === null && inch === null ? null : ((ft || 0) * 12 + (inch || 0)) * 0.0254;
      w = lb === null ? null : lb * 0.45359237;
    }

    var ids = ["bmiValue", "bmiCategory", "bmiRange"];
    if (h === null || w === null || h < 0.5 || h > 2.8 || w < 2 || w > 500) {
      dash(ids);
      $("bmiMarker").style.display = "none";
      return;
    }

    var r = bmi(h, w);
    set("bmiValue", r.value.toFixed(1));
    set("bmiCategory", r.category);
    set("bmiRange", metric
      ? r.minKg.toFixed(1) + " - " + r.maxKg.toFixed(1) + " kg"
      : (r.minKg / 0.45359237).toFixed(0) + " - " + (r.maxKg / 0.45359237).toFixed(0) + " lb");

    var pos = Math.max(0, Math.min(100, (r.value - 10) / 30 * 100));
    $("bmiMarker").style.display = "block";
    $("bmiMarker").style.left = pos + "%";
  }

  /* ---------- Age ---------- */
  function parseDate(id) {
    var v = $(id).value; // YYYY-MM-DD
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null;
    var p = v.split("-");
    return { y: Number(p[0]), m: Number(p[1]), d: Number(p[2]) };
  }

  function plural(n, word) { return n + " " + word + (n === 1 ? "" : "s"); }

  function runAge() {
    var dob = parseDate("ageDob"), on = parseDate("ageOn");
    var ids = ["ageYMD", "ageDays", "ageNext", "ageWeekday"];
    if (!dob || !on) { dash(ids); return; }
    if (Date.UTC(dob.y, dob.m - 1, dob.d) > Date.UTC(on.y, on.m - 1, on.d)) {
      dash(ids);
      set("ageYMD", "Birth date is after the chosen date");
      return;
    }
    var r = age(dob, on);
    set("ageYMD", plural(r.years, "year") + ", " + plural(r.months, "month") + ", " + plural(r.days, "day"));
    set("ageDays", r.totalDays.toLocaleString("en-US"));
    set("ageNext", r.daysToBirthday === 0
      ? "Today! 🎉"
      : plural(r.daysToBirthday, "day") + " (turning " + r.turning + ")");
    set("ageWeekday", r.bornWeekday);
  }

  /* ---------- Discount ---------- */
  function runDiscount() {
    var percentMode = $("discMode").value === "percent";
    $("discPriceMode").hidden = percentMode;
    $("discPercentMode").hidden = !percentMode;
    var sym = $("discCurrency").value;

    if (!percentMode) {
      var p = num("discPrice"), d = num("discPercent"), t = num("discTax");
      if (t === null) t = 0;
      if (p === null || p < 0 || d === null || d < 0 || d > 100 || t < 0) { dash(["discFinal", "discSave", "discTaxAmt"]); return; }
      var r = discount(p, d, t);
      set("discFinal", money(sym, r.final, 2));
      set("discSave", money(sym, r.saved, 2));
      set("discTaxAmt", money(sym, r.tax, 2));
    } else {
      var o = num("discOrig"), s = num("discSale");
      if (o === null || o <= 0 || s === null || s < 0) { dash(["discPct", "discSave2"]); return; }
      var q = discountPercent(o, s);
      set("discPct", (q.pct >= 0 ? q.pct.toFixed(2) + "% off" : Math.abs(q.pct).toFixed(2) + "% more expensive"));
      set("discSave2", money(sym, q.saved, 2));
    }
  }

  /* ---------- Tabs & start-up ---------- */
  var TABS = ["emi", "bmi", "age", "discount"];

  function showTab(name, updateHash) {
    if (TABS.indexOf(name) < 0) name = "emi";
    document.querySelectorAll(".calc-tabs .tab").forEach(function (b) {
      var on = b.getAttribute("data-tab") === name;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    TABS.forEach(function (t) { $("panel-" + t).hidden = t !== name; });
    if (updateHash && history.replaceState) history.replaceState(null, "", "#" + name);
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".calc-tabs .tab").forEach(function (b) {
      b.addEventListener("click", function () { showTab(b.getAttribute("data-tab"), true); });
    });

    var today = new Date();
    var iso = today.getFullYear() + "-" +
      String(today.getMonth() + 1).padStart(2, "0") + "-" +
      String(today.getDate()).padStart(2, "0");
    $("ageOn").value = iso;
    $("ageDob").max = iso;

    [["emi", runEmi, ["emiAmount", "emiCurrency", "emiRate", "emiTenure", "emiTenureUnit"]],
     ["bmi", runBmi, ["bmiUnit", "bmiCm", "bmiKg", "bmiFt", "bmiIn", "bmiLb"]],
     ["age", runAge, ["ageDob", "ageOn"]],
     ["discount", runDiscount, ["discMode", "discCurrency", "discPrice", "discPercent", "discTax", "discOrig", "discSale"]]
    ].forEach(function (g) {
      g[2].forEach(function (id) {
        $(id).addEventListener("input", g[1]);
        $(id).addEventListener("change", g[1]);
      });
      g[1]();
    });

    showTab((location.hash || "").replace("#", ""), false);
  });
})();

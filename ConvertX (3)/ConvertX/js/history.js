/* ConvertX - history.js  (history.php) */
(function () {
  "use strict";

  var LABEL = {
    length: "Length", weight: "Weight", temperature: "Temperature", area: "Area",
    volume: "Volume", speed: "Speed", time: "Time", data: "Digital Data", currency: "Currency"
  };

  var rows = [];
  var body, searchBox, filterBox;

  function toast(msg, type) { if (window.cxToast) window.cxToast(msg, type); }

  function num(n, max) {
    var v = Number(n);
    return isNaN(v) ? String(n) : v.toLocaleString("en-US", { maximumFractionDigits: max });
  }

  function formatDate(s) {
    var d = new Date(String(s).replace(" ", "T"));
    return isNaN(d) ? String(s) : d.toLocaleString(undefined, {
      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
    });
  }

  function cell(tr, text) {
    var td = document.createElement("td");
    td.textContent = text;
    tr.appendChild(td);
    return td;
  }

  function oneRow(text, className) {
    body.innerHTML = "";
    var tr = document.createElement("tr");
    var td = document.createElement("td");
    td.colSpan = 5;
    td.style.textAlign = "center";
    if (className) td.className = className;
    td.textContent = text;
    tr.appendChild(td);
    body.appendChild(tr);
  }

  function stats() {
    var cur = rows.filter(function (r) { return r.conversion_type === "currency"; }).length;
    document.getElementById("totalConversions").textContent = rows.length;
    document.getElementById("currencyConversions").textContent = cur;
    document.getElementById("unitConversions").textContent = rows.length - cur;
  }

  function filteredRows() {
    var q = searchBox.value.trim().toLowerCase();
    var cat = filterBox.value;
    return rows.filter(function (r) {
      if (cat !== "all" && r.conversion_type !== cat) return false;
      return !q || (r.from_unit + " " + r.to_unit + " " + (LABEL[r.conversion_type] || r.conversion_type))
        .toLowerCase().indexOf(q) >= 0;
    });
  }

  function csvCell(v) { return '"' + String(v).replace(/"/g, '""') + '"'; }

  function exportCsv() {
    var list = filteredRows();
    if (!list.length) { toast("Nothing to export."); return; }
    var lines = [["Type", "From", "To", "Input", "Result", "Date"].map(csvCell).join(",")];
    list.forEach(function (r) {
      lines.push([LABEL[r.conversion_type] || r.conversion_type, r.from_unit, r.to_unit,
                  r.input_value, r.result_value, r.created_at].map(csvCell).join(","));
    });
    var blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "convertx-history.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    toast("Exported " + list.length + " rows.");
  }

  function render() {
    stats();
    var list = filteredRows();

    if (!rows.length) { oneRow("No conversions yet. Make one on the converter page."); return; }
    if (!list.length) { oneRow("No conversions match your filters."); return; }

    body.innerHTML = "";
    list.forEach(function (r) {
      var tr = document.createElement("tr");

      var typeTd = document.createElement("td");
      var pill = document.createElement("span");
      pill.className = "type-pill";
      pill.textContent = LABEL[r.conversion_type] || r.conversion_type;
      typeTd.appendChild(pill);
      tr.appendChild(typeTd);

      var places = r.conversion_type === "currency" ? 2 : 8;
      cell(tr, num(r.input_value, places) + " " + r.from_unit + " → " + r.to_unit);
      cell(tr, num(r.result_value, places) + " " + r.to_unit);
      cell(tr, formatDate(r.created_at));

      var actionTd = document.createElement("td");
      var a = document.createElement("a");
      a.className = "btn btn-secondary";
      a.textContent = "Use again";
      a.href = "converter.php?type=" + encodeURIComponent(r.conversion_type) +
        "&from=" + encodeURIComponent(r.from_unit) +
        "&to=" + encodeURIComponent(r.to_unit) +
        "&value=" + encodeURIComponent(Number(r.input_value));
      actionTd.appendChild(a);
      tr.appendChild(actionTd);

      body.appendChild(tr);
    });
  }

  async function load() {
    try {
      var res = await fetch("get_history.php", { cache: "no-store" });
      var text = await res.text();
      var json;
      try { json = JSON.parse(text); }
      catch (e) {
        oneRow("get_history.php did not return valid JSON: " + text.slice(0, 200), "error-state");
        return;
      }
      if (!json.success) { oneRow(json.message || "Could not load history.", "error-state"); return; }
      rows = json.data || [];
      render();
    } catch (e) {
      oneRow("Could not reach the server. Is Apache running? (" + e.message + ")", "error-state");
    }
  }

  window.clearHistory = function () {
    if (!rows.length) { toast("History is already empty."); return; }
    if (!confirm("Delete all conversion history? This cannot be undone.")) return;
    fetch("clear_history.php", { method: "POST" })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        toast(r.message || "Cleared.", r.success ? undefined : "error");
        load();
      })
      .catch(function () { toast("Could not clear history.", "error"); });
  };

  document.addEventListener("DOMContentLoaded", function () {
    body = document.getElementById("historyTable");
    searchBox = document.getElementById("historySearch");
    filterBox = document.getElementById("historyFilter");
    searchBox.addEventListener("input", render);
    filterBox.addEventListener("change", render);

    var clearBtn = document.querySelector('button[onclick="clearHistory()"]');
    if (clearBtn) {
      var wrap = document.createElement("div");
      wrap.className = "toolbar-actions";
      var exp = document.createElement("button");
      exp.type = "button";
      exp.className = "btn btn-secondary";
      exp.textContent = "⬇ Export CSV";
      exp.addEventListener("click", exportCsv);
      var prt = document.createElement("button");
      prt.type = "button";
      prt.className = "btn btn-secondary";
      prt.textContent = "🖨 Print";
      prt.addEventListener("click", function () { window.print(); });
      clearBtn.parentNode.insertBefore(wrap, clearBtn);
      wrap.appendChild(exp);
      wrap.appendChild(prt);
      wrap.appendChild(clearBtn);
    }

    load();
  });
})();

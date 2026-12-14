/* ConvertX - home.js  (index.php)
 * Replaces the hard-coded rupee preview with a live rate when one can be fetched.
 * If the rate service is unreachable, the static preview stays as it is. */
document.addEventListener("DOMContentLoaded", function () {
  var rows = document.querySelectorAll(".preview-row");
  if (rows.length < 2 || typeof window.cxGetRate !== "function") return;

  var out = rows[1].querySelectorAll(".preview-value")[1];
  if (!out) return;

  window.cxGetRate("INR", "USD").then(function (r) {
    if (r.source !== "live") return;
    out.textContent = "$ " + (10000 * r.rate).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }).catch(function () { /* keep the static value */ });
});

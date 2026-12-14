/* ConvertX - favorites.js  (favorites.php) */
(function () {
  "use strict";

  var CATEGORY = {
    length: ["📏", "Length"], weight: ["⚖️", "Weight"], temperature: ["🌡️", "Temperature"],
    area: ["◻️", "Area"], volume: ["🧪", "Volume"], speed: ["⚡", "Speed"],
    time: ["⏱️", "Time"], data: ["💾", "Digital Data"], currency: ["💰", "Currency"]
  };

  var items = [];
  var box, searchBox, counter;

  function toast(msg, type) { if (window.cxToast) window.cxToast(msg, type); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function message(cls, text) {
    box.innerHTML = "";
    box.appendChild(el("div", cls, text));
  }

  function formatDate(s) {
    var d = new Date(String(s).replace(" ", "T"));
    return isNaN(d) ? "" : d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }

  function useLink(f) {
    return "converter.php?type=" + encodeURIComponent(f.conversion_type) +
      "&from=" + encodeURIComponent(f.from_unit) +
      "&to=" + encodeURIComponent(f.to_unit);
  }

  function render() {
    counter.textContent = items.length;
    var q = searchBox.value.trim().toLowerCase();
    var list = items.filter(function (f) {
      var label = (CATEGORY[f.conversion_type] || ["", f.conversion_type])[1];
      return !q || (f.from_unit + " " + f.to_unit + " " + label).toLowerCase().indexOf(q) >= 0;
    });

    if (!items.length) { message("empty-state", "No favorites yet. Save one with ⭐ on the converter page."); return; }
    if (!list.length) { message("empty-state", "No favorites match your search."); return; }

    box.innerHTML = "";
    list.forEach(function (f) {
      var cat = CATEGORY[f.conversion_type] || ["🔁", f.conversion_type];
      var card = el("div", "fav-card");
      card.appendChild(el("div", "fav-type", cat[0] + " " + cat[1]));

      var pair = el("div", "fav-pair");
      pair.appendChild(document.createTextNode(f.from_unit));
      pair.appendChild(el("span", "", "→"));
      pair.appendChild(document.createTextNode(f.to_unit));
      card.appendChild(pair);

      var d = formatDate(f.created_at);
      if (d) card.appendChild(el("div", "fav-date", "Saved " + d));

      var actions = el("div", "fav-actions");
      var use = el("a", "btn btn-primary", "Use");
      use.href = useLink(f);
      var rm = el("button", "btn btn-secondary", "Remove");
      rm.type = "button";
      rm.addEventListener("click", function () { removeOne(f.id); });
      actions.appendChild(use);
      actions.appendChild(rm);
      card.appendChild(actions);

      box.appendChild(card);
    });
  }

  async function load() {
    try {
      var res = await fetch("get_favorite.php", { cache: "no-store" });
      var text = await res.text();
      var json;
      try { json = JSON.parse(text); }
      catch (e) {
        message("error-state",
          "get_favorite.php did not return valid JSON.\n" +
          "Common causes: a blank line or space before <?php, a PHP warning, or the wrong database port in config.php.\n\n" +
          "Server said: " + text.slice(0, 300));
        return;
      }
      if (!json.success) {
        message("error-state", (json.message || "Could not load favorites.") + (json.error ? "\n" + json.error : ""));
        return;
      }
      items = json.data || [];
      render();
    } catch (e) {
      message("error-state", "Could not reach the server. Is Apache running? (" + e.message + ")");
    }
  }

  function api(url, body) {
    return fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body || ""
    }).then(function (r) { return r.json(); });
  }

  function removeOne(id) {
    api("delete_favorite.php", "id=" + encodeURIComponent(id)).then(function (r) {
      toast(r.message || "Removed.", r.success ? undefined : "error");
      load();
    }).catch(function () { toast("Could not remove favorite.", "error"); });
  }

  window.clearFavorites = function () {
    if (!items.length) { toast("Nothing to clear."); return; }
    if (!confirm("Remove all favorites? This cannot be undone.")) return;
    api("clear_favorite.php").then(function (r) {
      toast(r.message || "Cleared.", r.success ? undefined : "error");
      load();
    }).catch(function () { toast("Could not clear favorites.", "error"); });
  };

  document.addEventListener("DOMContentLoaded", function () {
    box = document.getElementById("favoritesContainer");
    searchBox = document.getElementById("favoriteSearch");
    counter = document.getElementById("totalFavorites");
    searchBox.addEventListener("input", render);
    load();
  });
})();

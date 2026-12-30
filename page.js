/* APR's fixed page: finds APR's address of the moment (address.json), shows whether it answers, and offers the app. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var each = function (sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); };
  var ua = navigator.userAgent || "";
  var isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var page = location.host + location.pathname.replace(/index\.html$/, "");
  $("page-addr").textContent = page;
  if (isIOS) {
    $("notice-ios").hidden = false;
    $("dl").hidden = true;
    $("open-web").className = "btn btn-primary btn-lg open-web";
    $("open-web").textContent = "Open APR in Safari";
  } else if (!/Android/i.test(ua)) $("notice-desktop").hidden = false;

  $("copy-addr").addEventListener("click", function () {
    var b = this;
    navigator.clipboard.writeText("https://" + page).then(function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1800); }, function () {});
  });
  $("dl").addEventListener("click", function () { $("started").hidden = false; });

  function get(name) { return fetch(name + "?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }); }
  function status(kind, text) { $("status").className = "status " + kind; $("status").textContent = text; }
  function ready(url) {
    each(".open-web", function (a) { if (url) { a.href = url + "/"; a.removeAttribute("aria-disabled"); } else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); } });
  }
  function check() {
    get("address.json").then(function (a) {
      if (!a || !/^https:\/\/[a-z0-9.-]+$/.test(a.url || "")) throw new Error("no address");
      return new Promise(function (ok, no) {                        // a picture is the one thing a page may ask another site for
        var img = new Image(), late = setTimeout(no, 12000);
        img.onload = function () { clearTimeout(late); ok(a.url); };
        img.onerror = function () { clearTimeout(late); no(); };
        img.src = a.url + "/brand/favicon-32.png?t=" + Date.now();
      });
    }).then(function (url) { ready(url); status("on", "APR is online"); }, function () {
      ready(null);
      status("off", "APR is offline right now. This page checks again by itself.");
      setTimeout(check, 30000);
    });
  }
  ready(null);
  check();

  get("version.json").then(function (v) {
    if (!v || !v.version_name) return;
    var file = "APR-" + v.version_name + ".apk";
    $("dl").setAttribute("download", file);
    each(".file-name", function (el) { el.textContent = file; });
    $("meta").textContent = "Version " + v.version_name + " \u00b7 " + Math.max(1, Math.round((v.size_bytes || 0) / 1024)) + " KB \u00b7 Android 7.0 or newer \u00b7 free";
    $("ver").textContent = "Version " + v.version_name;
    if (v.notes) $("notes").textContent = v.notes;
  }).catch(function () {});
})();

/* Runs in <head>, before anything is painted: picks the language.
   Order: ?lang=zh|en in the address, then the visitor's saved choice,
   then the browser's language list (the first Chinese or English entry wins). */
(function () {
  "use strict";
  var root = document.documentElement;
  var lang = null;

  try {
    var q = new URLSearchParams(window.location.search).get("lang");
    if (q === "zh" || q === "en") lang = q;
  } catch (e) {}

  if (!lang) {
    try {
      var saved = window.localStorage.getItem("ave-audit-lang");
      if (saved === "zh" || saved === "en") lang = saved;
    } catch (e) {}
  }

  if (!lang) {
    var list =
      navigator.languages && navigator.languages.length
        ? navigator.languages
        : [navigator.language || "en"];
    lang = "en";
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i]).toLowerCase();
      if (code.indexOf("zh") === 0) {
        lang = "zh";
        break;
      }
      if (code.indexOf("en") === 0) {
        lang = "en";
        break;
      }
    }
  }

  root.setAttribute("data-lang", lang);
  root.lang = lang === "zh" ? "zh-CN" : "en";

  /* site.css hides the body until app.js has swapped the text in.
     If app.js never runs, show the page anyway. */
  root.classList.add("js");
  window.setTimeout(function () {
    root.classList.add("ready");
  }, 2500);
})();

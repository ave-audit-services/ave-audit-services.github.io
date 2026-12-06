/* Draws the audit register from data/audits.js, switches language,
   and checks report files against the published hashes.
   No dependencies. All markup is built with DOM calls (no innerHTML),
   so nothing in the data file can inject script into the page. */
(function () {
  "use strict";

  var root = document.documentElement;

  /* If the data or the text file did not load (a typo after an edit, say),
     leave the static page alone: it still lists the reports. */
  if (!window.AVE_AUDIT_DATA || !window.AVE_I18N) {
    root.classList.add("ready");
    return;
  }

  var DATA = window.AVE_AUDIT_DATA;
  var I18N = window.AVE_I18N;
  var SEVERITIES = ["critical", "high", "medium", "low", "info"];
  var STORE_KEY = "ave-audit-lang";
  var OTHER_REPORT = { en: "English report", zh: "中文报告" };
  var MAX_VERIFY_BYTES = 100 * 1024 * 1024;

  var lang = root.getAttribute("data-lang") === "zh" ? "zh" : "en";
  var openState = {}; // record id -> details open?
  var firstRender = true;
  var lastVerify = null; // last verification, redrawn when the language changes

  /* ---------- text ---------- */

  function t(key, vars) {
    var s = (I18N[lang] && I18N[lang][key]) || (I18N.en && I18N.en[key]) || key;
    if (vars) {
      s = s.replace(/\{(\w+)\}/g, function (m, k) {
        return vars[k] != null ? vars[k] : m;
      });
    }
    return s;
  }

  /* a data field is either a plain string or { en, zh } */
  function pick(v) {
    if (v == null) return "";
    if (typeof v === "string") return v;
    return v[lang] || v.en || v.zh || "";
  }

  function plural(base, n) {
    return t(base + (n === 1 ? ".one" : ".other"), { n: n });
  }

  function listSep() {
    return lang === "zh" ? "，" : ", ";
  }

  function fmtInt(n) {
    return Number(n).toLocaleString("en-US");
  }

  function fmtDate(iso) {
    var d = new Date(String(iso).length === 10 ? iso + "T00:00:00Z" : iso);
    if (isNaN(d.getTime())) return String(iso);
    try {
      return new Intl.DateTimeFormat(lang === "zh" ? "zh-CN" : "en-US", {
        year: "numeric",
        month: lang === "zh" ? "long" : "short",
        day: "numeric",
        timeZone: "UTC"
      }).format(d);
    } catch (e) {
      return String(iso);
    }
  }

  function fmtUtc(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return d.toISOString().replace("T", " ").replace(/\.\d+Z$/, "") + " UTC";
  }

  function fmtSize(bytes) {
    if (bytes >= 1048576) return (bytes / 1048576).toFixed(1) + " MB";
    return Math.max(1, Math.round(bytes / 1024)) + " KB";
  }

  function encodePath(p) {
    return String(p).split("/").map(encodeURIComponent).join("/");
  }

  function webUrl(u) {
    return typeof u === "string" && /^https?:\/\//i.test(u) ? u : null;
  }

  function hostOf(u) {
    try {
      return new URL(u).host;
    } catch (e) {
      return u;
    }
  }

  /* ---------- DOM ---------- */

  function add(parent, child) {
    if (child == null || child === false) return;
    if (Array.isArray(child)) {
      child.forEach(function (c) {
        add(parent, c);
      });
      return;
    }
    parent.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
  }

  function el(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v == null || v === false) return;
        if (k === "class") node.className = v;
        else if (k === "text") node.textContent = v;
        else node.setAttribute(k, v === true ? "" : String(v));
      });
    }
    for (var i = 2; i < arguments.length; i++) add(node, arguments[i]);
    return node;
  }

  var SVG_NS = "http://www.w3.org/2000/svg";
  var ICONS = {
    external: { box: 12, w: 1.3, d: "M4.5 2.5h-2v7h7v-2M7 2.5h2.5V5M9.5 2.5l-4 4" },
    chevron: { box: 12, w: 1.5, d: "M2.5 4.5 6 8l3.5-3.5" },
    check: { box: 16, w: 1.8, d: "M3 8.5l3.2 3.2L13 4.8" },
    cross: { box: 16, w: 1.8, d: "M4.5 4.5l7 7M11.5 4.5l-7 7" }
  };

  function icon(name, size) {
    var def = ICONS[name];
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + def.box + " " + def.box);
    svg.setAttribute("width", size || def.box);
    svg.setAttribute("height", size || def.box);
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", def.d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", def.w);
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);
    return svg;
  }

  /* 64 hex characters in eight groups. The gaps are CSS margins, so copying gives the plain hash. */
  function hashNode(hex) {
    var code = el("code", { class: "hash" });
    for (var i = 0; i < hex.length; i += 8) code.appendChild(el("span", { text: hex.slice(i, i + 8) }));
    return code;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = el("textarea", { class: "sr-only", readonly: true });
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        if (document.execCommand("copy")) resolve();
        else reject(new Error("copy refused"));
      } catch (e) {
        reject(e);
      } finally {
        document.body.removeChild(ta);
      }
    });
  }

  /* ---------- static text ---------- */

  function applyStatic() {
    root.lang = lang === "zh" ? "zh-CN" : "en";
    root.setAttribute("data-lang", lang);
    document.title = t("meta.title");

    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", t("meta.description"));

    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (n) {
      n.textContent = t(n.getAttribute("data-i18n"));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-attr]"), function (n) {
      n.getAttribute("data-i18n-attr")
        .split(";")
        .forEach(function (pair) {
          var i = pair.indexOf(":");
          if (i > 0) n.setAttribute(pair.slice(0, i).trim(), t(pair.slice(i + 1).trim()));
        });
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-set-lang]"), function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-lang") === lang));
    });

    var domain = document.getElementById("origin-domain");
    if (domain && DATA.domain) domain.textContent = DATA.domain;

    var updated = document.getElementById("footer-updated");
    if (updated) updated.textContent = DATA.updated ? t("footer.updated", { date: fmtDate(DATA.updated) }) : "";

    var rights = document.getElementById("footer-rights");
    if (rights) rights.textContent = t("footer.rights", { year: new Date().getFullYear() });
  }

  /* ---------- register ---------- */

  function severityCounts(findings) {
    var counts = {};
    SEVERITIES.forEach(function (s) {
      counts[s] = 0;
    });
    findings.forEach(function (f) {
      if (counts[f.severity] != null) counts[f.severity] += 1;
    });
    return counts;
  }

  function reportMeta(r, withSize) {
    var parts = ["PDF"];
    if (r.pages) parts.push(t("file.pages", { n: r.pages }));
    if (withSize && r.bytes) parts.push(fmtSize(r.bytes));
    return parts.join(listSep());
  }

  function renderTally(a, findings) {
    var counts = severityCounts(findings);
    var ordered = findings
      .map(function (f, i) {
        return { f: f, i: i, rank: SEVERITIES.indexOf(f.severity) };
      })
      .filter(function (x) {
        return x.rank >= 0;
      })
      .sort(function (x, y) {
        return x.rank - y.rank || x.i - y.i;
      });

    var skyline = el("ol", { class: "skyline" + (ordered.length ? "" : " skyline-empty"), "aria-hidden": "true" });
    ordered.forEach(function (x, n) {
      var bar = el("li", {
        class: "sev-" + x.f.severity,
        title: x.f.id + listSep() + t("sev." + x.f.severity),
        "data-finding": x.f.id
      });
      bar.style.setProperty("--i", String(n));
      skyline.appendChild(bar);
    });

    var list = el("ul", { class: "counts" });
    SEVERITIES.forEach(function (s) {
      if (s === "info" && !counts[s]) return;
      list.appendChild(
        el(
          "li",
          { class: "sev-" + s, "data-zero": counts[s] ? null : true },
          el("i", { "aria-hidden": "true" }),
          el("span", { text: t("sev." + s) }),
          el("b", { text: String(counts[s]) })
        )
      );
    });

    return el(
      "div",
      { class: "tally" },
      skyline,
      el(
        "div",
        { class: "tally-text" },
        el("p", {
          class: "tally-total",
          text: findings.length ? plural("record.findings", findings.length) : t("record.findings.none")
        }),
        list
      )
    );
  }

  function renderActions(a, detailsId, isOpen) {
    var reports = a.reports || [];
    var main =
      reports.filter(function (r) {
        return r.lang === lang;
      })[0] || reports[0];
    var row = el("div", { class: "record-actions" });

    if (main) {
      var note = reportMeta(main, false);
      if (main.lang !== lang) note = t("lang." + main.lang) + listSep() + note;
      row.appendChild(
        el(
          "a",
          { class: "btn btn-primary", href: encodePath(main.file), target: "_blank", rel: "noopener" },
          t("record.read"),
          el("span", { class: "note", text: note })
        )
      );
    }
    reports.forEach(function (r) {
      if (r === main) return;
      row.appendChild(
        el("a", {
          class: "btn",
          href: encodePath(r.file),
          target: "_blank",
          rel: "noopener",
          lang: r.lang === "zh" ? "zh-CN" : "en",
          hreflang: r.lang === "zh" ? "zh-CN" : "en",
          text: OTHER_REPORT[r.lang] || r.lang
        })
      );
    });

    var site = webUrl(a.website);
    if (site) {
      row.appendChild(
        el(
          "a",
          { class: "link ext record-site", href: site, target: "_blank", rel: "noopener nofollow" },
          hostOf(site),
          icon("external")
        )
      );
    }

    var toggle = el(
      "button",
      { class: "toggle", type: "button", "aria-expanded": String(isOpen), "aria-controls": detailsId },
      el("span", { text: t(isOpen ? "record.hide" : "record.show") }),
      icon("chevron")
    );
    toggle.addEventListener("click", function () {
      setOpen(a.id, !openState[a.id]);
    });
    row.appendChild(toggle);
    return row;
  }

  function renderFacts(a) {
    var dl = el("dl", { class: "facts" });
    function fact(label) {
      var dd = el("dd");
      for (var i = 1; i < arguments.length; i++) add(dd, arguments[i]);
      dl.appendChild(el("dt", { text: label }));
      dl.appendChild(dd);
    }
    if (a.snapshot && a.snapshot.block != null) {
      fact(
        t("facts.snapshot"),
        el("span", { class: "mono", text: fmtInt(a.snapshot.block) }),
        a.snapshot.time ? el("span", { class: "sub mono", text: fmtUtc(a.snapshot.time) }) : null
      );
    }
    if (a.source) {
      fact(
        t("facts.source"),
        t("facts.source.value", {
          files: fmtInt(a.source.files),
          language: a.source.language || "",
          lines: fmtInt(a.source.lines)
        }).replace(/\s{2,}/g, " "),
        a.source.verifiedOn
          ? el("span", { class: "sub", text: t("facts.source.verified", { where: a.source.verifiedOn }) })
          : null
      );
    }
    if (a.models && a.models.length) fact(t("facts.models"), a.models.join(lang === "zh" ? "、" : ", "));
    if (a.reviewedBy) fact(t("facts.reviewed"), pick(a.reviewedBy));
    return dl.childNodes.length ? dl : null;
  }

  function renderFindings(a, findings, skylineHost) {
    if (!findings.length) return null;
    var body = el("tbody");
    findings.forEach(function (f) {
      var row = el(
        "tr",
        null,
        el("td", { class: "c-id", text: f.id }),
        el("td", { class: "c-sev" }, el("span", { class: "sev-tag sev-" + f.severity, text: t("sev." + f.severity) })),
        el("td", { class: "c-title", text: pick(f.title) }),
        el("td", { class: "c-status", text: t("status." + (f.status || "open")) })
      );
      /* light up this finding's bar in the skyline */
      function hot(on) {
        var bar = skylineHost.querySelector('[data-finding="' + String(f.id).replace(/"/g, "") + '"]');
        if (bar) bar.classList.toggle("is-hot", on);
      }
      row.addEventListener("mouseenter", function () {
        hot(true);
      });
      row.addEventListener("mouseleave", function () {
        hot(false);
      });
      body.appendChild(row);
    });

    return el(
      "table",
      { class: "findings" },
      el(
        "thead",
        null,
        el(
          "tr",
          null,
          el("th", { scope: "col", text: t("th.id") }),
          el("th", { scope: "col", text: t("th.severity") }),
          el("th", { scope: "col", text: t("th.finding") }),
          el("th", { scope: "col", text: t("th.status") })
        )
      ),
      body
    );
  }

  function renderFiles(a) {
    var reports = a.reports || [];
    if (!reports.length) return null;
    var list = el("ul", { class: "files" });
    reports.forEach(function (r) {
      var copy = el("button", { class: "btn btn-small", type: "button", text: t("file.copy") });
      copy.addEventListener("click", function () {
        copyText(r.sha256).then(
          function () {
            copy.textContent = t("file.copied");
            window.setTimeout(function () {
              copy.textContent = t("file.copy");
            }, 1800);
          },
          function () {}
        );
      });
      list.appendChild(
        el(
          "li",
          { class: "file" },
          el(
            "div",
            { class: "file-name" },
            t("lang." + r.lang),
            el("span", { class: "file-meta", text: reportMeta(r, true) })
          ),
          r.sha256
            ? el("div", { class: "file-hash" }, el("span", { class: "hash-label", text: t("file.hash") }), hashNode(r.sha256))
            : el("div"),
          el(
            "div",
            { class: "file-actions" },
            el("a", {
              class: "btn btn-small",
              href: encodePath(r.file),
              target: "_blank",
              rel: "noopener",
              text: t("file.open")
            }),
            r.sha256 ? copy : null
          )
        )
      );
    });
    return list;
  }

  function renderRecord(a) {
    var findings = a.findings || [];
    var isOpen = !!openState[a.id];
    var detailsId = a.id + "-details";
    var nameId = a.id + "-name";

    var tally = renderTally(a, findings);

    var main = el(
      "div",
      { class: "record-main" },
      el(
        "header",
        { class: "record-head" },
        a.logo ? el("img", { class: "record-logo", src: encodePath(a.logo), width: 48, height: 48, alt: "" }) : null,
        el(
          "div",
          null,
          el("h3", { class: "record-name", id: nameId, text: a.name }),
          el(
            "ul",
            { class: "tags" },
            a.category ? el("li", { class: "tag", text: pick(a.category) }) : null,
            a.chain ? el("li", { class: "tag", text: pick(a.chain) }) : null
          )
        ),
        a.date
          ? el(
              "dl",
              { class: "record-date" },
              el("dt", { text: t("record.date") }),
              el("dd", null, el("time", { datetime: a.date, text: fmtDate(a.date) }))
            )
          : null
      ),
      a.summary ? el("p", { class: "record-summary", text: pick(a.summary) }) : null,
      tally,
      renderActions(a, detailsId, isOpen)
    );

    var facts = renderFacts(a);
    var table = renderFindings(a, findings, tally);
    var files = renderFiles(a);
    var notes = (a.notes || []).map(pick).filter(Boolean);

    var body = el(
      "div",
      { class: "details-body" },
      a.scope || facts
        ? el(
            "div",
            { class: "details-top" },
            a.scope ? el("div", null, el("h4", { text: t("details.scope") }), el("p", { text: pick(a.scope) })) : null,
            facts ? el("div", null, el("h4", { text: t("details.basis") }), facts) : null
          )
        : null,
      table
        ? el(
            "div",
            null,
            el("h4", { text: t("details.findings") }),
            table,
            notes.length
              ? el(
                  "ul",
                  { class: "notes" },
                  notes.map(function (n) {
                    return el("li", { text: n });
                  })
                )
              : null
          )
        : null,
      files ? el("div", null, el("h4", { text: t("details.files") }), files) : null
    );

    var clip = el("div", { class: "details-clip" }, body);
    clip.inert = !isOpen;

    return el(
      "article",
      { class: "record", id: a.id, "data-open": String(isOpen), "aria-labelledby": nameId },
      main,
      el("div", { class: "record-details", id: detailsId }, clip)
    );
  }

  function setOpen(id, open) {
    openState[id] = open;
    var record = document.getElementById(id);
    if (!record) return;
    record.setAttribute("data-open", String(open));
    var toggle = record.querySelector(".toggle");
    if (toggle) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.firstChild.textContent = t(open ? "record.hide" : "record.show");
    }
    var clip = record.querySelector(".details-clip");
    if (clip) clip.inert = !open;
  }

  function renderRegister() {
    var host = document.getElementById("register");
    if (!host) return;
    var audits = DATA.audits || [];
    host.textContent = "";
    host.classList.toggle("is-fresh", firstRender);
    if (!audits.length) host.appendChild(el("p", { class: "section-intro", text: t("audits.empty") }));
    audits.forEach(function (a) {
      host.appendChild(renderRecord(a));
    });
    var count = document.getElementById("audits-count");
    if (count) count.textContent = audits.length ? plural("audits.count", audits.length) : "";
    firstRender = false;
  }

  /* ---------- contact ---------- */

  function renderContact() {
    var section = document.getElementById("contact");
    var list = document.getElementById("contact-list");
    if (!section || !list) return;
    var items = (DATA.contact || []).filter(function (c) {
      return c && typeof c.href === "string" && /^(https:\/\/|mailto:)/i.test(c.href);
    });
    section.hidden = !items.length;
    var navLink = document.getElementById("nav-contact");
    if (navLink) navLink.hidden = !items.length;
    list.textContent = "";
    items.forEach(function (c) {
      var web = /^https:/i.test(c.href);
      list.appendChild(
        el(
          "li",
          null,
          el(
            "a",
            { class: "btn", href: c.href, target: web ? "_blank" : null, rel: web ? "noopener" : null },
            c.label ? el("span", { class: "note", text: pick(c.label) }) : null,
            c.text || c.href
          )
        )
      );
    });
  }

  /* ---------- verify a file ---------- */

  function findReport(hex) {
    var audits = DATA.audits || [];
    for (var i = 0; i < audits.length; i++) {
      var reports = audits[i].reports || [];
      for (var j = 0; j < reports.length; j++) {
        if (String(reports[j].sha256 || "").toLowerCase() === hex) return { audit: audits[i], report: reports[j] };
      }
    }
    return null;
  }

  function toHex(buffer) {
    var bytes = new Uint8Array(buffer);
    var out = "";
    for (var i = 0; i < bytes.length; i++) out += (bytes[i] < 16 ? "0" : "") + bytes[i].toString(16);
    return out;
  }

  function renderVerify() {
    var box = document.getElementById("verify-result");
    if (!box) return;
    box.textContent = "";
    if (!lastVerify) {
      box.hidden = true;
      return;
    }
    var v = lastVerify;
    var bad = v.state === "nomatch" || v.state === "error" || v.state === "unsupported" || v.state === "toobig";
    box.hidden = false;
    box.setAttribute("data-state", v.state === "match" ? "match" : bad ? (v.state === "nomatch" ? "nomatch" : "error") : "working");

    var text;
    if (v.state === "match") text = t("verify.match", { name: v.audit.name, lang: t("lang." + v.report.lang) });
    else text = t("verify." + v.state);

    box.appendChild(
      el(
        "p",
        { class: "result-line" },
        v.state === "match" ? icon("check", 16) : bad ? icon("cross", 16) : null,
        el("span", { text: text })
      )
    );
    if (v.fileName) box.appendChild(el("span", { class: "result-file", text: v.fileName }));
    if (v.hash) {
      box.appendChild(el("div", null, el("span", { class: "hash-label", text: t("verify.yourhash") }), hashNode(v.hash)));
    }
    if (v.state === "match") {
      var link = el("a", { class: "link", href: "#" + v.audit.id, text: t("verify.view") });
      link.addEventListener("click", function () {
        setOpen(v.audit.id, true);
      });
      box.appendChild(el("div", null, link));
    }
  }

  function verifyFile(file) {
    function show(state, extra) {
      lastVerify = { state: state, fileName: file.name };
      if (extra) Object.keys(extra).forEach(function (k) { lastVerify[k] = extra[k]; });
      renderVerify();
    }
    if (file.size > MAX_VERIFY_BYTES) return show("toobig");
    if (!(window.crypto && window.crypto.subtle && typeof file.arrayBuffer === "function")) return show("unsupported");
    show("working");
    file
      .arrayBuffer()
      .then(function (buffer) {
        return window.crypto.subtle.digest("SHA-256", buffer);
      })
      .then(function (digest) {
        var hex = toHex(digest);
        var hit = findReport(hex);
        if (hit) show("match", { hash: hex, audit: hit.audit, report: hit.report });
        else show("nomatch", { hash: hex });
      })
      .catch(function () {
        show("error");
      });
  }

  function initVerifier() {
    var input = document.getElementById("verify-file");
    var box = document.getElementById("verifier");
    var section = document.getElementById("verify");
    if (!input || !box) return;

    input.addEventListener("change", function () {
      if (input.files && input.files[0]) verifyFile(input.files[0]);
      input.value = "";
    });

    function hasFiles(e) {
      var types = e.dataTransfer && e.dataTransfer.types;
      if (!types) return false;
      for (var i = 0; i < types.length; i++) if (types[i] === "Files") return true;
      return false;
    }

    /* a PDF dropped anywhere on the page is checked, instead of the browser navigating to it */
    var depth = 0;
    window.addEventListener("dragenter", function (e) {
      if (!hasFiles(e)) return;
      depth += 1;
      box.classList.add("is-over");
    });
    window.addEventListener("dragleave", function (e) {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (!depth) box.classList.remove("is-over");
    });
    window.addEventListener("dragover", function (e) {
      if (hasFiles(e)) e.preventDefault();
    });
    window.addEventListener("drop", function (e) {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      box.classList.remove("is-over");
      var file = e.dataTransfer.files && e.dataTransfer.files[0];
      if (!file) return;
      verifyFile(file);
      if (section) section.scrollIntoView({ block: "start" });
    });
  }

  /* ---------- language switch, navigation ---------- */

  function setLang(next) {
    if (next !== "zh" && next !== "en") return;
    lang = next;
    try {
      window.localStorage.setItem(STORE_KEY, lang);
    } catch (e) {}
    try {
      var url = new URL(window.location.href);
      if (url.searchParams.has("lang")) {
        url.searchParams.set("lang", lang);
        window.history.replaceState(null, "", url.toString());
      }
    } catch (e) {}
    applyStatic();
    renderRegister();
    renderContact();
    renderVerify();
  }

  function initLangSwitch() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-set-lang]"), function (b) {
      b.addEventListener("click", function () {
        setLang(b.getAttribute("data-set-lang"));
      });
    });
  }

  function hashRecordId() {
    var id = "";
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch (e) {}
    return id && Object.prototype.hasOwnProperty.call(openState, id) ? id : "";
  }

  function initSpy() {
    if (!("IntersectionObserver" in window)) return;
    var links = {};
    Array.prototype.forEach.call(document.querySelectorAll('.nav a[href^="#"]'), function (a) {
      links[a.getAttribute("href").slice(1)] = a;
    });
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          Object.keys(links).forEach(function (k) {
            links[k].removeAttribute("aria-current");
          });
          links[entry.target.id].setAttribute("aria-current", "true");
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    Object.keys(links).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) observer.observe(section);
    });
  }

  /* ---------- start ---------- */

  try {
    /* Details start collapsed. A link to one record (/#id) opens that record. */
    (DATA.audits || []).forEach(function (a) {
      openState[a.id] = false;
    });
    var target = hashRecordId();
    if (target) openState[target] = true;

    applyStatic();
    renderRegister();
    renderContact();
    initLangSwitch();
    initVerifier();
    initSpy();

    if (target) {
      var node = document.getElementById(target);
      if (node) node.scrollIntoView();
    }
    window.addEventListener("hashchange", function () {
      var id = hashRecordId();
      if (id) setOpen(id, true);
    });
  } finally {
    root.classList.add("ready");
  }
})();

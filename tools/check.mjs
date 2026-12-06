#!/usr/bin/env node
/* Checks data/audits.js against the files in this repository.
   Run it after adding an audit or replacing a report:

       node tools/check.mjs

   It needs Node 18 or later and nothing else. It changes no files.
   When a hash or size is wrong it prints the correct value to paste into data/audits.js. */

import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel) => readFileSync(join(root, rel), "utf8");

const SEVERITIES = ["critical", "high", "medium", "low", "info"];
const STATUSES = ["open", "open-disclosed", "acknowledged", "mitigated", "fixed"];

let errors = 0;
let warnings = 0;
const ok = (msg) => console.log("  ok    " + msg);
const fail = (msg) => {
  errors += 1;
  console.log("  ERROR " + msg);
};
const warn = (msg) => {
  warnings += 1;
  console.log("  note  " + msg);
};

function load(rel, name) {
  const sandbox = { window: {} };
  vm.runInNewContext(read(rel), sandbox, { filename: rel });
  return sandbox.window[name];
}

const both = (v) => typeof v === "string" || (v && typeof v.en === "string" && typeof v.zh === "string");
const encodePath = (p) => p.split("/").map(encodeURIComponent).join("/");

/* ---------- interface text ---------- */

console.log("assets/js/i18n.js");
const i18n = load("assets/js/i18n.js", "AVE_I18N");
const enKeys = Object.keys(i18n.en);
const zhKeys = Object.keys(i18n.zh);
const onlyEn = enKeys.filter((k) => !zhKeys.includes(k));
const onlyZh = zhKeys.filter((k) => !enKeys.includes(k));
if (onlyEn.length) fail("missing in zh: " + onlyEn.join(", "));
if (onlyZh.length) fail("missing in en: " + onlyZh.join(", "));
if (!onlyEn.length && !onlyZh.length) ok(enKeys.length + " keys, present in both languages");

/* ---------- audits ---------- */

const data = load("data/audits.js", "AVE_AUDIT_DATA");
const index = read("index.html");
const seen = new Set();

for (const audit of data.audits) {
  console.log("\n" + (audit.id || "(no id)") + "  " + (audit.name || ""));

  if (!/^[a-z0-9-]+$/.test(audit.id || "")) fail("id must use lower-case letters, digits and hyphens only");
  if (seen.has(audit.id)) fail("id is used twice");
  seen.add(audit.id);
  if (!audit.name) fail("name is missing");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(audit.date || "")) fail("date must be YYYY-MM-DD");
  for (const field of ["category", "summary", "scope"]) {
    if (audit[field] != null && !both(audit[field])) fail(field + " needs both en and zh");
  }
  if (audit.logo && !existsSync(join(root, audit.logo))) fail("logo not found: " + audit.logo);

  for (const f of audit.findings || []) {
    if (!SEVERITIES.includes(f.severity)) fail(f.id + ": unknown severity " + JSON.stringify(f.severity));
    if (f.status && !STATUSES.includes(f.status)) fail(f.id + ": unknown status " + JSON.stringify(f.status));
    if (!both(f.title)) fail(f.id + ": title needs both en and zh");
  }
  if ((audit.findings || []).length) ok((audit.findings || []).length + " findings");

  if (!(audit.reports || []).length) fail("no report files listed");
  for (const r of audit.reports || []) {
    const path = join(root, r.file || "");
    if (!["en", "zh"].includes(r.lang)) fail(r.file + ": lang must be en or zh");
    if (!r.file || !existsSync(path)) {
      fail("file not found: " + r.file);
      continue;
    }
    const bytes = statSync(path).size;
    const sha = createHash("sha256").update(readFileSync(path)).digest("hex");
    if (String(r.sha256).toLowerCase() !== sha) fail(r.file + '\n          sha256 should be "' + sha + '"');
    else if (r.bytes !== bytes) fail(r.file + "\n          bytes should be " + bytes);
    else ok(r.file + "  (" + bytes + " bytes, sha256 matches)");
    if (!Number.isInteger(r.pages) || r.pages < 1) warn(r.file + ": pages is not set");
    if (!index.includes(encodePath(r.file))) {
      warn("index.html has no plain link to " + r.file + " in the fallback list (shown without JavaScript)");
    }
  }

  if (!existsSync(join(root, audit.id, "index.html"))) {
    warn("no " + audit.id + "/index.html, so /" + audit.id + "/ will not open this record (copy fistgen/index.html)");
  }
}

/* ---------- site settings ---------- */

console.log("\nsite");
if (existsSync(join(root, "CNAME"))) {
  const cname = read("CNAME").trim();
  if (cname !== data.domain) fail('domain in data/audits.js is "' + data.domain + '" but CNAME is "' + cname + '"');
  else ok("domain matches CNAME: " + cname);
}
for (const c of data.contact || []) {
  if (!/^(https:\/\/|mailto:)/i.test(c.href || "")) fail("contact href must start with https:// or mailto: (" + c.href + ")");
}
if (!(data.contact || []).length) warn('no contact set, so the "Request an audit" section is hidden');

console.log("\n" + (errors ? errors + " error(s)" : "All checks passed") + (warnings ? ", " + warnings + " note(s)" : ""));
process.exit(errors ? 1 : 0);

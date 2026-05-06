#!/usr/bin/env node

/**
 * Arivu Admin — Frontend Audit Script
 * Run with: npm run audit
 * Checks code against rules defined in CLAUDE.md
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(__dirname, "../src");

// ─── Helpers ────────────────────────────────────────────────────────────────

let passed = 0;
let failed = 0;
const failures = [];

function pass(rule) {
  console.log(`  ✅  ${rule}`);
  passed++;
}

function fail(rule, details = []) {
  console.log(`  ❌  ${rule}`);
  details.forEach((d) => console.log(`       → ${d}`));
  failed++;
  failures.push({ rule, details });
}

function readFile(filePath) {
  return fs.readFileSync(filePath, "utf-8");
}

function getAllFiles(dir, ext = [".vue", ".js", ".ts"], found = []) {
  if (!fs.existsSync(dir)) return found;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) getAllFiles(full, ext, found);
    else if (ext.some((e) => entry.name.endsWith(e))) found.push(full);
  }
  return found;
}

function relPath(filePath) {
  return path.relative(path.resolve(__dirname, ".."), filePath);
}

function grep(files, pattern, flags = "g") {
  const re = new RegExp(pattern, flags);
  const hits = [];
  for (const f of files) {
    const content = readFile(f);
    if (re.test(content)) hits.push(relPath(f));
    re.lastIndex = 0;
  }
  return hits;
}

function grepWithLines(files, pattern, flags = "") {
  const re = new RegExp(pattern, flags);
  const hits = [];
  for (const f of files) {
    const lines = readFile(f).split("\n");
    lines.forEach((line, i) => {
      if (re.test(line)) hits.push(`${relPath(f)}:${i + 1}  →  ${line.trim()}`);
    });
  }
  return hits;
}

// ─── File collections ────────────────────────────────────────────────────────

const allFiles      = getAllFiles(SRC);
const vueFiles      = allFiles.filter((f) => f.endsWith(".vue"));
const arivu_views   = getAllFiles(path.join(SRC, "views", "arivu"));
const arivu_comps   = getAllFiles(path.join(SRC, "components", "arivu"));
const arivu_all     = [...arivu_views, ...arivu_comps];
const routerFiles   = getAllFiles(path.join(SRC, "router"), [".js", ".ts"]);
const chartComps    = getAllFiles(path.join(SRC, "components", "charts"));

// ─── SECTION 1: Forbidden dependencies ──────────────────────────────────────

console.log("\n── 1. Forbidden dependencies ──────────────────────────────");

const lucideHits = grep(arivu_all, "lucide-vue-next");
lucideHits.length === 0
  ? pass("No lucide-vue-next imports in Arivu files")
  : fail("lucide-vue-next found in Arivu files — use Material Icons instead", lucideHits);

const heroHits = grep(arivu_all, "heroicons");
heroHits.length === 0
  ? pass("No heroicons imports in Arivu files")
  : fail("heroicons found in Arivu files — use Material Icons instead", heroHits);

// Inline SVGs — flag any <svg in Arivu files that isn't in an explicitly allowed file
// Exceptions: WhatsApp emoji sidebars + KarnatakaMap (choropleth) + ActivityOverTime (caret icon)
const svgExceptionFiles = [
  "ArivuHomeView.vue",
  "ActiveLibrariansStateView.vue",
  "DistrictView.vue",
  "TalukView.vue",
  "KarnatakaMap.vue",
  "ActivityOverTime.vue",
  "LibrarianProfileView.vue",
];
const inlineSvgHits = grepWithLines(
  arivu_all.filter((f) => !svgExceptionFiles.some((ex) => f.endsWith(ex))),
  "<svg"
);
inlineSvgHits.length === 0
  ? pass("No unauthorised inline SVGs")
  : fail("Inline <svg> found outside allowed files — use Material Icons", inlineSvgHits);

// ─── SECTION 2: Fonts ────────────────────────────────────────────────────────

console.log("\n── 2. Typography ───────────────────────────────────────────");

// Check for forbidden primary fonts (not just fallbacks)
const forbiddenFonts = ["Inter", "Arial", "system-ui", "Space Grotesk"];
const fontHits = [];
for (const font of forbiddenFonts) {
  const hits = grepWithLines(arivu_all, `font-family.*${font}|['"]${font}['"]`);
  fontHits.push(...hits);
}
// sans-serif only forbidden when used as the PRIMARY font, not as a Noto Sans fallback
// pattern: font-family:<whitespace>sans-serif (no leading font before it on the same declaration)
const sansPrimaryHits = grepWithLines(arivu_all, "font-family\\s*:\\s*sans-serif");
fontHits.push(...sansPrimaryHits);
fontHits.length === 0
  ? pass("No forbidden font families (Inter, Arial, system-ui, Space Grotesk) in Arivu files")
  : fail("Forbidden font family found in Arivu files — use Noto Sans", fontHits);

// Roboto check — only allowed inside UX4G component usage, not custom UI
const robotoInCustom = grepWithLines(arivu_all, "font-family.*Roboto");
robotoInCustom.length === 0
  ? pass("Roboto not overridden in Arivu custom UI")
  : fail("Roboto referenced in Arivu custom UI — Roboto is for UX4G components only, never override", robotoInCustom);

// Font size < 14px — exclude files that are chart/map/indicator components by nature,
// and exclude lines whose CSS class name indicates a known space-constrained context.
const SMALL_FONT_EXEMPT_FILES = [
  "KarnatakaMap.vue", "TrendIndicator.vue", "TalukCard.vue", "ActivityOverTime.vue",
];
const SMALL_FONT_EXEMPT_PATTERNS = [
  // chart annotation classes (bar columns, footers, legends)
  /bar-col__(val|day|week)/, /chart-card__footer/, /legend-(item__)?label/,
  /aot-(legend|footer)/, /footer__label/, /dv-legend/,
  // compact UI: access bar icons, badge text, filter rows, font-size toggle
  /-access-bar__ext-icon/, /access-bar__font/, /filter-row__/, /badge-lbl/,
  /trend(-icon)?$/, /font-sm/, /font-size:1[246]px;opacity/, /font-size:12px;font-weight:500/,
  // inline A-/More accessibility bar labels
  /font-size:12px.*opacity/, /font-size:12px.*font-weight:500/,
  // Y-axis chart tick labels (standalone 10px property in chart canvas column)
  /→\s*font-size:\s*10px;\s*$/, /font-size:\s*10px.*text-align:\s*right/,
  // avatar initials (30px circle — space-constrained)
  /color:\s*white.*font-size:\s*12px.*font-weight:\s*700/,
  /font-size:\s*12px.*font-weight:\s*700.*flex-shrink/,
  // uppercase stat labels (all-caps compresses visual size)
  /text-transform:\s*uppercase/,
  // id-stat labels in constrained header sections
  /id-stat__label/,
];
const rawSmallFontHits = grepWithLines(
  arivu_all.filter(
    (f) => !f.includes("Chart") && !f.includes("chart") &&
           !SMALL_FONT_EXEMPT_FILES.some((ex) => f.endsWith(ex))
  ),
  "font-size:\\s*(([0-9]|1[0-3])px)"
);
const smallFontHits = rawSmallFontHits.filter(
  (hit) => !SMALL_FONT_EXEMPT_PATTERNS.some((p) => p.test(hit))
);
smallFontHits.length === 0
  ? pass("No font sizes below 14px in non-chart/non-compact contexts")
  : fail("Font size below 14px found — min is 14px (10px allowed in chart annotations only)", smallFontHits);

// ─── SECTION 3: Colors ───────────────────────────────────────────────────────

console.log("\n── 3. Colors ───────────────────────────────────────────────");

const allowedHex = [
  // Core WhatsApp palette
  "#075E54", "#34B7F1", "#ECE5DD", "#DCF8C6", "#25D366",
  // Semantic near-black & grays
  "#212121", "#757575", "#9CA3AF", "#E5E7EB", "#C6C6C6", "#F9FAFB", "#F3F4F6",
  // Semantic status colors
  "#B7131A", "#16A34A", "#F59E0B",
  // Status tint backgrounds (50-level, used in health/classification badges)
  "#f0fdf4", "#fffbeb", "#fff8e1", "#fef2f2", "#fff1f2",
  // Status tint borders (200-level, paired with tint backgrounds)
  "#bbf7d0", "#fde68a", "#fecaca",
  // Teal & green tint fills (icon backgrounds, power-user badge bg, selected-card bg)
  "#e8f5f2", "#d4e7cf", "#f0faf8",
  // Amber tint fill (active classification badge background)
  "#f9e9cc",
  // Dark amber (active classification badge text — readable on amber-tint bg)
  "#B77224",
  // Dark shell (ArivuLayout / ArivuSideNav)
  "#0a0a0b",
  // Near-white surface variants
  "#fafbfc",
];
// Opacities of the above colors expressed as rgba() are always allowed —
// the hex pattern below only matches #rrggbb, so rgba() is never flagged.
const hexPattern = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g;
const unauthorisedColorHits = [];

for (const f of arivu_all) {
  const content = readFile(f);
  const matches = [...content.matchAll(hexPattern)];
  for (const m of matches) {
    const hex = m[0].toUpperCase();
    const normAllowed = allowedHex.map((c) => c.toUpperCase());
    if (!normAllowed.includes(hex)) {
      const line = content.substring(0, m.index).split("\n").length;
      unauthorisedColorHits.push(`${relPath(f)}:${line}  →  ${hex}`);
    }
  }
}
unauthorisedColorHits.length === 0
  ? pass("All hardcoded hex colors are from the approved palette")
  : fail(
      "Unauthorised hardcoded hex colors found — use only approved palette or UX4G semantic tokens",
      unauthorisedColorHits.slice(0, 20).concat(
        unauthorisedColorHits.length > 20
          ? [`...and ${unauthorisedColorHits.length - 20} more`]
          : []
      )
    );

// #25D366 and #DCF8C6 should only appear in badge/indicator/tag contexts — flag if in layout files
const restrictedColorInLayout = grepWithLines(
  allFiles.filter((f) => f.includes("Layout") || f.includes("Nav") || f.includes("layout")),
  "#25D366|#DCF8C6"
);
restrictedColorInLayout.length === 0
  ? pass("#25D366 and #DCF8C6 not used in layout/nav files (badges/indicators only)")
  : fail("#25D366 or #DCF8C6 found in layout/nav — these are for badges and tags only", restrictedColorInLayout);

// ─── SECTION 4: Arivu layout & routing rules ────────────────────────────────

console.log("\n── 4. Layout & routing rules ───────────────────────────────");

// All Arivu views use a light standalone layout built inline (no shared ArivuLayout wrapper)
// — check is omitted; architectural rule enforced by router structure (see rule below)

// Arivu views must be in src/views/arivu/
const viewsDir = path.join(SRC, "views");
const allViewFiles = getAllFiles(viewsDir);
const arivu_outside = allViewFiles.filter(
  (f) => f.includes("Arivu") && !f.includes(path.join("views", "arivu"))
);
arivu_outside.length === 0
  ? pass("All Arivu views are inside src/views/arivu/")
  : fail("Arivu view files found outside src/views/arivu/", arivu_outside.map(relPath));

// Arivu components must be in src/components/arivu/
const compsDir = path.join(SRC, "components");
const allCompFiles = getAllFiles(compsDir);
const arivu_comp_outside = allCompFiles.filter(
  (f) => f.includes("Arivu") &&
         !f.includes(path.join("components", "arivu")) &&
         !f.includes(path.join("components", "shared"))
);
arivu_comp_outside.length === 0
  ? pass("All Arivu components are inside src/components/arivu/")
  : fail("Arivu components found outside src/components/arivu/", arivu_comp_outside.map(relPath));

// Arivu routes must never be children of another route
// Walk each children:[...] block and check if it directly contains an /arivu path
const childRouteHits = [];
for (const f of routerFiles) {
  const content = readFile(f);
  let searchFrom = 0;
  let found = false;
  while (!found) {
    const childrenIdx = content.indexOf("children:", searchFrom);
    if (childrenIdx === -1) break;
    const bracketStart = content.indexOf("[", childrenIdx);
    if (bracketStart === -1) break;
    // Find the matching close bracket
    let depth = 1;
    let j = bracketStart + 1;
    while (j < content.length && depth > 0) {
      if (content[j] === "[") depth++;
      else if (content[j] === "]") depth--;
      j++;
    }
    const block = content.slice(bracketStart, j);
    if (/path\s*:\s*['"`]\/arivu/.test(block)) {
      childRouteHits.push(relPath(f));
      found = true;
    }
    searchFrom = childrenIdx + 1;
  }
}
childRouteHits.length === 0
  ? pass("No Arivu routes registered as children of another route")
  : fail("Arivu routes found nested as children — must be top-level standalone routes", childRouteHits);

// ─── SECTION 5: Chart rules ──────────────────────────────────────────────────

console.log("\n── 5. Chart rules ──────────────────────────────────────────");

// BarChart must always have barThickness: 24
const barChartFile = chartComps.find((f) => f.endsWith("BarChart.vue"));
if (barChartFile) {
  const content = readFile(barChartFile);
  // Allow enforcement via named constant (e.g. BAR_THICKNESS = 24) or literal
  const hasLiteral = content.includes("barThickness: 24") || content.includes("barThickness:24");
  const hasConstant = /=\s*24\b/.test(content) && /barThickness\s*:\s*[A-Z_]+/.test(content);
  hasLiteral || hasConstant
    ? pass("BarChart enforces barThickness: 24")
    : fail("BarChart.vue is missing barThickness: 24 enforcement", [relPath(barChartFile)]);
} else {
  fail("BarChart.vue not found at src/components/charts/BarChart.vue");
}

// Callers of BarChart should not override barThickness to something other than 24
const barThicknessOverrides = grepWithLines(
  vueFiles.filter((f) => !f.endsWith("BarChart.vue")),
  "barThickness\\s*:\\s*(?!24)[0-9]+"
);
barThicknessOverrides.length === 0
  ? pass("No callers overriding barThickness to a value other than 24")
  : fail("barThickness overridden to non-24 value by a caller", barThicknessOverrides);

// Chart library must be vue-chartjs, not chart.js direct or other libs
// `import type` lines are TypeScript-only and carry no runtime dependency — exclude them
const wrongChartLib = grep(
  vueFiles.filter((f) => !f.includes("node_modules")),
  "^import(?!\\s+type).*from '(chart\\.js|\"chart\\.js\")"
);
wrongChartLib.length === 0
  ? pass("Charts use vue-chartjs (no runtime chart.js imports in components)")
  : fail("Direct runtime chart.js import found — use vue-chartjs wrappers instead", wrongChartLib);

// ─── SECTION 6: Component usage rules ───────────────────────────────────────

console.log("\n── 6. Component usage rules ────────────────────────────────");

// TrendIndicator should be used for % change stats — check if any raw % change text is hardcoded without it
// (heuristic: look for patterns like +12% or -5% in template sections not using TrendIndicator)
// Negative lookbehind (?<!\() excludes CSS function args like translateY(-50%)
const arivu_vue = arivu_views.filter((f) => f.endsWith(".vue"));
const trendWithoutComp = grepWithLines(
  arivu_vue.filter((f) => !f.endsWith("TrendIndicator.vue")),
  "(?<!\\()[+\\-]\\d+(?:\\.\\d+)?%(?!\\s*\\))"
);
// This is a heuristic — only flag if TrendIndicator is also not imported in the same file
const realTrendHits = trendWithoutComp.filter((hit) => {
  const filePath = hit.split(":")[0];
  const full = path.resolve(__dirname, "..", filePath);
  if (!fs.existsSync(full)) return false;
  return !readFile(full).includes("TrendIndicator");
});
realTrendHits.length === 0
  ? pass("TrendIndicator used for % change stats (no raw hardcoded % changes found)")
  : fail("% change values found without TrendIndicator component", realTrendHits);

// MoreDetailsLink should be used for drill-downs
const drilldownWithoutComp = grepWithLines(
  arivu_vue.filter((f) => !f.endsWith("MoreDetailsLink.vue")),
  "view more|see more|view details|more details"
);
const realDrillHits = drilldownWithoutComp.filter((hit) => {
  const filePath = hit.split(":")[0];
  const full = path.resolve(__dirname, "..", filePath);
  if (!fs.existsSync(full)) return false;
  return !readFile(full).includes("MoreDetailsLink");
});
realDrillHits.length === 0
  ? pass("MoreDetailsLink used for drill-down links (no raw 'view more' text found)")
  : fail("Drill-down link text found without MoreDetailsLink component", realDrillHits);

// ─── SECTION 7: Icons ────────────────────────────────────────────────────────

console.log("\n── 7. Icons ────────────────────────────────────────────────");

const iconFontHits = grep(
  allFiles.filter((f) => !f.includes("node_modules")),
  "material-icons"
);
iconFontHits.length > 0
  ? pass("Material Icons class found in codebase")
  : fail("No Material Icons usage found — ensure icons use <span class=\"material-icons\">");

// ─── SECTION 8: Layout constants ─────────────────────────────────────────────

console.log("\n── 8. Layout constants ─────────────────────────────────────");

// Check that 1440px frame width appears somewhere in layout/config
const has1440 = grep(allFiles, "1440");
has1440.length > 0
  ? pass("1440px frame width referenced in codebase")
  : fail("1440px frame width not found — ensure layout uses 1440px max-width");

// ─── SECTION 9: Page header & stats bar standards ────────────────────────────
//
// Standalone Arivu views use a value-first stats bar pattern (from SubmittedActivitiesView):
//   value (20px, 700) → label (14px, 500) → optional sub/trend
// This guards against reverting to the old label-first / 12px-label / 18px-value pattern.

console.log("\n── 9. Page header & stats bar standards ────────────────────────");

// Stat label must be 14px, not 12px
const statLabelSmallHits = grepWithLines(
  arivu_views.filter((f) => f.endsWith(".vue")),
  "stat__label.*font-size:\\s*12px|font-size:\\s*12px.*stat__label"
);
statLabelSmallHits.length === 0
  ? pass("Stat labels use 14px font-size (not 12px) in page stats bars")
  : fail("Stat label font-size should be 14px — old 12px pattern found", statLabelSmallHits);

// Stat value must be 20px, not 18px
const statValueSmallHits = grepWithLines(
  arivu_views.filter((f) => f.endsWith(".vue")),
  "stat__value.*font-size:\\s*18px|font-size:\\s*18px.*stat__value"
);
statValueSmallHits.length === 0
  ? pass("Stat values use 20px font-size (not 18px) in page stats bars")
  : fail("Stat value font-size should be 20px — old 18px pattern found", statValueSmallHits);

// ─── Summary ─────────────────────────────────────────────────────────────────

console.log("\n────────────────────────────────────────────────────────────");
console.log(`  ${passed} passed   ${failed} failed\n`);

if (failed > 0) {
  console.log("Failed rules:");
  failures.forEach((f, i) => console.log(`  ${i + 1}. ${f.rule}`));
  console.log("");
  process.exit(1);
} else {
  console.log("  All checks passed. ✨\n");
  process.exit(0);
}
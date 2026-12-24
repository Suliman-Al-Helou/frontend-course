import fs from "node:fs";
import path from "node:path";

const projectRoot = process.cwd();
const srcDir = path.resolve(projectRoot, "src");
const baselinePath = path.resolve(projectRoot, "scripts/design-tokens.baseline.json");
const shouldUpdateBaseline = process.argv.includes("--update-baseline");
const shouldReport = process.argv.includes("--report");

const ALLOWED_EXTENSIONS = new Set([".ts", ".tsx", ".css"]);
const EXCLUDED_FILES = new Set(["src/app/globals.css", "src/types/api.generated.ts"]);
const SAMPLE_LIMIT = 5;

const RULES = {
  rawColorClasses: {
    label: "Raw Tailwind color classes",
    regex:
      /\b(bg|text|border)-(gray|slate|zinc|neutral|blue|indigo|purple|red|green|amber|yellow|emerald|orange|sky|rose|violet|cyan|teal|pink|fuchsia|lime)-[0-9]{2,3}\b/g,
  },
  hardcodedHex: {
    label: "Hardcoded hex colors",
    regex: /#[0-9a-fA-F]{3,6}\b/g,
    shouldIgnore(line, index) {
      const prefix = line.slice(Math.max(0, index - 8), index);
      return /href=["']$|url\($/.test(prefix);
    },
  },
  physicalDirection: {
    label: "Physical directional utilities (use logical RTL equivalents)",
    regex: /\b(pl|pr|ml|mr|left|right)-[0-9]+\b|\btext-(left|right)\b/g,
  },
};

function toPosixRelative(filePath) {
  return path.relative(projectRoot, filePath).split(path.sep).join("/");
}

function shouldExcludeFile(relativePath, entryName) {
  if (EXCLUDED_FILES.has(relativePath)) return true;
  if (/\.test\.|\.spec\./.test(entryName)) return true;
  return false;
}

function collectFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "__tests__") continue;
      results.push(...collectFiles(fullPath));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name);
      if (!ALLOWED_EXTENSIONS.has(ext)) continue;
      const relativePath = toPosixRelative(fullPath);
      if (shouldExcludeFile(relativePath, entry.name)) continue;
      results.push({ fullPath, relativePath });
    }
  }
  return results;
}

function scanSourceFiles() {
  const files = collectFiles(srcDir).sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  const counts = {};
  const samples = {};
  const fileTotals = new Map();

  for (const key of Object.keys(RULES)) {
    counts[key] = 0;
    samples[key] = [];
  }

  for (const { fullPath, relativePath } of files) {
    const content = fs.readFileSync(fullPath, "utf-8");
    const lines = content.split(/\r?\n/);

    for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
      const line = lines[lineIdx];
      for (const [ruleKey, rule] of Object.entries(RULES)) {
        rule.regex.lastIndex = 0;
        let match;
        while ((match = rule.regex.exec(line)) !== null) {
          if (rule.shouldIgnore?.(line, match.index)) continue;
          counts[ruleKey] += 1;
          if (!fileTotals.has(relativePath)) {
            fileTotals.set(relativePath, {
              total: 0,
              rawColorClasses: 0,
              hardcodedHex: 0,
              physicalDirection: 0,
            });
          }
          const entry = fileTotals.get(relativePath);
          entry.total += 1;
          entry[ruleKey] += 1;
          if (samples[ruleKey].length < SAMPLE_LIMIT) {
            samples[ruleKey].push(`${relativePath}:${lineIdx + 1}: ${match[0]}`);
          }
        }
      }
    }
  }

  return { fileCount: files.length, counts, samples, fileTotals };
}

if (!fs.existsSync(srcDir)) {
  console.error("\n=======================================================");
  console.error("❌ [DESIGN TOKEN GATE FAILURE]: src/ directory not found!");
  console.error("=======================================================\n");
  process.exit(1);
}

const { fileCount, counts, samples, fileTotals } = scanSourceFiles();

if (shouldReport) {
  const ranked = [...fileTotals.entries()].sort((a, b) => b[1].total - a[1].total);
  console.log(
    `\nDesign Token Report: ${ranked.length} files with violations (${fileCount} scanned)`,
  );
  console.log("-------------------------------------------------------");
  for (const [file, stat] of ranked) {
    console.log(
      `${String(stat.total).padStart(3)} | ${file}  (raw:${stat.rawColorClasses}, hex:${stat.hardcodedHex}, rtl:${stat.physicalDirection})`,
    );
  }
  console.log("-------------------------------------------------------");
  for (const key of Object.keys(RULES)) {
    console.log(`   - ${key}: ${counts[key]}`);
  }
  console.log("");
  process.exit(0);
}

if (shouldUpdateBaseline) {
  fs.writeFileSync(baselinePath, `${JSON.stringify(counts, null, 2)}\n`, "utf-8");
  console.log(
    `✅ [DESIGN TOKEN GATE]: Baseline updated (${fileCount} files scanned) -> scripts/design-tokens.baseline.json`,
  );
  for (const key of Object.keys(RULES)) {
    console.log(`   - ${key}: ${counts[key]}`);
  }
  process.exit(0);
}

if (!fs.existsSync(baselinePath)) {
  console.error("\n=======================================================");
  console.error("❌ [DESIGN TOKEN GATE FAILURE]: scripts/design-tokens.baseline.json is missing!");
  console.error("👉 Run `node scripts/check-design-tokens.mjs --update-baseline` to generate it.");
  console.error("=======================================================\n");
  process.exit(1);
}

const baseline = JSON.parse(fs.readFileSync(baselinePath, "utf-8"));
const regressions = [];
const improvements = [];

for (const [key, rule] of Object.entries(RULES)) {
  const current = counts[key];
  const base = baseline[key] ?? 0;
  const delta = current - base;

  if (delta > 0) {
    regressions.push({ key, label: rule.label, current, base, delta, samples: samples[key] });
  } else if (delta < 0) {
    improvements.push({ key, current, base, delta });
  }
}

if (regressions.length > 0) {
  console.error("\n=======================================================");
  console.error("❌ [DESIGN TOKEN GATE FAILURE]: Design token debt increased!");
  for (const item of regressions) {
    console.error(
      `\n• ${item.label} (${item.key}): ${item.base} -> ${item.current} (+${item.delta})`,
    );
    if (item.samples.length > 0) {
      console.error("  Sample occurrences:");
      for (const sample of item.samples) {
        console.error(`    - ${sample}`);
      }
    }
  }
  console.error(
    "\n👉 Replace raw colors, hex values, or physical directions with semantic tokens.",
  );
  console.error("=======================================================\n");
  process.exit(1);
}

console.log(`✅ [DESIGN TOKEN GATE PASSED]: ${fileCount} files checked against baseline.`);
for (const key of Object.keys(RULES)) {
  console.log(`   - ${key}: ${counts[key]} / ${baseline[key] ?? 0}`);
}

if (improvements.length > 0) {
  console.log(
    "\n🎉 Nice work! Design token debt decreased. Consider running `node scripts/check-design-tokens.mjs --update-baseline` to lock in the improvement:",
  );
  for (const item of improvements) {
    console.log(`   - ${item.key}: ${item.base} -> ${item.current} (${item.delta})`);
  }
}

process.exit(0);

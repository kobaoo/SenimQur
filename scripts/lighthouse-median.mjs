// Lighthouse N раз подряд, печатает медиану. Нужен запущенный `npm run build && npm start`.
// Запуск: node scripts/lighthouse-median.mjs <url> <email> <пароль> <метка> [прогонов=5] [mobile|desktop] [simulate|devtools]
// simulate — Lighthouse рассчитывает медленную сеть и процессор, devtools — замедляет их по-настоящему.
// Для публичной страницы вместо email и пароля укажите «-».
// Отчёт медианного прогона сохраняется в docs/perf/lighthouse/<метка>.html и .json.
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const [pageUrl, email, password, label, runsArg = "5", device = "mobile", throttling = "simulate"] =
  process.argv.slice(2);
if (!pageUrl || !email || !password || !label) {
  console.error("Использование: node scripts/lighthouse-median.mjs <url> <email> <пароль> <метка> [прогонов] [mobile|desktop] [simulate|devtools]");
  process.exit(1);
}

async function getSessionCookie() {
  const login = await fetch(`${new URL(pageUrl).origin}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!login.ok) throw new Error(`Вход не удался: ${login.status}`);
  return login.headers.get("set-cookie").split(";")[0];
}

const METRICS = {
  performance: (r) => r.categories.performance.score * 100,
  accessibility: (r) => r.categories.accessibility.score * 100,
  bestPractices: (r) => r.categories["best-practices"].score * 100,
  seo: (r) => r.categories.seo.score * 100,
  fcpMs: (r) => r.audits["first-contentful-paint"].numericValue,
  lcpMs: (r) => r.audits["largest-contentful-paint"].numericValue,
  tbtMs: (r) => r.audits["total-blocking-time"].numericValue,
  cls: (r) => r.audits["cumulative-layout-shift"].numericValue,
  speedIndexMs: (r) => r.audits["speed-index"].numericValue,
  domNodes: (r) => r.audits["dom-size"].numericValue,
  mainThreadMs: (r) => r.audits["mainthread-work-breakdown"].numericValue,
  scriptKb: (r) =>
    r.audits["resource-summary"].details.items.find((i) => i.resourceType === "script")
      .transferSize / 1024,
};

const workDir = join(tmpdir(), `lh-${label}`);
rmSync(workDir, { recursive: true, force: true });
mkdirSync(workDir, { recursive: true });
// Через файл, а не строкой: на Windows оболочка портит кавычки в JSON.
const headersFile = join(workDir, "headers.json");
const headers = email === "-" ? {} : { Cookie: await getSessionCookie() };
writeFileSync(headersFile, JSON.stringify(headers));

const runs = [];
for (let i = 1; i <= Number(runsArg); i++) {
  const base = join(workDir, `run-${i}`);
  try {
    execFileSync(
      "npx",
      [
        "--yes",
        "lighthouse@12",
        pageUrl,
        "--quiet",
        "--only-categories=performance,accessibility,best-practices,seo",
        ...(device === "desktop" ? ["--preset=desktop"] : []),
      `--throttling-method=${throttling}`,
        "--output=json",
        "--output=html",
        `--output-path=${base}`,
        `--extra-headers=${headersFile}`,
        "--chrome-flags=--headless=new",
      ],
      { stdio: "inherit", shell: process.platform === "win32" },
    );
  } catch (error) {
    // На Windows Lighthouse иногда завершается с ошибкой, когда отчёт уже записан.
    if (!existsSync(`${base}.report.json`)) throw error;
  }
  const report = JSON.parse(readFileSync(`${base}.report.json`, "utf8"));
  const values = Object.fromEntries(Object.entries(METRICS).map(([k, get]) => [k, get(report)]));
  runs.push({ base, values });
  console.log(`прогон ${i}:`, values);
}

const median = (list) => {
  const sorted = [...list].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};
const summary = Object.fromEntries(
  Object.keys(METRICS).map((k) => [k, Number(median(runs.map((r) => r.values[k])).toFixed(3))]),
);

// Отчёт сохраняем от прогона с медианным Performance, чтобы скриншот соответствовал таблице.
const medianRun = runs.find((r) => r.values.performance === summary.performance) ?? runs[0];
mkdirSync("docs/perf/lighthouse", { recursive: true });
copyFileSync(`${medianRun.base}.report.html`, `docs/perf/lighthouse/${label}.html`);
copyFileSync(`${medianRun.base}.report.json`, `docs/perf/lighthouse/${label}.json`);

console.log(`\nМедиана (${label}):`, JSON.stringify(summary));

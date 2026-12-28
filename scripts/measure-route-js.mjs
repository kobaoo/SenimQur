// Размер JS, который браузер загружает при первом открытии страницы (теги <script> в HTML).
// Чанки, подгружаемые позже через React.lazy, сюда не входят — так и задумано.
// Для публичной страницы вместо email и пароля укажите «-».
// Запуск: node scripts/measure-route-js.mjs http://localhost:3000/readings <email> <пароль>
import { gzipSync } from "node:zlib";

const [pageUrl, email, password] = process.argv.slice(2);
if (!pageUrl || !email || !password) {
  console.error("Использование: node scripts/measure-route-js.mjs <url страницы> <email> <пароль>");
  process.exit(1);
}

const origin = new URL(pageUrl).origin;
const headers = {};
if (email !== "-") {
  const login = await fetch(`${origin}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!login.ok) throw new Error(`Вход не удался: ${login.status}`);
  headers.cookie = login.headers.get("set-cookie").split(";")[0];
}

const html = await (await fetch(pageUrl, { headers })).text();
const sources = [...new Set([...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => m[1]))];

let raw = 0;
let gzip = 0;
for (const src of sources) {
  const body = Buffer.from(await (await fetch(new URL(src, origin))).arrayBuffer());
  raw += body.length;
  gzip += gzipSync(body).length;
}

const kb = (bytes) => (bytes / 1024).toFixed(1);
console.log(`${pageUrl}: ${sources.length} скриптов, ${kb(raw)} KB (gzip ${kb(gzip)} KB)`);

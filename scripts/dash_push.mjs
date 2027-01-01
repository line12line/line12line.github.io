// Ранкові сповіщення дашборда: завдання на сьогодні та прострочені (у перший день, далі раз на три дні).
// Доступ до бази лише для читання, через Workload Identity Federation: без паролів і ключів у репозиторії.
// Пробне сповіщення власнику: зміна цього файла з позначкою [перевірка сповіщень] в описі (остання – 01.01.2027).
// Журнали запусків публічні, тому тут виводимо тільки кількість, без назв завдань, імен і адрес.
import { pathToFileURL } from "node:url";

const PROJECT = "line12-7880b", NUMBER = "1023157702029";
const AUD = `//iam.googleapis.com/projects/${NUMBER}/locations/global/workloadIdentityPools/github/providers/line12`;

export const kyivDay = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Kyiv", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
const num = s => { const [y, m, d] = s.split("-").map(Number); return Date.UTC(y, m - 1, d) / 864e5; };
const days = n => n + " " + (n % 10 === 1 && n % 100 !== 11 ? "день" : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? "дні" : "днів");

// Повідомлення для однієї людини або null, якщо нагадувати немає про що
export function message(tasks, name, today) {
  const mine = tasks.filter(t => t.who === name && t.state === "doing" && t.due).map(t => ({ ...t, late: num(today) - num(t.due) })).sort((a, b) => b.late - a.late);
  const now = mine.filter(t => t.late === 0), late = mine.filter(t => t.late > 0 && (t.late - 1) % 3 === 0);
  if (!now.length && !late.length) return null;
  const cut = s => s.length > 70 ? s.slice(0, 68).trimEnd() + "…" : s;
  const all = [...now.map(t => "Сьогодні: " + cut(t.title)), ...late.map(t => `Прострочено на ${days(t.late)}: ${cut(t.title)}`)];
  const body = all.slice(0, 4).join("\n") + (all.length > 4 ? `\nІ ще ${all.length - 4}` : "");
  return { title: late.length && now.length ? "Завдання на сьогодні та прострочені" : late.length ? "Прострочені завдання" : "Завдання на сьогодні", body };
}

const val = v => "stringValue" in v ? v.stringValue : "integerValue" in v ? Number(v.integerValue) : "doubleValue" in v ? v.doubleValue : "booleanValue" in v ? v.booleanValue : null;
const plain = d => Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, val(v)]));

async function token() {
  const r = await fetch(process.env.ACTIONS_ID_TOKEN_REQUEST_URL + "&audience=" + encodeURIComponent("https:" + AUD), { headers: { Authorization: "Bearer " + process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN } });
  const jwt = (await r.json()).value;
  const s = await fetch("https://sts.googleapis.com/v1/token", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
    grantType: "urn:ietf:params:oauth:grant-type:token-exchange", audience: AUD, scope: "https://www.googleapis.com/auth/datastore",
    requestedTokenType: "urn:ietf:params:oauth:token-type:access_token", subjectTokenType: "urn:ietf:params:oauth:token-type:jwt", subjectToken: jwt }) });
  const j = await s.json();
  if (!j.access_token) throw new Error("Google не видав доступ: " + s.status + " " + (j.error || ""));
  return j.access_token;
}

async function main() {
  const t = await token(), base = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents/`;
  const get = async p => { const r = await fetch(base + p, { headers: { Authorization: "Bearer " + t } }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`База відповіла ${r.status} (${p.split("?")[0]}): ${j.error?.status || ""} ${j.error?.message || ""}`); return j; };
  const list = async c => { let out = [], page = ""; do { const j = await get(`${c}?pageSize=300${page && "&pageToken=" + encodeURIComponent(page)}`); out.push(...(j.documents || []).map(plain)); page = j.nextPageToken || ""; } while (page); return out; };
  const [tasks, members, subs, keys] = [await list("dashTasks"), await list("dashMembers"), await list("dashPush"), plain(await get("dashKeys/push"))];
  const mode = process.env.MODE || "dry", test = (process.env.TEST_TO || "").toLowerCase(), today = kyivDay();
  const { default: webpush } = await import("web-push");
  webpush.setVapidDetails("https://line12line.github.io/dashboard/", keys.publicKey, keys.privateKey);
  let ok = 0, bad = 0, people = 0;
  for (const m of members) {
    const msg = mode === "test" ? (m.email === test ? { title: "12 лінія: дашборд", body: "Перевірка: сповіщення про термінові завдання працюють." } : null) : message(tasks, m.name, today);
    const to = subs.filter(s => s.email === m.email);
    if (!msg || !to.length) continue;
    people++;
    if (mode === "dry") continue;
    for (const s of to) {
      try { await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(msg), { TTL: 6 * 3600, urgency: "high" }); ok++; }
      catch (e) { bad++; console.log("Не доставлено, код", e.statusCode || "невідомо"); }
    }
  }
  console.log(`Режим ${mode}. Завдань: ${tasks.length}, людей: ${members.length}, телефонів: ${subs.length}. Кому є що нагадати: ${people}. Надіслано: ${ok}, помилок: ${bad}.`);
  if (bad && !ok) process.exitCode = 1;
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();

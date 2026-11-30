#!/usr/bin/env python3
"""Автоматичний переклад вмісту сайту «12 лінія» англійською.

Читає вміст сайту з Firestore (site/content), перекладає нові або змінені тексти
через DeepL і записує i18n/en.json. Уже перекладене не перекладається вдруге.

Ручні виправлення перекладу: i18n/en-overrides.json, формат
{"український текст повністю": "English text"} або {"ключ перекладу": "English text"}
— вони завжди мають пріоритет над DeepL.

Змінна середовища DEEPL_KEY — ключ DeepL API (безкоштовний ключ закінчується на ":fx").
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "i18n", "en.json")
OVR = os.path.join(ROOT, "i18n", "en-overrides.json")
PROJECT = "line12-7880b"
API_KEY = "AIzaSyDNqZhLRCRI8S5JN67x_WmMI27CFEhdlgo"  # публічний ключ веб-застосунку (той самий, що в config.js)
DOC_URL = f"https://firestore.googleapis.com/v1/projects/{PROJECT}/databases/(default)/documents/site/content"
MAX_CHARS = 200_000  # запобіжник: не витратити місячний ліміт DeepL за один запуск

# Виправлення типових скорочень після DeepL (лише цілі слова).
FIXES = [
    (r"\bOTG\b", "territorial community"),
    (r"\bOTH\b", "territorial community"),
    (r"\bKOVA\b", "Kyiv Regional Military Administration"),
    (r"\bKODA\b", "Kyiv Regional State Administration"),
    (r"\bFAP\b", "rural health post"),
    (r"\b([Cc])ivic initiative", lambda m: ("C" if m.group(1) == "C" else "c") + "ommunity initiative"),
    # Єдині назви по всьому сайту
    # «12 лінія» — назва вулиці, тому «12th Line»
    (r"\b(?:12 Lines|Line 12|12 Line|12th Lines)\b", "12th Line"),
    (r"[“\"]12th Line[”\"](?= team)", "12th Line"),
    (r"\bKolonshchina\b", "Kolonshchyna"),
    (r"\bKolonshchyn(?:sky|skyi|ska)? (Lyceum|Starosta District)", r"Kolonshchyna \1"),
    (r"\bKolonshchyna [Aa]dministrative [Dd]istrict", "Kolonshchyna Starosta District"),
    (r"\b(?:the )?[Hh]igh [Ss]chool\b", "the lyceum"),
    (r"\bGarbarov[eo]? Lake\b", "Harbarove Lake"),
    (r"\b(?:Avenue|Alley) of Remembrance\b|\bMemorial (?:Walkway|Avenue)\b", "Memorial Alley"),
    (r"\bfuture Avenue\b", "future Memorial Alley"),
    (r"\b(?:Cultural|Culture) Center\b", "House of Culture"),
    (r"\b(?:[Tt]he )?(?:[Mm]ayor of Makariv|Makariv (?:town mayor|village head|settlement head)|head of the Makariv settlement)\b",
     lambda m: ("The" if m.group(0).startswith("The") else "the") + " head of the Makariv community"),
    (r"\bamalgamated territorial community\b", "territorial community"),
    (r"\bMaryanivka\b", "Marianivka"),
    (r"(\d+(?:[.,]\d+)?) million hryvnias?\b", r"UAH \1 million"),
    (r"\bMakariv (?:Town|Village|town|village) Council\b", "Makariv Settlement Council"),
]


def hk(s: str) -> str:
    """Ключ перекладу. Має збігатися з hk() у i18n.js."""
    b = s.encode("utf-8")
    h = 0x811C9DC5
    for x in b:
        h ^= x
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}." + base36(len(b))


def base36(n: int) -> str:
    d = "0123456789abcdefghijklmnopqrstuvwxyz"
    out = ""
    while True:
        n, r = divmod(n, 36)
        out = d[r] + out
        if n == 0:
            return out


def http(url, data=None, headers=None, method=None):
    body = None
    if data is not None:
        body = json.dumps(data).encode("utf-8")
        headers = {"Content-Type": "application/json", **(headers or {})}
    req = urllib.request.Request(url, data=body, headers=headers or {}, method=method)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode("utf-8"))


def fs_value(v):
    if "stringValue" in v:
        return v["stringValue"]
    if "integerValue" in v:
        return int(v["integerValue"])
    if "doubleValue" in v:
        return v["doubleValue"]
    if "booleanValue" in v:
        return v["booleanValue"]
    if "nullValue" in v:
        return None
    if "arrayValue" in v:
        return [fs_value(x) for x in v["arrayValue"].get("values", [])]
    if "mapValue" in v:
        return {k: fs_value(x) for k, x in v["mapValue"].get("fields", {}).items()}
    return None


def load_content():
    try:
        doc = http(DOC_URL)
    except urllib.error.HTTPError as e:
        if e.code not in (401, 403):
            raise
        # База вимагає входу: анонімний вхід, як у відвідувача сайту.
        tok = http(f"https://identitytoolkit.googleapis.com/v1/accounts:signUp?key={API_KEY}", {"returnSecureToken": True})
        doc = http(DOC_URL, headers={"Authorization": "Bearer " + tok["idToken"]})
    return {k: fs_value(v) for k, v in doc.get("fields", {}).items()}


def strings(c):
    out = []
    for f in ("title", "sub", "formIntro", "fallback", "footer", "about", "history", "contacts"):
        out.append(c.get(f))
    for cat in c.get("cats") or []:
        out.append((cat or {}).get("name"))
    for x in c.get("items") or []:
        x = x or {}
        out += [x.get("title"), x.get("ask")]
        out += list(x.get("notes") or [])
        out += [(d or {}).get("t") for d in (x.get("docs") or [])]
    seen, res = set(), []
    for s in out:
        if isinstance(s, str) and s.strip() and re.search(r"[А-Яа-яІіЇїЄєҐґ]", s) and s not in seen:
            seen.add(s)
            res.append(s)
    return res


def deepl(texts, key):
    host = "https://api-free.deepl.com" if key.endswith(":fx") else "https://api.deepl.com"
    res = []
    for i in range(0, len(texts), 40):
        batch = texts[i:i + 40]
        for attempt in range(4):
            try:
                r = http(host + "/v2/translate",
                         {"text": batch, "source_lang": "UK", "target_lang": "EN-US", "preserve_formatting": True},
                         headers={"Authorization": "DeepL-Auth-Key " + key})
                break
            except urllib.error.HTTPError as e:
                if e.code in (429, 500, 502, 503, 504) and attempt < 3:
                    time.sleep(5 * (attempt + 1))
                    continue
                raise SystemExit(f"DeepL повернув помилку {e.code}: {e.read().decode('utf-8', 'replace')[:300]}")
        res += [t["text"] for t in r["translations"]]
    return res


def fix(t):
    for a, b in FIXES:
        t = re.sub(a, b, t)
    return t


def main():
    key = os.environ.get("DEEPL_KEY", "").strip()
    c = load_content()
    src = strings(c)
    old = {}
    if os.path.exists(OUT):
        old = (json.load(open(OUT, encoding="utf-8")) or {}).get("t", {})
    ovr = json.load(open(OVR, encoding="utf-8")) if os.path.exists(OVR) else {}

    new, todo = {}, []
    for s in src:
        k = hk(s)
        if s in ovr and ovr[s]:
            new[k] = ovr[s]
        elif k in ovr and ovr[k]:
            new[k] = ovr[k]
        elif k in old:
            new[k] = old[k]
        else:
            todo.append(s)

    if todo:
        chars = sum(len(s) for s in todo)
        print(f"Потрібно перекласти: {len(todo)} текстів, {chars} символів")
        if not key:
            raise SystemExit("Немає ключа DeepL. Додайте секрет DEEPL_KEY у налаштуваннях репозиторію (Settings → Secrets and variables → Actions).")
        if chars > MAX_CHARS:
            raise SystemExit(f"Забагато тексту за раз ({chars} символів) — зупинено, щоб не вичерпати ліміт DeepL.")
        for s, t in zip(todo, deepl(todo, key)):
            new[hk(s)] = fix(t)
    else:
        print("Нових текстів для перекладу немає")

    new = dict(sorted(new.items()))
    if new == old:
        print("Переклад актуальний, змін немає")
        return
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"updated": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "t": new}, f, ensure_ascii=False, indent=1)
        f.write("\n")
    print(f"Записано {len(new)} перекладів (було {len(old)})")


if __name__ == "__main__":
    sys.exit(main())

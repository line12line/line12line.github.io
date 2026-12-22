// Англійська версія сайту «12 лінія».
// Інтерфейс перекладено тут вручну (UI_EN). Вміст (ініціативи, тексти сторінок) перекладає
// GitHub Actions через DeepL і зберігає у файлі i18n/en.json (ключ — хеш українського тексту).
// Адмінпанель завжди українською.
(function () {
  "use strict";
  var KEY = "lang";
  var qs = new URLSearchParams(location.search);
  var q = (qs.get("lang") || "").toLowerCase();
  // Мова визначається лише посиланням: без ?lang=en сайт завжди українською.
  try { localStorage.removeItem(KEY); } catch (e) {}
  var EN = q === "en";

  var UI_EN = {
    "12 лінія": "12th Line",
    "Громадська ініціатива\nрозвитку села Колонщина,\nа також сіл нашого старостату: Березівка, Марʼянівка, Миколаївка.\nМакарівська ОТГ, Київська область":
      "A community initiative\nfor the development of Kolonshchyna village\nand the other villages of our starosta district: Berezivka, Marianivka, and Mykolaivka.\nMakariv Territorial Community, Kyiv Oblast",
    "На головну": "Home",
    "Подати ініціативу": "Submit an initiative",
    "Підсумок статусів ініціатив": "Summary of initiative statuses",
    "Пошук: озеро, освітлення, ліцей…": "Search: lake, lighting, school…",
    "Пошук ініціатив": "Search initiatives",
    "Категорія": "Category",
    "Про нас": "About us",
    "Історія Колонщини": "History of Kolonshchyna",
    "Контакти": "Contacts",
    "Тема": "Subject",
    "Наприклад: яма на вул. Шевченка біля зупинки": "For example: a pothole on Shevchenka St. near the bus stop",
    "Що не так і що пропонуєте": "What is wrong and what do you suggest",
    "Де саме, з якого часу, кого стосується, що могло б допомогти": "Where exactly, since when, who is affected, what could help",
    "Ваше ім'я": "Your name",
    "Телефон *": "Phone *",
    "Обов'язкове поле. Бачать лише адміністратори сайту — щоб уточнити деталі": "Required. Only site administrators can see it, to clarify the details",
    "Готовий(-а) долучитися до вирішення": "I am ready to help solve it",
    "Надіслати на розгляд": "Submit for review",
    "Інформація": "Information",
    "Адмінпанель": "Admin panel",
    "Вхід для адміністраторів": "Administrator login",
    "Фото": "Photo",
    "Закрити": "Close",
    "Виконано": "Done",
    "В роботі": "In progress",
    "Чекаємо рішення влади": "Awaiting official decision",
    "Нове, готуємо": "New, in preparation",
    "Надійшла": "Received",
    "На розгляді": "Under review",
    "Взято в роботу": "Accepted",
    "Відхилено": "Declined",
    "Усі категорії": "All categories",
    "Розділи": "Sections",
    "Усі": "All",
    "Інше": "Other",
    "Документ": "Document",
    "Що зроблено": "What has been done",
    "Координатор проєкту:": "Project coordinator:",
    "Координаторка проєкту:": "Project coordinator:",
    "Координатори проєкту:": "Project coordinators:",
    "Нічого не знайдено. Спробуйте інше слово або скиньте фільтр.": "Nothing found. Try another word or reset the filter.",
    "Голосування тимчасово недоступне. Оновіть сторінку": "Voting is temporarily unavailable. Please refresh the page",
    "Ваш голос враховано": "Your vote has been counted",
    "Голос скасовано": "Vote withdrawn",
    "Не вдалося проголосувати": "Could not vote",
    "Ваші подані ініціативи": "Your submitted initiatives",
    "Вкажіть тему й опишіть ініціативу хоча б одним реченням.": "Please enter a subject and describe the initiative in at least one sentence.",
    "Вкажіть номер телефону, щоб ми могли з вами зв'язатися.": "Please enter your phone number so we can contact you.",
    "Дякуємо! Ініціативу подано.": "Thank you! Your initiative has been submitted.",
    "Статус розгляду з'явиться нижче.": "The review status will appear below.",
    "Автоматичне надсилання тут недоступне.": "Automatic sending is not available here.",
    "Скопіювати текст": "Copy text",
    "Скопійовано": "Copied",
    "Виділіть текст вище й скопіюйте вручну": "Select the text above and copy it manually"
  };
  var UI_RX = [
    [/^Всього ініціатив: (\d+)$/, function (m) { return "Total initiatives: " + m[1]; }],
    [/^Підтримую ініціативу · голосів: (\d+)$/, function (m) { return "I support this initiative · votes: " + m[1]; }],
    [/^Підтримую ініціативу, (\d+)%$/, function (m) { return "I support this initiative, " + m[1] + "%"; }],
    [/^Ініціатива неактуальна · голосів: (\d+)$/, function (m) { return "This initiative is not relevant · votes: " + m[1]; }],
    [/^Ініціатива неактуальна, (\d+)%$/, function (m) { return "This initiative is not relevant, " + m[1] + "%"; }],
    [/^Відкрити фото: ([\s\S]*)$/, function (m) { return "Open photo: " + m[1]; }],
    [/^Вийти \((.+)\)$/, function (m) { return "Sign out (" + m[1] + ")"; }],
    [/^Скопіюйте текст і надішліть його: ([\s\S]*)\.$/, function (m) { return "Copy the text and send it to: " + tr(m[1]) + "."; }],
    [/^(\d{1,2}\.\d{1,2}\.\d{4}) · (.+)$/, function (m) { return m[1] + " · " + ui(m[2]); }],
    [/^(.+) · (\d+)$/, function (m) { return ui(m[1]) + " · " + m[2]; }]
  ];

  // Ключ перекладу: FNV-1a (32 біти) від UTF-8 тексту + довжина в байтах. Такий самий у scripts/translate_en.py.
  var enc = typeof TextEncoder !== "undefined" ? new TextEncoder() : null;
  var keyCache = new Map();
  function hk(s) {
    var k = keyCache.get(s);
    if (k) return k;
    var b = enc.encode(s), h = 0x811c9dc5;
    for (var i = 0; i < b.length; i++) { h ^= b[i]; h = Math.imul(h, 0x01000193) >>> 0; }
    k = ("0000000" + h.toString(16)).slice(-8) + "." + b.length.toString(36);
    keyCache.set(s, k);
    return k;
  }

  var TR = null;
  function ui(s) { return Object.prototype.hasOwnProperty.call(UI_EN, s) ? UI_EN[s] : s; }
  function tr(s) {
    if (!EN || typeof s !== "string" || !s) return s;
    if (Object.prototype.hasOwnProperty.call(UI_EN, s)) return UI_EN[s];
    if (TR && enc) { var t = TR[hk(s)]; if (typeof t === "string" && t) return t; }
    return s;
  }
  function uiText(t) {
    if (Object.prototype.hasOwnProperty.call(UI_EN, t)) return UI_EN[t];
    for (var i = 0; i < UI_RX.length; i++) { var m = UI_RX[i][0].exec(t); if (m) { var r = UI_RX[i][1](m); if (r !== t) return r; } }
    return null;
  }

  // Перекладена копія вмісту для показу. Оригінал (той, що зберігається в базі) не змінюється.
  function view(C, adminMode) {
    if (!EN || adminMode || !C) return C;
    var v = JSON.parse(JSON.stringify(C));
    ["title", "sub", "formIntro", "fallback", "footer", "about", "history", "contacts"].forEach(function (f) { v[f] = tr(v[f]); });
    (v.cats || []).forEach(function (c) { c.name = tr(c.name); });
    (v.items || []).forEach(function (x) {
      x.title = tr(x.title); x.ask = tr(x.ask);
      x.notes = (x.notes || []).map(tr);
      x.docs = (x.docs || []).map(function (d) { return Object.assign({}, d, { t: tr(d.t || "Документ") }); });
    });
    return v;
  }

  // Переклад інтерфейсу в документі (тексти й підписи), крім адмінпанелі та полів введення.
  var SKIP = "#v-admin, textarea, script, style, #langBtn";
  var ATTRS = ["placeholder", "aria-label", "title", "alt"];
  function skip(el) { return !el || (el.closest && el.closest(SKIP)); }
  function doText(n) {
    if (skip(n.parentElement)) return;
    var raw = n.nodeValue, t = raw.trim();
    if (!t || !/[А-Яа-яІіЇїЄєҐґ]/.test(t)) return;
    var en = uiText(t);
    if (en != null && en !== t) n.nodeValue = raw.replace(t, en);
  }
  function doEl(el) {
    if (skip(el)) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var a = el.getAttribute(ATTRS[i]);
      if (a && /[А-Яа-яІіЇїЄєҐґ]/.test(a)) { var en = uiText(a.trim()); if (en != null) el.setAttribute(ATTRS[i], en); }
    }
  }
  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1) return;
    doEl(root);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    var n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) doText(n); else doEl(n); }
  }

  function setLang(l) {
    var u = new URL(location.href);
    if (l === "en") u.searchParams.set("lang", "en"); else u.searchParams.delete("lang");
    location.replace(u.toString());
  }

  var css = document.createElement("style");
  css.textContent = "header .wrap{position:relative}header.band{padding-top:72px}#langBtn{position:absolute;left:0;top:-48px;background:transparent;color:#fff;border:1.5px solid rgba(255,255,255,.6);border-radius:999px;font-family:inherit;font-weight:800;font-size:14px;line-height:1;letter-spacing:.04em;padding:9px 14px;min-height:40px;min-width:52px;cursor:pointer}#langBtn:hover{background:rgba(255,255,255,.14)}#langBtn:focus-visible{outline:3px solid #fff;outline-offset:2px}@media(max-width:600px){header.band{padding-top:76px}#langBtn{top:-60px}}";
  document.head.appendChild(css);

  var ready = Promise.resolve();
  if (EN) {
    document.documentElement.lang = "en";
    ready = fetch("i18n/en.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { TR = (j && j.t) || {}; }).catch(function () { TR = {}; });
  }

  function start() {
    var wrap = document.querySelector("header .wrap");
    if (wrap && !document.getElementById("langBtn")) {
      var b = document.createElement("button");
      b.type = "button"; b.id = "langBtn"; b.lang = EN ? "uk" : "en";
      b.textContent = EN ? "UA" : "EN";
      b.setAttribute("aria-label", EN ? "Українська версія" : "English version");
      b.addEventListener("click", function () { setLang(EN ? "uk" : "en"); });
      wrap.insertBefore(b, wrap.firstChild);
    }
    if (!EN) return;
    walk(document.body);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === "characterData") doText(m.target);
        else if (m.type === "attributes") doEl(m.target);
        else m.addedNodes.forEach(walk);
      });
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  window.I18N = { isEN: function () { return EN; }, tr: tr, view: view, set: setLang, ready: ready, start: start };
})();

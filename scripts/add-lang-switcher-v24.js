const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = `<style id="rb-lang-switcher-v24-css">
  .rb-lang-bar-v24 {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
    padding: 3px 6px;
    border-radius: 999px;
    background: rgba(8, 12, 24, 0.92);
    border: 1px solid rgba(255, 209, 102, 0.45);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
    flex-wrap: nowrap;
    z-index: 50;
  }
  .rb-lang-btn-v24 {
    appearance: none;
    border: 0;
    background: transparent;
    color: #cbd5e1;
    font-family: 'Chakra Petch', 'Inter', system-ui, sans-serif;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.05em;
    padding: 4px 7px;
    border-radius: 999px;
    cursor: pointer;
    line-height: 1;
    transition: background 0.15s ease, color 0.15s ease;
  }
  .rb-lang-btn-v24:hover {
    color: #ffffff;
    background: rgba(255, 42, 85, 0.35);
  }
  .rb-lang-btn-v24.is-active {
    color: #070910;
    background: #ffd166;
  }
</style>`;

const clientCode = `(function () {
  if (window.__rbLangSwitcherV24Ready) return;
  window.__rbLangSwitcherV24Ready = true;

  var STORAGE_KEY = "rb_site_lang_v24";
  var LANGS = [
    { code: "bg", label: "BG", dir: "ltr" },
    { code: "en", label: "ENG", dir: "ltr" },
    { code: "de", label: "DE", dir: "ltr" },
    { code: "fr", label: "FR", dir: "ltr" },
    { code: "es", label: "ES", dir: "ltr" },
    { code: "it", label: "IT", dir: "ltr" },
    { code: "tr", label: "TR", dir: "ltr" },
    { code: "ar", label: "AR", dir: "rtl" }
  ];

  var DICT = {
    bg: {
      "Начало": "Начало",
      "Имоти": "Имоти",
      "Услуги": "Услуги",
      "Акаунт на регистрираните": "Акаунт на регистрираните",
      "Канали / Сайтове": "Канали / Сайтове",
      "HOME (FREE обяви)": "HOME (FREE обяви)",
      "Търсене на имот (Заявка)": "Търсене на имот (Заявка)",
      "Абонаменти (PayPal / Карти / Stars / Keeper)": "Абонаменти (PayPal / Карти / Stars / Keeper)",
      "Услуги (VIP)": "Услуги (VIP)",
      "+ VIP обява": "+ VIP обява",
      "Регистрация / Вход": "Регистрация / Вход",
      "Всички сделки": "Всички сделки",
      "Продажба": "Продажба",
      "Отвори в прозорец": "Отвори в прозорец"
    },
    en: {
      "Начало": "Home",
      "Имоти": "Properties",
      "Услуги": "Services",
      "Акаунт на регистрираните": "Member Account",
      "Канали / Сайтове": "Channels / Sites",
      "HOME (FREE обяви)": "HOME (FREE Listings)",
      "Търсене на имот (Заявка)": "Property Search (Request)",
      "Абонаменти (PayPal / Карти / Stars / Keeper)": "Plans (PayPal / Cards / Stars / Keeper)",
      "Услуги (VIP)": "VIP Services",
      "+ VIP обява": "+ VIP Listing",
      "Регистрация / Вход": "Register / Login",
      "Всички сделки": "All Deals",
      "Продажба": "Sale",
      "Отвори в прозорец": "Open in Window"
    },
    de: {
      "Начало": "Start",
      "Имоти": "Immobilien",
      "Услуги": "Leistungen",
      "Акаунт на регистрираните": "Mitgliedskonto",
      "Канали / Сайтове": "Kanäle / Seiten",
      "HOME (FREE обяви)": "HOME (Gratis-Inserate)",
      "Търсене на имот (Заявка)": "Immobiliensuche (Anfrage)",
      "Абонаменти (PayPal / Карти / Stars / Keeper)": "Abos (PayPal / Karten / Stars / Keeper)",
      "Услуги (VIP)": "VIP-Dienste",
      "+ VIP обява": "+ VIP-Inserat",
      "Регистрация / Вход": "Registrieren / Login",
      "Всички сделки": "Alle Angebote",
      "Продажба": "Kauf",
      "Отвори в прозорец": "Im Fenster öffnen"
    },
    fr: {
      "Начало": "Accueil",
      "Имоти": "Biens",
      "Услуги": "Services",
      "Акаунт на регистрираните": "Compte Membre",
      "Канали / Сайтове": "Canaux / Sites",
      "HOME (FREE обяви)": "HOME (Annonces GRATUITES)",
      "Търсене на имот (Заявка)": "Recherche de bien (Demande)",
      "Абонаменти (PayPal / Карти / Stars / Keeper)": "Abonnements (PayPal / Cartes / Stars / Keeper)",
      "Услуги (VIP)": "Services VIP",
      "+ VIP обява": "+ Annonce VIP",
      "Регистрация / Вход": "Inscription / Connexion",
      "Всички сделки": "Toutes offres",
      "Продажба": "Vente",
      "Отвори в прозорец": "Ouvrir en fenêtre"
    },
    es: {
      "Начало": "Inicio",
      "Имоти": "Propiedades",
      "Услуги": "Servicios",
      "Акаунт на регистрираните": "Cuenta de Usuarios",
      "Канали / Сайтове": "Canales / Sitios",
      "HOME (FREE обяви)": "HOME (Anuncios GRATIS)",
      "Търсене на имот (Заявка)": "Buscar propiedad (Solicitud)",
      "Абонаменти (PayPal / Карти / Stars / Keeper)": "Planes (PayPal / Tarjetas / Stars / Keeper)",
      "Услуги (VIP)": "Servicios VIP",
      "+ VIP обява": "+ Anuncio VIP",
      "Регистрация / Вход": "Registro / Acceso",
      "Всички сделки": "Todas las operaciones",
      "Продажба": "Venta",
      "Отвори в прозорец": "Abrir en ventana"
    },
    it: {
      "Начало": "Home",
      "Имоти": "Immobili",
      "Услуги": "Servizi",
      "Акаунт на регистрираните": "Account Utenti",
      "Канали / Сайтове": "Canali / Siti",
      "HOME (FREE обяви)": "HOME (Annunci GRATIS)",
      "Търсене на имот (Заявка)": "Ricerca immobile (Richiesta)",
      "Абонаменти (PayPal / Карти / Stars / Keeper)": "Abbonamenti (PayPal / Carte / Stars / Keeper)",
      "Услуги (VIP)": "Servizi VIP",
      "+ VIP обява": "+ Annuncio VIP",
      "Регистрация / Вход": "Registrazione / Accesso",
      "Всички сделки": "Tutte le trattative",
      "Продажба": "Vendita",
      "Отвори в прозорец": "Apri in finestra"
    },
    tr: {
      "Начало": "Ana Sayfa",
      "Имоти": "İlanlar",
      "Услуги": "Hizmetler",
      "Акаунт на регистрираните": "Üye Hesabı",
      "Канали / Сайтове": "Kanallar / Siteler",
      "HOME (FREE обяви)": "HOME (Ücretsiz İlanlar)",
      "Търсене на имот (Заявка)": "Emlak Arama (Talep)",
      "Абонаменти (PayPal / Карти / Stars / Keeper)": "Paketler (PayPal / Kartlar / Stars / Keeper)",
      "Услуги (VIP)": "VIP Hizmetler",
      "+ VIP обява": "+ VIP İlan",
      "Регистрация / Вход": "Kayıt / Giriş",
      "Всички сделки": "Tüm İşlemler",
      "Продажба": "Satılık",
      "Отвори в прозорец": "Pencerede Aç"
    },
    ar: {
      "Начало": "الرئيسية",
      "Имоти": "العقارات",
      "Услуги": "الخدمات",
      "Акаунт на регистрираните": "حساب الأعضاء",
      "Канали / Сайтове": "القنوات / المواقع",
      "HOME (FREE обяви)": "الرئيسية (إعلانات مجانية)",
      "Търсене на имот (Заявка)": "بحث عن عقار (طلب)",
      "Абонаменти (PayPal / Карти / Stars / Keeper)": "الباقات (PayPal / بطاقات / Stars / Keeper)",
      "Услуги (VIP)": "خدمات VIP",
      "+ VIP обява": "+ إعلان VIP",
      "Регистрация / Вход": "تسجيل / دخول",
      "Всички сделки": "جميع العروض",
      "Продажба": "بيع",
      "Отвори в прозорец": "فتح في نافذة"
    }
  };

  var reverseMap = {};
  Object.keys(DICT).forEach(function (lang) {
    var map = DICT[lang];
    Object.keys(map).forEach(function (bgKey) {
      reverseMap[map[bgKey]] = bgKey;
    });
  });

  function translateTree(lang) {
    var map = DICT[lang] || DICT.bg;
    var walker = document.createTreeWalker(document.body || document.documentElement, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      var p = node.parentElement;
      if (!p || p.closest("script, style, .rb-lang-bar-v24")) continue;
      var raw = node.nodeValue || "";
      var trimmed = raw.trim();
      if (!trimmed) continue;
      var baseKey = DICT.bg[trimmed] ? trimmed : (reverseMap[trimmed] || null);
      if (baseKey && map[baseKey]) {
        node.nodeValue = raw.replace(trimmed, map[baseKey]);
      }
    }
  }

  function applyLang(lang) {
    var cfg = LANGS.find(function (l) { return l.code === lang; }) || LANGS[0];
    try { localStorage.setItem(STORAGE_KEY, cfg.code); } catch (e) {}
    document.documentElement.setAttribute("lang", cfg.code);
    document.documentElement.setAttribute("dir", cfg.dir);
    translateTree(cfg.code);

    document.querySelectorAll(".rb-lang-btn-v24").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.getAttribute("data-lang") === cfg.code);
    });
  }

  function mountBar() {
    if (document.getElementById("rbLangBarV24")) return;
    var header = document.querySelector("header") || document.body;
    if (!header) return;

    var bar = document.createElement("div");
    bar.id = "rbLangBarV24";
    bar.className = "rb-lang-bar-v24";
    bar.setAttribute("aria-label", "Language selector");

    LANGS.forEach(function (l) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rb-lang-btn-v24";
      btn.setAttribute("data-lang", l.code);
      btn.textContent = l.label;
      btn.addEventListener("click", function () { applyLang(l.code); });
      bar.appendChild(btn);
    });

    var nav = header.querySelector("nav");
    if (nav) nav.appendChild(bar);
    else header.appendChild(bar);
  }

  var initialLang = "bg";
  try { initialLang = localStorage.getItem(STORAGE_KEY) || "bg"; } catch (e) {}

  function boot() {
    mountBar();
    applyLang(initialLang);
  }

  var timer = null;
  var obs = new MutationObserver(function () {
    clearTimeout(timer);
    timer = setTimeout(function () {
      var cur = document.documentElement.getAttribute("lang") || initialLang;
      translateTree(cur);
    }, 180);
  });

  if (document.documentElement) {
    obs.observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  setTimeout(boot, 500);
})();`;

const jsBlock = `<script id="rb-lang-switcher-v24-js">\n${clientCode}\n</script>`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'lang-switcher-v24', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-lang-switcher-v24-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-lang-switcher-v24-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Injected language switcher v24 in', file);
}

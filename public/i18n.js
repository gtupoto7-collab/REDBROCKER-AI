(function () {
  const LANGUAGES = [
    { code: 'bg', label: 'Български', dir: 'ltr' },
    { code: 'en', label: 'English', dir: 'ltr' },
    { code: 'de', label: 'Deutsch', dir: 'ltr' },
    { code: 'fr', label: 'Français', dir: 'ltr' },
    { code: 'es', label: 'Español', dir: 'ltr' },
    { code: 'it', label: 'Italiano', dir: 'ltr' },
    { code: 'ru', label: 'Русский', dir: 'ltr' },
    { code: 'uk', label: 'Українська', dir: 'ltr' },
    { code: 'tr', label: 'Türkçe', dir: 'ltr' },
    { code: 'ro', label: 'Română', dir: 'ltr' },
    { code: 'el', label: 'Ελληνικά', dir: 'ltr' },
    { code: 'ar', label: 'العربية', dir: 'rtl' },
    { code: 'zh', label: '中文', dir: 'ltr' },
    { code: 'ja', label: '日本語', dir: 'ltr' },
    { code: 'ko', label: '한국어', dir: 'ltr' },
    { code: 'nl', label: 'Nederlands', dir: 'ltr' },
    { code: 'pl', label: 'Polski', dir: 'ltr' },
    { code: 'pt', label: 'Português', dir: 'ltr' },
    { code: 'sv', label: 'Svenska', dir: 'ltr' },
    { code: 'cs', label: 'Čeština', dir: 'ltr' }
  ];

  const DICT = {
    bg: {
      listings: 'Обяви',
      uploadFree: 'Качи FREE обява',
      uploadBroker: 'Качи брокерска обява',
      register: 'Регистрация',
      login: 'Вход',
      locationPlaceholder: 'Локация (адрес, квартал или Google Maps линк)',
      getLocation: '📍 Вземи локация',
      viewOnMap: '📍 Виж на картата',
      foundListings: 'Намерени обяви',
      phone: 'Тел.'
    },
    en: {
      listings: 'Listings',
      uploadFree: 'Post FREE listing',
      uploadBroker: 'Post broker listing',
      register: 'Register',
      login: 'Sign in',
      locationPlaceholder: 'Location (address, neighborhood, or Google Maps link)',
      getLocation: '📍 Use my location',
      viewOnMap: '📍 View on map',
      foundListings: 'Listings found',
      phone: 'Tel.'
    },
    de: {
      listings: 'Angebote',
      uploadFree: 'KOSTENLOS inserieren',
      uploadBroker: 'Maklerangebot einstellen',
      register: 'Registrieren',
      login: 'Anmelden',
      locationPlaceholder: 'Standort (Adresse, Viertel oder Google-Maps-Link)',
      getLocation: '📍 Standort nutzen',
      viewOnMap: '📍 Auf Karte ansehen',
      foundListings: 'Gefundene Angebote',
      phone: 'Tel.'
    },
    fr: {
      listings: 'Annonces',
      uploadFree: 'Publier GRATUITEMENT',
      uploadBroker: 'Publier annonce agence',
      register: 'Inscription',
      login: 'Connexion',
      locationPlaceholder: 'Lieu (adresse, quartier ou lien Google Maps)',
      getLocation: '📍 Ma position',
      viewOnMap: '📍 Voir sur la carte',
      foundListings: 'Annonces trouvées',
      phone: 'Tél.'
    },
    es: {
      listings: 'Anuncios',
      uploadFree: 'Publicar GRATIS',
      uploadBroker: 'Publicar anuncio de agencia',
      register: 'Registrarse',
      login: 'Iniciar sesión',
      locationPlaceholder: 'Ubicación (dirección, barrio o enlace de Google Maps)',
      getLocation: '📍 Usar mi ubicación',
      viewOnMap: '📍 Ver en el mapa',
      foundListings: 'Anuncios encontrados',
      phone: 'Tel.'
    },
    it: {
      listings: 'Annunci',
      uploadFree: 'Pubblica GRATIS',
      uploadBroker: 'Pubblica annuncio agenzia',
      register: 'Registrati',
      login: 'Accedi',
      locationPlaceholder: 'Posizione (indirizzo, quartiere o link Google Maps)',
      getLocation: '📍 Usa posizione',
      viewOnMap: '📍 Vedi su mappa',
      foundListings: 'Annunci trovati',
      phone: 'Tel.'
    },
    ru: {
      listings: 'Объявления',
      uploadFree: 'Разместить БЕСПЛАТНО',
      uploadBroker: 'Объявление агентства',
      register: 'Регистрация',
      login: 'Войти',
      locationPlaceholder: 'Локация (адрес, район или ссылка Google Maps)',
      getLocation: '📍 Моя локация',
      viewOnMap: '📍 На карте',
      foundListings: 'Найдено объявлений',
      phone: 'Тел.'
    },
    uk: {
      listings: 'Оголошення',
      uploadFree: 'Розмістити БЕЗКОШТОВНО',
      uploadBroker: 'Оголошення агентства',
      register: 'Реєстрація',
      login: 'Увійти',
      locationPlaceholder: 'Локація (адреса, район або посилання Google Maps)',
      getLocation: '📍 Моя локація',
      viewOnMap: '📍 На карті',
      foundListings: 'Знайдено оголошень',
      phone: 'Тел.'
    },
    tr: {
      listings: 'İlanlar',
      uploadFree: 'ÜCRETSİZ ilan ver',
      uploadBroker: 'Emlakçı ilanı ver',
      register: 'Kayıt ol',
      login: 'Giriş yap',
      locationPlaceholder: 'Konum (adres, semt veya Google Haritalar bağlantısı)',
      getLocation: '📍 Konumumu al',
      viewOnMap: '📍 Haritada gör',
      foundListings: 'Bulunan ilanlar',
      phone: 'Tel.'
    },
    ar: {
      listings: 'الإعلانات',
      uploadFree: 'انشر مجانًا',
      uploadBroker: 'إعلان وسيط عقاري',
      register: 'إنشاء حساب',
      login: 'تسجيل الدخول',
      locationPlaceholder: 'الموقع (العنوان، الحي أو رابط خرائط جوجل)',
      getLocation: '📍 تحديد موقعي',
      viewOnMap: '📍 عرض على الخريطة',
      foundListings: 'الإعلانات المتاحة',
      phone: 'هاتف'
    }
,
    ro: {
      listings: "Anunțuri",
      uploadFree: "Publică GRATUIT",
      uploadBroker: "Publică anunț agenție",
      register: "Înregistrare",
      login: "Autentificare",
      locationPlaceholder: "Locație (adresă, cartier sau link Google Maps)",
      getLocation: "📍 Folosește locația mea",
      viewOnMap: "📍 Vezi pe hartă",
      foundListings: "Anunțuri găsite",
      phone: "Tel."
    },
    el: {
      listings: "Αγγελίες",
      uploadFree: "Δημοσίευση ΔΩΡΕΑΝ",
      uploadBroker: "Αγγελία μεσίτη",
      register: "Εγγραφή",
      login: "Σύνδεση",
      locationPlaceholder: "Τοποθεσία (διεύθυνση, περιοχή ή σύνδεσμος Google Maps)",
      getLocation: "📍 Χρήση τοποθεσίας",
      viewOnMap: "📍 Προβολή στον χάρτη",
      foundListings: "Βρέθηκαν αγγελίες",
      phone: "Τηλ."
    },
    zh: {
      listings: "房源列表",
      uploadFree: "免费发布房源",
      uploadBroker: "发布中介房源",
      register: "注册",
      login: "登录",
      locationPlaceholder: "位置（地址、街区或 Google 地图链接）",
      getLocation: "📍 获取我的位置",
      viewOnMap: "📍 在地图中查看",
      foundListings: "找到的房源",
      phone: "电话"
    },
    ja: {
      listings: "物件一覧",
      uploadFree: "無料で掲載",
      uploadBroker: "不動産会社として掲載",
      register: "新規登録",
      login: "ログイン",
      locationPlaceholder: "場所（住所、エリア、または Google マップのリンク）",
      getLocation: "📍 現在地を取得",
      viewOnMap: "📍 地図で見る",
      foundListings: "見つかった物件",
      phone: "電話"
    },
    ko: {
      listings: "매물 목록",
      uploadFree: "무료 등록",
      uploadBroker: "중개 매물 등록",
      register: "회원가입",
      login: "로그인",
      locationPlaceholder: "위치(주소, 동네 또는 Google 지도 링크)",
      getLocation: "📍 내 위치 사용",
      viewOnMap: "📍 지도에서 보기",
      foundListings: "검색된 매물",
      phone: "전화"
    },
    nl: {
      listings: "Woningen",
      uploadFree: "GRATIS plaatsen",
      uploadBroker: "Makelaarsaanbod plaatsen",
      register: "Registreren",
      login: "Inloggen",
      locationPlaceholder: "Locatie (adres, wijk of Google Maps-link)",
      getLocation: "📍 Mijn locatie",
      viewOnMap: "📍 Bekijk op kaart",
      foundListings: "Gevonden woningen",
      phone: "Tel."
    },
    pl: {
      listings: "Ogłoszenia",
      uploadFree: "Dodaj ZA DARMO",
      uploadBroker: "Dodaj ogłoszenie biura",
      register: "Rejestracja",
      login: "Zaloguj się",
      locationPlaceholder: "Lokalizacja (adres, dzielnica lub link Google Maps)",
      getLocation: "📍 Pobierz lokalizację",
      viewOnMap: "📍 Zobacz na mapie",
      foundListings: "Znalezione ogłoszenia",
      phone: "Tel."
    },
    pt: {
      listings: "Imóveis",
      uploadFree: "Publicar GRÁTIS",
      uploadBroker: "Publicar anúncio de imobiliária",
      register: "Registar",
      login: "Entrar",
      locationPlaceholder: "Localização (morada, bairro ou link do Google Maps)",
      getLocation: "📍 Usar localização",
      viewOnMap: "📍 Ver no mapa",
      foundListings: "Imóveis encontrados",
      phone: "Tel."
    },
    sv: {
      listings: "Bostäder",
      uploadFree: "Publicera GRATIS",
      uploadBroker: "Publicera mäklarannons",
      register: "Registrera",
      login: "Logga in",
      locationPlaceholder: "Plats (adress, område eller Google Maps-länk)",
      getLocation: "📍 Hämta plats",
      viewOnMap: "📍 Visa på karta",
      foundListings: "Hittade bostäder",
      phone: "Tel."
    },
    cs: {
      listings: "Inzeráty",
      uploadFree: "Vložit ZDARMA",
      uploadBroker: "Vložit inzerát realitky",
      register: "Registrace",
      login: "Přihlášení",
      locationPlaceholder: "Lokalita (adresa, čtvrť nebo odkaz na Google Mapy)",
      getLocation: "📍 Získat polohu",
      viewOnMap: "📍 Zobrazit na mapě",
      foundListings: "Nalezené inzeráty",
      phone: "Tel."
    }
  };

  function detectInitialLang() {
    const saved = localStorage.getItem('redbrocker_lang');
    if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
    const nav = (navigator.language || 'bg').slice(0, 2).toLowerCase();
    return LANGUAGES.some((l) => l.code === nav) ? nav : 'en';
  }

  function t(key, lang) {
    const active = lang || getLang();
    return (DICT[active] && DICT[active][key]) || DICT.en[key] || DICT.bg[key] || key;
  }

  function getLang() {
    return localStorage.getItem('redbrocker_lang') || detectInitialLang();
  }

  function applyDocumentLang(code) {
    const meta = LANGUAGES.find((l) => l.code === code) || LANGUAGES[1];
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
  }

  function applyTranslations(code) {
    const lang = code || getLang();
    localStorage.setItem('redbrocker_lang', lang);
    applyDocumentLang(lang);

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.getAttribute('data-i18n'), lang);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder'), lang));
    });

    const select = document.getElementById('langSwitcher');
    if (select && select.value !== lang) select.value = lang;
  }

  function mountSwitcher(containerId) {
    const host = document.getElementById(containerId);
    if (!host || document.getElementById('langSwitcher')) return;

    const select = document.createElement('select');
    select.id = 'langSwitcher';
    select.setAttribute('aria-label', 'Language');
    select.style.cssText = 'padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:13px;cursor:pointer;';

    for (const item of LANGUAGES) {
      const opt = document.createElement('option');
      opt.value = item.code;
      opt.textContent = `${item.code.toUpperCase()} — ${item.label}`;
      select.appendChild(opt);
    }

    const initial = getLang();
    select.value = initial;
    select.addEventListener('change', () => {
      applyTranslations(select.value);
      window.dispatchEvent(new CustomEvent('redbrocker:langchange', { detail: { lang: select.value } }));
    });

    host.appendChild(select);
    applyTranslations(initial);
  }

  window.RedbrockerI18n = {
    LANGUAGES,
    t,
    getLang,
    applyTranslations,
    mountSwitcher
  };
})();

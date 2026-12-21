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

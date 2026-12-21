export const TRANSLATIONS = {
  bg: {
    brand: "Red Broker",
    donate: "Donate",
    support: "Подкрепа (по избор)",
    telegramMenu: "Telegram App",
    tgCatAll: "Всички категории",
    tgCatRent: "Наеми / Имоти",
    tgCatAgents: "Брокерски канали",
    tgCatAlerts: "Сигнали и търсене",
    home: "Home",
    listing: "Listing",
    registerAgencies: "Registration Broker Agencies",
    langLabel: "Език",
    title: "Качване на обява (продажба / наем)",
    typeLabel: "Тип",
    typeRent: "Наем",
    typeSale: "Продажба",
    cityLabel: "Град / Квартал",
    priceLabel: "Цена (€/лв)",
    phoneLabel: "Телефон",
    telegramLabel: "Telegram (@user или линк)",
    viberLabel: "Viber (номер или линк)",
    photoLabel: "Снимка от телефона",
    locationLabel: "Локация (адрес, квартал)",
    getLocation: "Вземи локация",
    privateCheckbox: "Публикувам като частно лице / брокер без регистрация",
    saveBtn: "Запази обявата",
    searchTitle: "Търсене на обяви",
    searchPlaceholder: "Напр. наем София 240",
    searchBtn: "Търси",
    noResults: "Няма намерени обяви по този критерий.",
    savedToast: "Обявата е запазена в локалната база.",
    chatTitle: "Запитване към Red Broker",
    chatPlaceholder: "Напиши запитването си...",
    sendBtn: "Изпрати",
    agencyRegTitle: "Регистрация на брокерски агенции",
    agencyRegDesc: "Абонаментните планове са достъпни през бутона Donate в горната лента."
  },
  de: {
    brand: "Red Broker",
    donate: "Donate",
    support: "Unterstützung (freiwillig)",
    telegramMenu: "Telegram App",
    tgCatAll: "Alle Kategorien",
    tgCatRent: "Miete / Immobilien",
    tgCatAgents: "Makler-Kanäle",
    tgCatAlerts: "Such-Alerts",
    home: "Home",
    listing: "Listing",
    registerAgencies: "Registration Broker Agencies",
    langLabel: "Sprache",
    title: "Inserat erstellen (Kauf / Miete)",
    typeLabel: "Typ",
    typeRent: "Miete",
    typeSale: "Kauf",
    cityLabel: "Stadt / Bezirk",
    priceLabel: "Preis",
    phoneLabel: "Telefon",
    telegramLabel: "Telegram (@user oder Link)",
    viberLabel: "Viber (Nummer oder Link)",
    photoLabel: "Foto vom Handy",
    locationLabel: "Standort (Adresse, Viertel)",
    getLocation: "Standort holen",
    privateCheckbox: "Als Privatperson / Makler ohne Registrierung veröffentlichen",
    saveBtn: "Inserat speichern",
    searchTitle: "Inserate suchen",
    searchPlaceholder: "Z. B. Miete Sofia 240",
    searchBtn: "Suchen",
    noResults: "Keine passenden Inserate gefunden.",
    savedToast: "Inserat in der lokalen Datenbank gespeichert.",
    chatTitle: "Anfrage an Red Broker",
    chatPlaceholder: "Anfrage schreiben...",
    sendBtn: "Senden",
    agencyRegTitle: "Registrierung für Makleragenturen",
    agencyRegDesc: "Abonnements finden Sie über den Donate-Button oben."
  },
  en: {
    brand: "Red Broker",
    donate: "Donate",
    support: "Support (optional)",
    telegramMenu: "Telegram App",
    tgCatAll: "All categories",
    tgCatRent: "Rentals / Real Estate",
    tgCatAgents: "Broker Channels",
    tgCatAlerts: "Search Alerts",
    home: "Home",
    listing: "Listing",
    registerAgencies: "Registration Broker Agencies",
    langLabel: "Language",
    title: "Post Listing (Sale / Rent)",
    typeLabel: "Type",
    typeRent: "Rent",
    typeSale: "Sale",
    cityLabel: "City / District",
    priceLabel: "Price",
    phoneLabel: "Phone",
    telegramLabel: "Telegram (@user or link)",
    viberLabel: "Viber (number or link)",
    photoLabel: "Photo from phone",
    locationLabel: "Location (address, district)",
    getLocation: "Get location",
    privateCheckbox: "Publish as private individual / broker without registration",
    saveBtn: "Save listing",
    searchTitle: "Search listings",
    searchPlaceholder: "E.g. rent Sofia 240",
    searchBtn: "Search",
    noResults: "No listings match this query.",
    savedToast: "Listing saved to local database.",
    chatTitle: "Inquiry to Red Broker",
    chatPlaceholder: "Write your inquiry...",
    sendBtn: "Send",
    agencyRegTitle: "Broker Agency Registration",
    agencyRegDesc: "Subscription plans are available via the Donate button in the top bar."
  }
};

export function applyI18n(lang) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.bg;
  document.documentElement.lang = lang;
  localStorage.setItem("rb_lang", lang);

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (dict[key]) el.setAttribute("placeholder", dict[key]);
  });

  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.getAttribute("data-i18n-title");
    if (dict[key]) el.setAttribute("title", dict[key]);
  });
}

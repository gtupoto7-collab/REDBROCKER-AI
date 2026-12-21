import { applyI18n, TRANSLATIONS } from "./i18n.js";

const STORAGE_KEY = "red_broker_listings_v1";

function loadListings() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveListings(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function parseQuery(q) {
  const s = q.toLowerCase().trim();
  const priceMatch = s.match(/\b(\d+(?:[.,]\d+)?)\b/);
  const maxPrice = priceMatch ? Number(priceMatch[1].replace(",", ".")) : null;
  const isRent = /наем|miete|rent/.test(s);
  const isSale = /продажба|kauf|sale/.test(s);
  const words = s
    .replace(/\b(наем|продажба|miete|kauf|rent|sale|\d+(?:[.,]\d+)?)\b/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  return { maxPrice, isRent, isSale, words };
}

function renderListings(items = loadListings()) {
  const lang = localStorage.getItem("rb_lang") || "bg";
  const t = TRANSLATIONS[lang] || TRANSLATIONS.bg;
  const box = document.getElementById("results");
  if (!box) return;

  if (!items.length) {
    box.innerHTML = `<p>${t.noResults}</p>`;
    return;
  }

  box.innerHTML = items.map((item) => {
    const tgHref = item.telegram
      ? item.telegram.startsWith("http")
        ? item.telegram
        : `https://t.me/${item.telegram.replace(/^@/, "")}`
      : "";
    const viberHref = item.viber
      ? `viber://chat?number=${encodeURIComponent(item.viber.replace(/[^\d+]/g, ""))}`
      : "";

    return `
      <article class="listing-item">
        <strong>${item.type}</strong> · ${item.city || "-"} · <strong>${item.price || "-"}</strong>
        <div>${item.location || ""}</div>
        <div class="contacts">
          ${item.phone ? `<a class="btn" href="tel:${item.phone}">Tel: ${item.phone}</a>` : ""}
          ${tgHref ? `<a class="btn" target="_blank" rel="noopener" href="${tgHref}">Telegram</a>` : ""}
          ${viberHref ? `<a class="btn" href="${viberHref}">Viber</a>` : ""}
        </div>
      </article>
    `;
  }).join("");
}

function switchSection(sectionId) {
  ["home-section", "listing-section", "agencies-section"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.classList.toggle("hidden", id !== sectionId);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const savedLang = localStorage.getItem("rb_lang") || "bg";
  applyI18n(savedLang);
  renderListings();

  const langSelect = document.getElementById("langSelect");
  if (langSelect) {
    langSelect.value = savedLang;
    langSelect.addEventListener("change", (e) => {
      applyI18n(e.target.value);
      renderListings();
    });
  }

  const tgDropdown = document.getElementById("tgDropdown");
  const tgToggle = document.getElementById("tgToggle");
  if (tgDropdown && tgToggle) {
    tgToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      tgDropdown.classList.toggle("open");
    });
    document.addEventListener("click", () => tgDropdown.classList.remove("open"));
  }

  document.getElementById("navHome")?.addEventListener("click", (e) => {
    e.preventDefault();
    switchSection("home-section");
  });
  document.getElementById("navListing")?.addEventListener("click", (e) => {
    e.preventDefault();
    switchSection("listing-section");
  });
  document.getElementById("navAgencies")?.addEventListener("click", (e) => {
    e.preventDefault();
    switchSection("agencies-section");
  });

  document.getElementById("listingForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const entry = {
      id: Date.now(),
      type: fd.get("type"),
      city: fd.get("city"),
      price: fd.get("price"),
      phone: fd.get("phone"),
      telegram: fd.get("telegram"),
      viber: fd.get("viber"),
      location: fd.get("location"),
      privateOwner: fd.get("privateOwner") === "on"
    };
    const items = loadListings();
    items.unshift(entry);
    saveListings(items);
    renderListings(items);
    const lang = localStorage.getItem("rb_lang") || "bg";
    alert(TRANSLATIONS[lang].savedToast);
    e.target.reset();
  });

  document.getElementById("searchForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = document.getElementById("searchInput").value || "";
    const { maxPrice, isRent, isSale, words } = parseQuery(q);
    const items = loadListings().filter((item) => {
      const hay = `${item.type} ${item.city} ${item.location}`.toLowerCase();
      const priceNum = Number(String(item.price || "").replace(/[^\d.]/g, ""));
      if (isRent && !/наем|miete|rent/i.test(item.type)) return false;
      if (isSale && !/продажба|kauf|sale/i.test(item.type)) return false;
      if (maxPrice && priceNum && priceNum > maxPrice) return false;
      return words.every((w) => hay.includes(w));
    });
    renderListings(items);
  });
});

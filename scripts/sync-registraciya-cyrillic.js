const fs = require('fs');
const path = require('path');

const candidates = [
  'public/registraciya.html',
  'public/registraciya/index.html',
  'public/rb-pages.js'
];
const backupDir = path.join('backups', 'cyrillic-sync');
fs.mkdirSync(backupDir, { recursive: true });

const scriptBlock = `
<script id="rb-cyrillic-sync">
(function () {
  const MAP = new Map([
    ['Registraciya i vhod za brokeri / agencii', 'Регистрация и вход за брокери / агенции'],
    ['Moyat akaunt (Agency / Broker Panel)', 'Моят акаунт (Панел за агенции и брокери)'],
    ['Kachi imot (3 FREE VIP)', 'Качи имот (3 БЕЗПЛАТНИ VIP)'],
    ['Logo / Gerb', 'Лого / Герб'],
    ['Smyana na parola', 'Смяна на парола'],
    ['Izvestiq za novi imoti', 'Известия за нови имоти'],
    ['Abonamenti', 'Абонаменти'],
    ['Vsichki obqvi', 'Всички обяви'],
    ['Moite imoti / Iztrivane', 'Моите имоти / Изтриване'],
    ['Obnovi imotite', 'Обнови имотите'],
    ['Izhod', 'Изход'],
    ['Logo / Gerb na agenciya', 'Лого / Герб на агенция'],
    ['Izbor na fail', 'Избор на файл'],
    ['Nyama izbran fail', 'Няма избран файл'],
    ['Zapazi logo', 'Запази лого'],
    ['Tekushta parola', 'Текуща парола'],
    ['Nova parola (min. 6)', 'Нова парола (мин. 6)'],
    ['Smeni parolata', 'Смени паролата'],
    ['Gradove (napr. Sofia, Varna)', 'Градове (напр. София, Варна)'],
    ['Tipove (napr. apartament, kushta)', 'Типове (напр. апартамент, къща)'],
    ['Zapazi izvestiqta', 'Запази известията'],
    ['Kachvane na imot (do 3 FREE VIP za agencii/botove)', 'Качване на имот (до 3 БЕЗПЛАТНИ VIP за агенции/ботове)'],
    ['Zaglavie', 'Заглавие'],
    ['prodajba', 'продажба'],
    ['prodaiba', 'продажба'],
    ['Cena EUR', 'Цена EUR'],
    ['Kv.m', 'Кв.м'],
    ['Telefon', 'Телефон'],
    ['VIP (3 FREE)', 'VIP (3 БЕЗПЛАТНИ)'],
    ['Kachi imot', 'Качи имот'],
    ['Moite imoti (iztrivane / upravlenie)', 'Моите имоти (изтриване / управление)'],
    ['Nqma kacheni imoti.', 'Няма качени имоти.'],
    ['Vhod (Login)', 'Вход'],
    ['Vhod', 'Вход'],
    ['Registraciya', 'Регистрация']
  ]);

  function shouldForceCyrillic() {
    const saved = (localStorage.getItem('rb_lang') || localStorage.getItem('lang') || '').toLowerCase();
    const docLang = (document.documentElement.lang || '').toLowerCase();
    if (saved && saved !== 'bg') return true;
    if (docLang && !docLang.startsWith('bg')) return true;
    return /registraciya/i.test(location.pathname);
  }

  function translateText(val) {
    if (!val) return val;
    const trimmed = val.trim();
    if (MAP.has(trimmed)) {
      return val.replace(trimmed, MAP.get(trimmed));
    }
    let out = val;
    for (const [lat, cyr] of MAP.entries()) {
      if (out.includes(lat)) out = out.split(lat).join(cyr);
    }
    return out;
  }

  function syncNode(root) {
    if (!shouldForceCyrillic() || !root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const next = translateText(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
    }
    root.querySelectorAll('input[placeholder],textarea[placeholder],option').forEach((el) => {
      if (el.placeholder) {
        const p = translateText(el.placeholder);
        if (p !== el.placeholder) el.placeholder = p;
      }
      const t = translateText(el.textContent);
      if (t !== el.textContent) el.textContent = t;
    });
  }

  function init() {
    syncNode(document.body);
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        m.addedNodes.forEach((n) => {
          if (n.nodeType === 1) syncNode(n);
        });
      }
    });
    observer.observe(document.body || document.documentElement, { childList: true, subtree: true });
    window.addEventListener('storage', () => syncNode(document.body));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
</script>`;

for (const rel of candidates) {
  const full = path.join(rel);
  if (!fs.existsSync(full)) continue;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(full, path.join(backupDir, `${path.basename(rel)}-${stamp}.bak`));

  if (rel.endsWith('.html')) {
    let html = fs.readFileSync(full, 'utf8');
    if (!html.includes('rb-cyrillic-sync') && html.includes('</body>')) {
      html = html.replace('</body>', scriptBlock + '\n</body>');
      fs.writeFileSync(full, html, 'utf8');
      console.log('Attached Cyrillic sync to', rel);
    }
  } else if (rel.endsWith('.js')) {
    let js = fs.readFileSync(full, 'utf8');
    if (!js.includes('rb-cyrillic-sync')) {
      js += '\n' + scriptBlock.replace(/<\/?script[^>]*>/g, '');
      fs.writeFileSync(full, js, 'utf8');
      console.log('Appended Cyrillic sync logic to', rel);
    }
  }
}

const fs = require('fs');
const path = require('path');

const navPath = path.join('public', 'rb-pages.js');
if (!fs.existsSync(navPath)) {
  console.error('Missing public/rb-pages.js');
  process.exit(1);
}

let code = fs.readFileSync(navPath, 'utf8');

const fullMenuHtml = `
            <a href="/promociq-bonus?from=menu&item=promo-bonus"><strong>Промоция - Бонус (Всички услуги)</strong></a>
            <a href="/promociq-bonus?from=menu&item=site-50">Сайт — 50 EUR</a>
            <a href="/promociq-bonus?from=menu&item=app-50">Приложение — 50 EUR</a>
            <a href="/promociq-bonus?from=menu&item=seo-30">SEO — 30 EUR</a>
            <a href="/promociq-bonus?from=menu&item=bot-30">Бот — 30 EUR</a>
            <a href="/abonamenti?plan=standard">Абонамент Standard — 3 EUR</a>
            <a href="/abonamenti?plan=monitoring">Абонамент Monitoring — 6 EUR</a>
            <a href="/abonamenti?plan=vip">Абонамент VIP — 8 EUR</a>
            <a href="/podkrepa">Подкрепа / Дарения (PayPal)</a>
            <div class="rb-dd-sep"></div>
            <a href="https://t.me/REDBORKER_AI_BOT" target="_blank" rel="noopener noreferrer">Telegram Bot (REDBORKER_AI_BOT)</a>
            <a href="https://t.me/+PIbtSzbjBylkNjE0" target="_blank" rel="noopener noreferrer">Telegram Канал (+PIbtSzbjBylkNjE0)</a>
            <a href="https://t.me/REDBROCKER" target="_blank" rel="noopener noreferrer">Telegram Чат / Група (REDBROCKER)</a>
            <a href="https://t.me/REDBROCKER_APP_BOT" target="_blank" rel="noopener noreferrer">Telegram Приложение (REDBROCKER_APP_BOT)</a>
            <div class="rb-dd-sep"></div>
            <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="https://www.tiktok.com/" target="_blank" rel="noopener noreferrer">TikTok</a>
            <a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <div class="rb-dd-sep"></div>
            <a href="https://redsoftwareteam-ltd.onrender.com/" target="_blank" rel="noopener noreferrer">RED-SOFTWARE-TEAM-LTD</a>
            <a href="https://marauder-ai-redsoft.onrender.com/" target="_blank" rel="noopener noreferrer">MARAUDER-AI</a>
            <a href="tel:+359879101752">Обади се: 0879101752</a>
            <a href="viber://chat?number=%2B359879813928">Viber: +359 879813928</a>
            <a href="https://t.me/+359879813928" target="_blank" rel="noopener noreferrer">Telegram: +359 879813928</a>
`;

const menuRe = /<div class="rb-dd-menu" role="menu">[\s\S]*?<\/div>/;
if (menuRe.test(code)) {
  code = code.replace(menuRe, `<div class="rb-dd-menu" role="menu">${fullMenuHtml}\n          </div>`);
  fs.writeFileSync(navPath, code, 'utf8');
  console.log('OK: Restored all services, subscriptions, social links, bots and contacts in #rbNavTgDd');
} else {
  console.error('Could not find .rb-dd-menu in public/rb-pages.js');
  process.exit(1);
}

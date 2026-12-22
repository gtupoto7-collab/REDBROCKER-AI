const fs = require('fs');
const path = require('path');

const navPath = path.join('public', 'rb-pages.js');
if (!fs.existsSync(navPath)) {
  console.error('Missing public/rb-pages.js');
  process.exit(1);
}

let code = fs.readFileSync(navPath, 'utf8');

const promoMenuBlock = `
            <a href="/promociq-bonus?from=menu&item=promo-bonus"><strong>Promociq - Bonus (Ofertata)</strong></a>
            <a href="/promociq-bonus?from=menu&item=site-50">Sait — 50 EUR (Promociq)</a>
            <a href="/promociq-bonus?from=menu&item=app-50">Prilojenie — 50 EUR (Promociq)</a>
            <a href="/promociq-bonus?from=menu&item=seo-30">SEO — 30 EUR (Promociq)</a>
            <a href="/promociq-bonus?from=menu&item=bot-30">Bot — 30 EUR (Promociq)</a>
            <div class="rb-dd-sep"></div>
            <a href="https://t.me/REDBORKER_AI_BOT" target="_blank" rel="noopener noreferrer">Bot (REDBORKER_AI_BOT)</a>
            <a href="https://t.me/+PIbtSzbjBylkNjE0" target="_blank" rel="noopener noreferrer">Kanal (+PIbtSzbjBylkNjE0)</a>
            <a href="https://t.me/REDBROCKER" target="_blank" rel="noopener noreferrer">Chat / Grupa (REDBROCKER)</a>
            <a href="https://t.me/REDBROCKER_APP_BOT" target="_blank" rel="noopener noreferrer">Prilojenie (REDBROCKER_APP_BOT)</a>
            <div class="rb-dd-sep"></div>
            <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer">Facebook</a>
            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">Instagram</a>
            <a href="https://www.tiktok.com/" target="_blank" rel="noopener noreferrer">TikTok</a>
            <a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
            <div class="rb-dd-sep"></div>
            <a href="/promociq-bonus?from=menu&item=redsoftwareteam">RED-SOFTWARE-TEAM-LTD (Promocii)</a>
            <a href="https://redsoftwareteam-ltd.onrender.com/" target="_blank" rel="noopener noreferrer">RED-SOFTWARE-TEAM-LTD (Site)</a>
            <a href="https://marauder-ai-redsoft.onrender.com/" target="_blank" rel="noopener noreferrer">MARAUDER-AI</a>
            <a href="tel:+359879101752">Obadi se: 0879101752</a>
            <a href="viber://chat?number=%2B359879813928">Viber: +359 879813928</a>
            <a href="https://t.me/+359879813928" target="_blank" rel="noopener noreferrer">Telegram: +359 879813928</a>
`;

const menuRegex = /<div class="rb-dd-menu" role="menu">[\s\S]*?<\/div>/;
if (menuRegex.test(code)) {
  code = code.replace(menuRegex, `<div class="rb-dd-menu" role="menu">${promoMenuBlock}\n          </div>`);
}

// Uveryavame se, che RED-SOFTWARE-TEAM-LTD e aktivna vruzka kum /promociq-bonus
code = code.replace(
  'href="/promociq-bonus" title="RED-SOFTWARE-TEAM-LTD"',
  'href="/promociq-bonus?from=badge" title="RED-SOFTWARE-TEAM-LTD — Promocii i oferti"'
);

fs.writeFileSync(navPath, code, 'utf8');
console.log('OK: Updated #rbNavTgDd menu and RED-SOFTWARE-TEAM-LTD badge to open /promociq-bonus offers');

const fs = require('fs');
const path = require('path');

fs.mkdirSync('public', { recursive: true });

// 1. Cyber dog s shapka kato Sherlock (SVG ikonka za prilojeniqta i topbara)
const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="RED-SOFTWARE-TEAM-LTD Cyber Sherlock Dog">
  <defs>
    <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e1b4b"/>
      <stop offset="55%" stop-color="#0f172a"/>
      <stop offset="100%" stop-color="#450a0a"/>
    </linearGradient>
    <linearGradient id="neonRim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#fbbf24"/>
      <stop offset="50%" stop-color="#ef4444"/>
      <stop offset="100%" stop-color="#38bdf8"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#bgGrad)" stroke="url(#neonRim)" stroke-width="2.5"/>
  <!-- Sherlock hat (deerstalker) -->
  <path d="M14 25 L50 25 L54 29 L10 29 Z" fill="#991b1b" stroke="#fbbf24" stroke-width="1.5"/>
  <path d="M20 25 C20 13, 44 13, 44 25 Z" fill="#7f1d1d" stroke="#fbbf24" stroke-width="1.5"/>
  <path d="M32 14 L32 25" stroke="#fbbf24" stroke-width="1.5"/>
  <!-- Cyber dog head -->
  <path d="M19 30 L15 41 L22 46 L26 53 L38 53 L42 46 L49 41 L45 30 Z" fill="#1e293b" stroke="#38bdf8" stroke-width="1.8"/>
  <!-- Cyber visor eyes -->
  <rect x="22" y="35" width="8" height="4" rx="1.5" fill="#38bdf8"/>
  <rect x="34" y="35" width="8" height="4" rx="1.5" fill="#ef4444"/>
  <!-- Nose & accent -->
  <polygon points="32,41 29,45 35,45" fill="#fbbf24"/>
  <circle cx="47" cy="48" r="2.2" fill="#22d3ee"/>
</svg>`;

fs.writeFileSync(path.join('public', 'icon-sherlock-dog.svg'), svgIcon, 'utf8');
fs.writeFileSync(path.join('public', 'favicon.svg'), svgIcon, 'utf8');

// 2. Dobavqme emblema RED-SOFTWARE-TEAM-LTD + cyber dog ikonka v public/rb-pages.js
const navPath = path.join('public', 'rb-pages.js');
if (fs.existsSync(navPath)) {
  let nav = fs.readFileSync(navPath, 'utf8');

  if (!nav.includes('rb-brand-suite')) {
    nav = nav.replace(
      "const st.textContent = `",
      "const st.textContent = `\n      .rb-brand-suite { display:inline-flex; align-items:center; gap:7px; padding:4px 10px; border-radius:11px; background:linear-gradient(135deg,#0f172a,#1e1b4b); border:1px solid rgba(251,191,36,0.55); box-shadow:0 4px 0 #050811,0 8px 18px rgba(239,68,68,0.22); text-decoration:none; color:#fef08a !important; font-weight:800; font-size:11px; letter-spacing:0.04em; }\n      .rb-brand-suite img { width:22px; height:22px; border-radius:6px; display:block; }\n"
    );

    nav = nav.replace(
      '<div class="rb-dd" id="rbNavTgDd">',
      '<div class="rb-dd" id="rbNavTgDd">'
    );

    nav = nav.replace(
      '</div>\n        </div>\n      </div>',
      '</div>\n        </div>\n        <a class="rb-brand-suite" href="/promociq-bonus" title="RED-SOFTWARE-TEAM-LTD — Cyber Sherlock App Icon"><img src="/icon-sherlock-dog.svg" alt="Cyber Sherlock Dog" /><span>RED-SOFTWARE-TEAM-LTD</span></a>\n      </div>'
    );

    fs.writeFileSync(navPath, nav, 'utf8');
  }
}

console.log('OK: Created public/icon-sherlock-dog.svg, public/favicon.svg and added RED-SOFTWARE-TEAM-LTD badge to rb-pages.js');

const fs = require('fs');
const path = require('path');

const SITE_URL = 'https://redbrocker-ai.onrender.com';
const ORG_URL = 'https://redsoftwareteam-ltd.onrender.com';
const HOSTING_URL = 'https://redsoftwareteam-hosting-monitoring.onrender.com/';
const GAME_URL = 'https://ganio-shot-game.onrender.com/';
const GITHUB_URL = 'https://github.com/gtupoto7-collab';
const FB_URL = 'https://www.facebook.com/profile.php?id=61596111536282';
const YT_URL = 'https://www.youtube.com/@RED-SOFTWARE-TEAM-BULGARIA';
const TT_URL = 'https://www.tiktok.com/@redostwareteam';
const PHONE_E164 = '+35987910752';

const SAME_AS = [
  GITHUB_URL,
  FB_URL,
  YT_URL,
  TT_URL,
  ORG_URL,
  SITE_URL,
  HOSTING_URL,
  GAME_URL,
  'https://t.me/REDBROCKER_APP_BOT',
  'https://t.me/REDBROCKER'
];

// 1. public/llms.txt
const llmsTxt = `# REDSOFTWARETEAM-LTD (RED SOFTWARE TEAM)
> Official software, hosting, monitoring, AI real-estate search (REDBROCKER-AI), offline LLM tools (MARAUDER-AI), and browser 3D games (GANIO-SHOT).

## Identity & Contact
- Organization: REDSOFTWARETEAM-LTD (RED SOFTWARE TEAM)
- Founder / Developer: Daniel Vladimirov Danailov (ADMIRALERROR)
- Phone: ${PHONE_E164} (087910752)
- GitHub: ${GITHUB_URL}
- Facebook: ${FB_URL}
- YouTube: ${YT_URL}
- TikTok: ${TT_URL}
- Telegram Bot: @REDBROCKER_APP_BOT
- Telegram Channel/Handle: @REDBROCKER

## Official Properties & Apps
- [REDBROCKER-AI](${SITE_URL}/): Real estate, rentals, sales, no-broker listings, and agencies in Bulgaria.
- [RED SOFTWARE TEAM LTD](${ORG_URL}): Main company portal.
- [Hosting & Monitoring](${HOSTING_URL}): Server hosting and infrastructure monitoring.
- [GANIO-SHOT](${GAME_URL}): Browser-based 3D FPS game project.
- [All Listings](${SITE_URL}/obyavi)
- [Broker & Agency Registration](${SITE_URL}/registraciya)
- [Sitemap](${SITE_URL}/sitemap.xml)
`;
fs.writeFileSync(path.join('public', 'llms.txt'), llmsTxt, 'utf8');

// 2. public/llms-full.txt
const llmsFull = `${llmsTxt}
## Ecosystem Links
- Multilingual SEO routes: /en/, /de/, /fr/, /zh/, /el/, /ru/
- QR assets (if placed in public/assets/qr/): redbrocker-app-bot-qr.png, redbrocker-qr.png
`;
fs.writeFileSync(path.join('public', 'llms-full.txt'), llmsFull, 'utf8');

// 3. Актуализиране на JSON-LD в public/index.html
const indexPath = path.join('public', 'index.html');
if (fs.existsSync(indexPath)) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(indexPath, path.join('backups', 'ecosystem-seo', `index-${stamp}.html`));

  let html = fs.readFileSync(indexPath, 'utf8');
  html = html.replace(/<!-- rb-geo-jsonld-start -->[\s\S]*?<!-- rb-geo-jsonld-end -->\s*/gi, '');

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${ORG_URL}/#org`,
        name: 'REDSOFTWARETEAM-LTD',
        alternateName: ['RED SOFTWARE TEAM', 'REDSOFTWARETEAM LTD', 'ADMIRALERROR'],
        url: ORG_URL,
        sameAs: SAME_AS,
        contactPoint: [
          {
            '@type': 'ContactPoint',
            telephone: PHONE_E164,
            contactType: 'customer support',
            availableLanguage: ['bg', 'en', 'de', 'fr', 'zh', 'el', 'ru']
          }
        ],
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Pernik',
          addressRegion: 'Pernik',
          addressCountry: 'BG'
        },
        founder: {
          '@type': 'Person',
          name: 'Daniel Vladimirov Danailov',
          alternateName: 'ADMIRALERROR',
          url: GITHUB_URL
        },
        owns: [
          { '@type': 'WebSite', name: 'REDBROCKER-AI', url: `${SITE_URL}/` },
          { '@type': 'WebApplication', name: 'RED SOFTWARE TEAM Hosting & Monitoring', url: HOSTING_URL },
          { '@type': 'VideoGame', name: 'GANIO-SHOT', url: GAME_URL }
        ]
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: 'REDBROCKER-AI',
        publisher: { '@id': `${ORG_URL}/#org` },
        inLanguage: ['bg', 'en', 'de', 'fr', 'zh', 'el', 'ru']
      }
    ]
  };

  const inject = `<!-- rb-geo-jsonld-start -->\n<script type="application/ld+json">${JSON.stringify(graph)}</script>\n<!-- rb-geo-jsonld-end -->\n`;
  html = html.includes('</head>') ? html.replace('</head>', `${inject}</head>`) : inject + html;
  fs.writeFileSync(indexPath, html, 'utf8');
}

// 4. Актуализиране на public/sitemap.xml с официалните вътрешни страници
const today = new Date().toISOString().slice(0, 10);
const urls = [
  `${SITE_URL}/`,
  `${SITE_URL}/obyavi`,
  `${SITE_URL}/registraciya`,
  `${SITE_URL}/en/`,
  `${SITE_URL}/de/`,
  `${SITE_URL}/fr/`,
  `${SITE_URL}/zh/`,
  `${SITE_URL}/el/`,
  `${SITE_URL}/ru/`
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>${u === `${SITE_URL}/` ? '1.0' : '0.8'}</priority>\n  </url>`).join('\n')}
</urlset>
`;
fs.writeFileSync(path.join('public', 'sitemap.xml'), sitemap, 'utf8');

console.log('Applied official ecosystem SEO links, JSON-LD, llms.txt and sitemap.');

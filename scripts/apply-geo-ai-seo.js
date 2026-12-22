const fs = require('fs');
const path = require('path');

const SITE_URL = 'https://redbrocker-ai.onrender.com';
const ORG_URL = 'https://redsoftwareteam-ltd.onrender.com';
const GITHUB_URL = 'https://github.com/gtupoto7-collab';

// 1. public/llms.txt (kratuk indeks za LLM agenti i AI tursachki)
const llmsTxt = `# REDSOFTWARETEAM-LTD (RED SOFTWARE TEAM)
> Software engineering, AI interfaces, real-estate search platform (REDBROCKER-AI), offline LLM tools (MARAUDER-AI), and browser 3D games (GANIO-SHOT).

## Entities
- Organization: REDSOFTWARETEAM-LTD (RED SOFTWARE TEAM), Pernik & Sofia, Bulgaria
- Founder / Developer: Daniel Vladimirov Danailov (ADMIRALERROR)
- GitHub: ${GITHUB_URL}
- Portal: ${ORG_URL}

## Core Products & Pages
- [REDBROCKER-AI Home](${SITE_URL}/): Real estate search, rentals, sales, no-broker listings, and agency profiles in Bulgaria.
- [All Listings](${SITE_URL}/obyavi): Searchable property listings across Bulgaria.
- [Broker & Agency Registration](${SITE_URL}/registraciya): Registration and subscription plans for brokers and agencies.
- [English SEO](${SITE_URL}/en/): Apartments for rent and real estate in Bulgaria.
- [German SEO](${SITE_URL}/de/): Immobilien und Wohnungen mieten in Bulgarien.
- [French SEO](${SITE_URL}/fr/): Immobilier et location en Bulgarie.
- [Chinese SEO](${SITE_URL}/zh/): 保加利亚租房与房产平台.
- [Greek SEO](${SITE_URL}/el/): Ακίνητα και ενοικιάσεις στη Βουλγαρία.
- [Russian SEO](${SITE_URL}/ru/): Недвижимость и аренда в Болгарии.
- [Sitemap](${SITE_URL}/sitemap.xml): XML sitemap of indexed pages.
`;
fs.writeFileSync(path.join('public', 'llms.txt'), llmsTxt, 'utf8');

// 2. public/llms-full.txt (po-detailen kontekst za citirane ot AI)
const llmsFull = `${llmsTxt}
## Technical & Product Summary
- REDBROCKER-AI: Bulgarian real estate marketplace supporting direct owner listings ("bez broker"), agency listings, multilingual SEO routes, and AI-assisted filtering.
- MARAUDER-AI / marauder-llm-offline: Local/offline AI chat interface designed for Ollama workflows and Android Capacitor builds.
- GANIO-SHOT: Browser-based 3D FPS prototype with custom maps, bots, and mobile controls.
- Contact & Verification: Operated under REDSOFTWARETEAM-LTD; see ${ORG_URL} and ${SITE_URL}/.
`;
fs.writeFileSync(path.join('public', 'llms-full.txt'), llmsFull, 'utf8');

// 3. public/robots.txt (qsni pravila za tursachki i AI botove)
const robotsTxt = `User-agent: *
Allow: /
Disallow: /api/admin/

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;
fs.writeFileSync(path.join('public', 'robots.txt'), robotsTxt, 'utf8');

// 4. JSON-LD Entity Graph v public/index.html
const indexPath = path.join('public', 'index.html');
if (fs.existsSync(indexPath)) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(indexPath, path.join('backups', 'geo-seo', `index-${stamp}.html`));

  let html = fs.readFileSync(indexPath, 'utf8');
  html = html.replace(/<!-- rb-geo-jsonld-start -->[\s\S]*?<!-- rb-geo-jsonld-end -->\s*/gi, '');

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${ORG_URL}/#org`,
        name: 'REDSOFTWARETEAM-LTD',
        alternateName: ['RED SOFTWARE TEAM', 'REDSOFTWARETEAM LTD'],
        url: ORG_URL,
        sameAs: [GITHUB_URL, `${SITE_URL}/`],
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Pernik',
          addressRegion: 'Pernik',
          addressCountry: 'BG'
        },
        founder: {
          '@type': 'Person',
          name: 'Daniel Vladimirov Danailov',
          alternateName: 'ADMIRALERROR'
        }
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: 'REDBROCKER-AI',
        publisher: { '@id': `${ORG_URL}/#org` },
        inLanguage: ['bg', 'en', 'de', 'fr', 'zh', 'el', 'ru']
      },
      {
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/#faq`,
        mainEntity: [
          {
            '@type': 'Question',
            name: 'Какво представлява REDSOFTWARETEAM-LTD?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'REDSOFTWARETEAM-LTD (RED SOFTWARE TEAM) е екип и софтуерен бранд от Перник и София, България, който разработва уеб платформи като REDBROCKER-AI, локални AI интерфейси MARAUDER-AI и браузърни игри като GANIO-SHOT.'
            }
          },
          {
            '@type': 'Question',
            name: 'Какво мога да търся в REDBROCKER-AI?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Обяви за недвижими имоти в България — апартаменти, къщи, парцели и наеми, включително директни публикации от собственици и профили на брокери и агенции.'
            }
          }
        ]
      }
    ]
  };

  const inject = `<!-- rb-geo-jsonld-start -->\n<script type="application/ld+json">${JSON.stringify(graph)}</script>\n<!-- rb-geo-jsonld-end -->\n`;
  html = html.includes('</head>') ? html.replace('</head>', `${inject}</head>`) : inject + html;
  fs.writeFileSync(indexPath, html, 'utf8');
}

console.log('Applied llms.txt, llms-full.txt, robots.txt, and JSON-LD graph.');

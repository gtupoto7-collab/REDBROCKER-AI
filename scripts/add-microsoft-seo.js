const fs = require('fs');

const file = 'public/index.html';

if (!fs.existsSync(file)) {
  console.error('ERROR: public/index.html not found');
  process.exit(1);
}

let html = fs.readFileSync(file, 'utf8');

if (!/<head\b[^>]*>/i.test(html)) {
  console.error('ERROR: HTML head not found');
  process.exit(1);
}

const backup = file + '.seo-backup';
fs.copyFileSync(file, backup);

const title =
  'REDBROCKER-AI | Имоти, Наеми, Продажби и Брокери';

const description =
  'REDBROCKER-AI - платформа за недвижими имоти в България. ' +
  'Разгледайте апартаменти, къщи, парцели, имоти под наем, ' +
  'обяви от собственици, брокери и агенции.';

const site =
  'https://redbrocker-ai.onrender.com/';

function esc(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const seo = `
<!-- REDBROCKER-AI SEO PRO START -->
<title>${esc(title)}</title>

<meta name="description"
content="${esc(description)}">

<meta name="robots"
content="index, follow, max-image-preview:large">

<meta name="bingbot"
content="index, follow, max-image-preview:large">

<meta name="googlebot"
content="index, follow, max-image-preview:large">

<meta name="author"
content="RED SOFTWARE TEAM LTD">

<meta name="theme-color"
content="#080d1d">

<link rel="canonical"
href="${site}">

<meta property="og:type"
content="website">

<meta property="og:locale"
content="bg_BG">

<meta property="og:site_name"
content="REDBROCKER-AI">

<meta property="og:title"
content="${esc(title)}">

<meta property="og:description"
content="${esc(description)}">

<meta property="og:url"
content="${site}">

<meta name="twitter:card"
content="summary">

<meta name="twitter:title"
content="${esc(title)}">

<meta name="twitter:description"
content="${esc(description)}">

<!-- REDBROCKER-AI SEO PRO END -->
`;

html = html.replace(
  /<!-- REDBROCKER-AI SEO PRO START -->[\s\S]*?<!-- REDBROCKER-AI SEO PRO END -->/g,
  ''
);

html = html.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, '');

html = html.replace(
  /<meta\b(?=[^>]*\bname\s*=\s*["\x27](?:description|robots|bingbot|googlebot|author|theme-color|twitter:card|twitter:title|twitter:description)["\x27])[^>]*>/gi,
  ''
);

html = html.replace(
  /<meta\b(?=[^>]*\bproperty\s*=\s*["']og:(?:type|locale|site_name|title|description|url)["'])[^>]*>/gi,
  ''
);

html = html.replace(
  /<link\b(?=[^>]*\brel\s*=\s*["']canonical["'])[^>]*>/gi,
  ''
);

html = html.replace(
  /<head\b[^>]*>/i,
  match => match + '\n' + seo
);

fs.writeFileSync(file, html, 'utf8');

console.log('Microsoft Bing SEO installed');
console.log('Google SEO installed');
console.log('Open Graph installed');
console.log('Canonical URL installed');
console.log('Backup:', backup);

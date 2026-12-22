const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const candidates = ['png', 'jpg', 'jpeg', 'webp', 'svg']
  .map((ext) => `assets/gerb11-logo.${ext}`)
  .filter((rel) => fs.existsSync(path.join('public', rel)));

const relAsset = candidates[0] || 'assets/red-wolf-emblem.svg';
const isSvg = relAsset.endsWith('.svg');
const mimeType = relAsset.endsWith('.png')
  ? 'image/png'
  : relAsset.endsWith('.webp')
  ? 'image/webp'
  : isSvg
  ? 'image/svg+xml'
  : 'image/jpeg';

const baseUrl = 'https://redbrocker-ai.onrender.com';
const ogImageUrl = `${baseUrl}/${relAsset}?v=21`;

const metaBlock = `<!-- RB-GERB11-OG-V21-START -->
<meta property="og:type" content="website">
<meta property="og:site_name" content="REDBROCKER-AI PRO">
<meta property="og:title" content="REDBROCKER-AI PRO • RED SOFTWARE TEAM LTD">
<meta property="og:description" content="International real estate brokerage, VIP listings, PayPal / Cards, TON Keeper & Telegram Stars.">
<meta property="og:url" content="${baseUrl}/">
<meta property="og:image" content="${ogImageUrl}">
<meta property="og:image:secure_url" content="${ogImageUrl}">
<meta property="og:image:type" content="${mimeType}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="REDBROCKER-AI PRO • RED SOFTWARE TEAM LTD">
<meta name="twitter:description" content="International real estate brokerage, VIP listings, PayPal / Cards, TON Keeper & Telegram Stars.">
<meta name="twitter:image" content="${ogImageUrl}">
<link rel="icon" type="${mimeType}" href="/${relAsset}?v=21">
<link rel="apple-touch-icon" href="/${relAsset}?v=21">
<!-- RB-GERB11-OG-V21-END -->`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'gerb11-og-v21', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<!-- RB-GERB11-OG-V21-START -->[\s\S]*?<!-- RB-GERB11-OG-V21-END -->\s*/g, '');
  html = html.includes('</head>') ? html.replace('</head>', `${metaBlock}\n</head>`) : `${metaBlock}\n${html}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Updated OG meta in', file, '->', ogImageUrl);
}

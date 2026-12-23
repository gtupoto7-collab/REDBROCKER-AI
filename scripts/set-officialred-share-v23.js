const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const candidates = ['png', 'jpg', 'jpeg', 'webp']
  .map((ext) => `assets/officialred-share.${ext}`)
  .filter((rel) => fs.existsSync(path.join('public', rel)));

const shareRel = candidates[0] || 'assets/red-wolf-emblem.svg';
const mimeType = shareRel.endsWith('.png')
  ? 'image/png'
  : shareRel.endsWith('.webp')
  ? 'image/webp'
  : shareRel.endsWith('.svg')
  ? 'image/svg+xml'
  : 'image/jpeg';

const baseUrl = 'https://redbrocker-ai.onrender.com';
const shareUrl = `${baseUrl}/${shareRel}?v=23`;

const shareMeta = `<!-- RB-OFFICIALRED-SHARE-V23-START -->
<meta property="og:type" content="website">
<meta property="og:site_name" content="REDBROCKER-AI PRO">
<meta property="og:title" content="REDBROCKER-AI PRO • RED SOFTWARE TEAM LTD">
<meta property="og:description" content="International real estate brokerage, VIP listings, PayPal / Cards, TON Keeper & Telegram Stars.">
<meta property="og:url" content="${baseUrl}/">
<meta property="og:image" content="${shareUrl}">
<meta property="og:image:secure_url" content="${shareUrl}">
<meta property="og:image:type" content="${mimeType}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="REDBROCKER-AI PRO • RED SOFTWARE TEAM LTD">
<meta name="twitter:description" content="International real estate brokerage, VIP listings, PayPal / Cards, TON Keeper & Telegram Stars.">
<meta name="twitter:image" content="${shareUrl}">
<!-- RB-OFFICIALRED-SHARE-V23-END -->`;

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'officialred-share-v23', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<!-- RB-(GERB11-OG-V21|OFFICIALRED-SHARE-V22|OFFICIALRED-SHARE-V23)-START -->[\s\S]*?<!-- RB-(GERB11-OG-V21|OFFICIALRED-SHARE-V22|OFFICIALRED-SHARE-V23)-END -->\s*/g, '');
  html = html.replace(/<script[^>]*id=["']rb-gerb11-logo-v20-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.replace(/<style[^>]*id=["']rb-gerb11-logo-v20-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${shareMeta}\n</head>`) : `${shareMeta}\n${html}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Updated share preview in', file, '->', shareUrl);
}

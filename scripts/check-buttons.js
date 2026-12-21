const fs = require('fs');
const path = require('path');

const pubDir = path.join(process.cwd(), 'public');
const htmlFiles = fs.readdirSync(pubDir).filter((f) => f.endsWith('.html'));
const appCode = ['public/app.js', 'public/rb-pages.js', 'public/i18n.js']
  .filter((f) => fs.existsSync(f))
  .map((f) => fs.readFileSync(f, 'utf8'))
  .join('\n');

const definedFns = new Set();
for (const m of appCode.matchAll(/(?:function\s+([a-zA-Z0-9_]+)|window\.([a-zA-Z0-9_]+)\s*=)/g)) {
  definedFns.add(m[1] || m[2]);
}

let issues = 0;
for (const file of htmlFiles) {
  const full = path.join(pubDir, file);
  const html = fs.readFileSync(full, 'utf8');
  for (const m of html.matchAll(/(?:function\s+([a-zA-Z0-9_]+)|window\.([a-zA-Z0-9_]+)\s*=)/g)) {
    definedFns.add(m[1] || m[2]);
  }

  for (const b of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
    const attrs = b[1];
    const label = b[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const type = (attrs.match(/type\s*=\s*["']([^"']+)["']/i)?.[1] || 'submit').toLowerCase();
    const onclick = attrs.match(/onclick\s*=\s*["']([^"']+)["']/i)?.[1] || '';

    if (!onclick && type !== 'submit') {
      console.log(`WARN [${file}] button bez onclick: "${label}"`);
      issues += 1;
    } else if (onclick) {
      const fn = onclick.match(/([a-zA-Z0-9_]+)\s*\(/)?.[1];
      if (fn && !definedFns.has(fn) && !['alert', 'confirm', 'open', 'close'].includes(fn)) {
        console.log(`ERR  [${file}] lipsva handler ${fn}() za "${label}"`);
        issues += 1;
      }
    }
  }

  for (const a of html.matchAll(/<a\b([^>]*)>/gi)) {
    const href = a[1].match(/href\s*=\s*["']([^"']*)["']/i)?.[1];
    if (href === '#' || href === '' || href === 'javascript:void(0)') {
      console.log(`WARN [${file}] prazna/dummy vryzka href="${href}"`);
      issues += 1;
    }
  }
}

console.log(issues === 0 ? 'OK: Vsichki staticheski butoni i vryzki imat handler/href.' : `FOUND ${issues} issues.`);
process.exit(issues === 0 ? 0 : 1);

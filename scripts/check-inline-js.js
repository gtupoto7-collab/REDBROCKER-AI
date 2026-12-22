const fs = require('fs');
const vm = require('vm');

const files = process.argv.slice(2);
const targets = files.length ? files : ['public/index.html'];
let total = 0;
let bad = 0;

for (const f of targets) {
  if (!fs.existsSync(f)) {
    console.error(`! Липсва файл: ${f}`);
    bad++;
    continue;
  }
  const html = fs.readFileSync(f, 'utf8');
  const re = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  let i = 0;
  while ((m = re.exec(html))) {
    i++;
    total++;
    try {
      new vm.Script(m[1], { filename: `${f}#inline-${i}` });
    } catch (e) {
      bad++;
      console.error(`✗ ${f} inline #${i}: ${e.message}`);
    }
  }
}

console.log(
  bad
    ? `\n${bad} счупени от ${total} блока`
    : `\nВсички ${total} inline блока са валидни`
);
process.exit(bad ? 1 : 0);

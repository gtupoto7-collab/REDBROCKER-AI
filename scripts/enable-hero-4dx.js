const fs = require('fs');
const path = require('path');

const files = ['index.html', 'public/index.html'].filter((f) => fs.existsSync(f));
if (!files.length) {
  console.error('No index.html found');
  process.exit(1);
}

const cssBlock = [
  '<style id="rb-hero-4dx-css">',
  '  .hero{position:relative;overflow:hidden;perspective:1400px}',
  '  .hero::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:1;background:radial-gradient(circle at var(--mx,72%) var(--my,35%),rgba(233,191,112,.22),transparent 34%),radial-gradient(circle at 18% 82%,rgba(255,48,78,.14),transparent 40%),linear-gradient(180deg,rgba(8,11,18,.12) 0%,rgba(8,11,18,.78) 100%);mix-blend-mode:screen}',
  '  #rbHero4dxCanvas{position:absolute;inset:-4%;width:108%;height:108%;pointer-events:none;z-index:1;opacity:.72;transform:translate3d(var(--px,0px),var(--py,0px),0) scale(1.06) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transform-origin:center center;transition:transform .28s cubic-bezier(.16,1,.3,1);will-change:transform}',
  '  .hero-content{position:relative;z-index:2;transform:translate3d(calc(var(--px,0px) * -0.35),calc(var(--py,0px) * -0.35),0);transition:transform .35s cubic-bezier(.16,1,.3,1)}',
  '  @media (prefers-reduced-motion:reduce){#rbHero4dxCanvas,.hero-content{transform:none !important;transition:none !important}}',
  '</style>'
].join('\n');

const jsBlock = [
  '<script id="rb-hero-4dx-js">',
  '(function () {',
  '  if (window.__rbHero4dxReady) return;',
  '  window.__rbHero4dxReady = true;',
  '  const hero = document.querySelector(".hero");',
  '  if (!hero) return;',
  '  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;',
  '  let canvas = document.getElementById("rbHero4dxCanvas");',
  '  if (!canvas) {',
  '    canvas = document.createElement("canvas");',
  '    canvas.id = "rbHero4dxCanvas";',
  '    hero.insertBefore(canvas, hero.firstChild);',
  '  }',
  '  const ctx = canvas.getContext("2d", { alpha: true });',
  '  if (!ctx) return;',
  '  const img = new Image();',
  '  img.decoding = "async";',
  '  img.src = "/assets/hero-custom.jpg?v=" + Date.now();',
  '  const particles = Array.from({ length: 28 }, (_, i) => ({',
  '    x: Math.random(), y: Math.random(), r: 0.8 + (i % 3) * 0.9,',
  '    vx: (Math.random() - 0.5) * 0.00018, vy: -0.00008 - Math.random() * 0.00016,',
  '    a: 0.14 + Math.random() * 0.28',
  '  }));',
  '  let targetX = 0, targetY = 0, curX = 0, curY = 0, scrollShift = 0;',
  '  function resize() {',
  '    const dpr = Math.min(window.devicePixelRatio || 1, 2);',
  '    const rect = hero.getBoundingClientRect();',
  '    canvas.width = Math.max(1, Math.floor(rect.width * dpr));',
  '    canvas.height = Math.max(1, Math.floor(rect.height * dpr));',
  '    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);',
  '  }',
  '  resize();',
  '  window.addEventListener("resize", resize, { passive: true });',
  '  if (!reduced) {',
  '    hero.addEventListener("pointermove", (e) => {',
  '      const r = hero.getBoundingClientRect();',
  '      const nx = (e.clientX - r.left) / Math.max(1, r.width) - 0.5;',
  '      const ny = (e.clientY - r.top) / Math.max(1, r.height) - 0.5;',
  '      targetX = nx; targetY = ny;',
  '      hero.style.setProperty("--mx", Math.round((nx + 0.5) * 100) + "%");',
  '      hero.style.setProperty("--my", Math.round((ny + 0.5) * 100) + "%");',
  '    }, { passive: true });',
  '    hero.addEventListener("pointerleave", () => { targetX = 0; targetY = 0; }, { passive: true });',
  '    window.addEventListener("scroll", () => {',
  '      const r = hero.getBoundingClientRect();',
  '      scrollShift = Math.max(-1, Math.min(1, -r.top / Math.max(1, r.height)));',
  '    }, { passive: true });',
  '  }',
  '  let t0 = performance.now();',
  '  function frame(now) {',
  '    const dt = Math.min(0.05, (now - t0) / 1000);',
  '    t0 = now;',
  '    curX += (targetX - curX) * 0.08;',
  '    curY += (targetY - curY) * 0.08;',
  '    const px = (curX * 26).toFixed(2);',
  '    const py = (curY * 18 + scrollShift * 28).toFixed(2);',
  '    const rx = (-curY * 2.4).toFixed(2);',
  '    const ry = (curX * 3.2).toFixed(2);',
  '    hero.style.setProperty("--px", px + "px");',
  '    hero.style.setProperty("--py", py + "px");',
  '    hero.style.setProperty("--rx", rx + "deg");',
  '    hero.style.setProperty("--ry", ry + "deg");',
  '    const w = hero.clientWidth || 1;',
  '    const h = hero.clientHeight || 1;',
  '    ctx.clearRect(0, 0, w, h);',
  '    if (img.complete && img.naturalWidth > 0) {',
  '      const breathe = 1.03 + Math.sin(now * 0.00045) * 0.025;',
  '      const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * breathe;',
  '      const dw = img.naturalWidth * scale;',
  '      const dh = img.naturalHeight * scale;',
  '      const dx = (w - dw) * 0.5 - curX * 24;',
  '      const dy = (h - dh) * 0.5 - curY * 16 + scrollShift * 20;',
  '      ctx.globalAlpha = 0.92;',
  '      ctx.drawImage(img, dx, dy, dw, dh);',
  '    }',
  '    for (const p of particles) {',
  '      if (!reduced) {',
  '        p.x += p.vx * (dt * 60) + curX * 0.0006;',
  '        p.y += p.vy * (dt * 60);',
  '        if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }',
  '        if (p.x < -0.05) p.x = 1.05;',
  '        if (p.x > 1.05) p.x = -0.05;',
  '      }',
  '      ctx.globalAlpha = p.a;',
  '      ctx.fillStyle = "#e9bf70";',
  '      ctx.beginPath();',
  '      ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);',
  '      ctx.fill();',
  '    }',
  '    ctx.globalAlpha = 1;',
  '    requestAnimationFrame(frame);',
  '  }',
  '  requestAnimationFrame(frame);',
  '})();',
  '</script>'
].join('\n');

for (const file of files) {
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.copyFileSync(file, path.join('backups', 'hero-4dx', `${path.basename(file)}-${stamp}.html`));
  let html = fs.readFileSync(file, 'utf8');
  html = html.replace(/<style[^>]*id=["']rb-hero-4dx-css["'][^>]*>[\s\S]*?<\/style>\s*/gi, '');
  html = html.replace(/<script[^>]*id=["']rb-hero-4dx-js["'][^>]*>[\s\S]*?<\/script>\s*/gi, '');
  html = html.includes('</head>') ? html.replace('</head>', `${cssBlock}\n</head>`) : `${cssBlock}\n${html}`;
  html = html.includes('</body>') ? html.replace('</body>', `${jsBlock}\n</body>`) : `${html}\n${jsBlock}`;
  fs.writeFileSync(file, html, 'utf8');
  console.log('Enabled 4DX hero in', file);
}

#!/usr/bin/env bash
set -euo pipefail

mkdir -p public/assets backups/pro-merge
cp public/index.html "backups/pro-merge/index-$(date +%Y%m%d-%H%M%S).html" 2>/dev/null || true

# Tyrsene na failovete 1, 2, 3, 4 ot tipichnite Downloads putishta (WSL + Linux)
CANDIDATE_DIRS=(
  "$HOME/Downloads"
  "/mnt/c/Users/${USER:-admin}/Downloads"
)
for d in /mnt/c/Users/*/Downloads; do
  [ -d "$d" ] && CANDIDATE_DIRS+=("$d")
done

copy_asset() {
  local name="$1"
  local target="public/assets/${name}.jpg"
  for dir in "${CANDIDATE_DIRS[@]}"; do
    for cand in "$dir/$name" "$dir/${name}.jpg" "$dir/${name}.jpeg" "$dir/${name}.png" "$dir/${name}.webp"; do
      if [ -f "$cand" ]; then
        cp "$cand" "$target"
        echo "OK: $cand -> $target"
        return 0
      fi
    done
  done
  if [ -f "public/assets/hero-villa.jpg" ] && [ ! -f "$target" ]; then
    cp "public/assets/hero-villa.jpg" "$target"
    echo "FALLBACK: public/assets/hero-villa.jpg -> $target"
  else
    echo "WARN: $name not found in Downloads (keep existing if present)"
  fi
}

copy_asset "1"
copy_asset "2"
copy_asset "3"
copy_asset "4"

cat << 'CSSEOF' > public/pro-bg-blend.css
/* REDBROCKER-AI PRO — Blended background & under-options photo strip */
:root {
  --rb-blend-dark: #07080d;
  --rb-blend-red: #ff1738;
  --rb-blend-gold: #ffd36b;
}

.rb-blended-hero-bg {
  position: relative;
  background-color: var(--rb-blend-dark);
  background-image:
    radial-gradient(ellipse 80% 55% at 50% 0%, rgba(255, 23, 56, 0.28), transparent 68%),
    linear-gradient(180deg, rgba(7, 8, 13, 0.72) 0%, rgba(7, 8, 13, 0.35) 55%, rgba(7, 8, 13, 0.96) 100%),
    url('/assets/bg-2.jpg');
  background-size: cover, cover, cover;
  background-position: center, center, center 45%;
  background-blend-mode: screen, normal, normal;
}

#rbBlendedMediaStrip {
  position: relative;
  margin: 18px auto 28px;
  padding: 18px;
  border-radius: 20px;
  border: 1px solid rgba(255, 211, 107, 0.28);
  background:
    linear-gradient(180deg, rgba(7, 8, 13, 0.95) 0%, rgba(16, 19, 31, 0.72) 50%, rgba(7, 8, 13, 0.98) 100%);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.65), 0 0 28px rgba(255, 23, 56, 0.14);
  overflow: hidden;
}

.rb-blend-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.rb-blend-tile {
  position: relative;
  min-height: 150px;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.12);
}

.rb-blend-tile img {
  width: 100%;
  height: 100%;
  min-height: 150px;
  object-fit: cover;
  display: block;
  filter: saturate(1.12) contrast(1.08) brightness(0.78);
  transform: scale(1.03);
}

.rb-blend-tile::after {
  content: "";
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, #07080d 0%, transparent 18%, transparent 82%, #07080d 100%),
    linear-gradient(180deg, #07080d 0%, transparent 26%, transparent 72%, #07080d 100%);
  pointer-events: none;
}

@media (max-width: 768px) {
  .rb-blend-grid {
    grid-template-columns: 1fr;
  }
}
CSSEOF

python3 - << 'PYEOF'
from pathlib import Path

strip_html = """<section id="rbBlendedMediaStrip" aria-label="Vizualen fon pod opciite">
  <div class="rb-blend-grid">
    <div class="rb-blend-tile"><img src="/assets/bg-2.jpg" alt="Luksozna vila s baseyn" loading="lazy"></div>
    <div class="rb-blend-tile"><img src="/assets/bg-1.jpg" alt="Moderna biznes sgrada" loading="lazy"></div>
    <div class="rb-blend-tile"><img src="/assets/bg-3.jpg" alt="Sveta interiorna chast" loading="lazy"></div>
  </div>
</section>"""

for rel in ("public/index.html", "public/index-pro.html"):
    p = Path(rel)
    if not p.exists():
        continue
    html = p.read_text(encoding="utf-8")
    if "/pro-bg-blend.css" not in html and "</head>" in html:
        html = html.replace("</head>", '  <link rel="stylesheet" href="/pro-bg-blend.css">\n</head>', 1)
    if "rbBlendedMediaStrip" not in html:
        if "</main>" in html:
            html = html.replace("</main>", strip_html + "\n</main>", 1)
        elif "</body>" in html:
            html = html.replace("</body>", strip_html + "\n</body>", 1)
    p.write_text(html, encoding="utf-8")
    print("Updated", rel)
PYEOF

ls -lh public/assets/bg-*.jpg public/pro-bg-blend.css

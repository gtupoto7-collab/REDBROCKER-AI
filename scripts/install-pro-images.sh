#!/usr/bin/env bash
set -Eeuo pipefail

cd "$HOME/imoti-render"

echo "======================================"
echo " REDBROCKER-AI SAFE IMAGE INSTALLER"
echo "======================================"

# Намери Windows Downloads през WSL
DOWNLOADS=""

for dir in /mnt/c/Users/*/Downloads; do
  if [ -d "$dir" ]; then
    DOWNLOADS="$dir"
    break
  fi
done

if [ -z "$DOWNLOADS" ]; then
  echo "ERROR: Windows Downloads не е намерена."
  exit 1
fi

echo "Downloads: $DOWNLOADS"

# Backup
STAMP="$(date +%Y%m%d-%H%M%S)"
BACKUP="backups/pro-images-$STAMP"

mkdir -p "$BACKUP"

cp -a public/assets/. "$BACKUP/" 2>/dev/null || true

# Временна папка
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Търсене по част от имената
find_image() {
  local pattern="$1"

  find "$DOWNLOADS" -maxdepth 2 -type f \
    \( -iname "*.jpg" -o -iname "*.jpeg" \
       -o -iname "*.png" -o -iname "*.webp" \) \
    -iname "*$pattern*" \
    -print -quit
}

OFFICE="$(find_image 'Modern glass office building')"
APARTMENT="$(find_image 'Modern Apartment Interior')"
VILLA="$(find_image 'A luxury villa with a swimming pool')"

check_found() {
  local name="$1"
  local path="$2"

  if [ -z "$path" ]; then
    echo "ERROR: Липсва снимка: $name"
    exit 1
  fi

  echo "FOUND: $name"
  echo "$path"
}

check_found "OFFICE" "$OFFICE"
check_found "APARTMENT" "$APARTMENT"
check_found "VILLA" "$VILLA"

# Проверка на файловия формат
python3 - "$OFFICE" "$APARTMENT" "$VILLA" <<'PY'
import sys
import imghdr

for path in sys.argv[1:]:
    fmt = imghdr.what(path)
    if fmt not in ("jpeg", "png", "webp"):
        raise SystemExit(
            "ERROR: Невалидно изображение: " + path
        )
    print("VALID:", fmt, path)
PY

# Копиране
cp "$OFFICE" "$TMP/vip-office"
cp "$APARTMENT" "$TMP/vip-apartment"
cp "$VILLA" "$TMP/hero-villa"

# Конвертиране до JPEG с Pillow, ако е наличен
python3 - "$TMP" <<'PY'
from pathlib import Path
import sys

try:
    from PIL import Image, ImageOps
except ImportError:
    raise SystemExit(
        "ERROR: Липсва Pillow. "
        "Инсталирай: python3 -m pip install pillow"
    )

tmp = Path(sys.argv[1])
out = Path("public/assets")

files = {
    "vip-office": "vip-office.jpg",
    "vip-apartment": "vip-apartment.jpg",
    "hero-villa": "hero-villa.jpg",
}

for source, target in files.items():
    with Image.open(tmp / source) as img:
        img = ImageOps.exif_transpose(img)
        img = img.convert("RGB")
        img.thumbnail((1920, 1200))

        img.save(
            out / target,
            "JPEG",
            quality=85,
            optimize=True
        )

        print("CREATED:", target, img.size)

# VIP вилата използва същата снимка
with Image.open(out / "hero-villa.jpg") as img:
    img.save(
        out / "vip-villa.jpg",
        "JPEG",
        quality=85,
        optimize=True
    )
PY

# Финална проверка
for img in \
  hero-villa.jpg \
  vip-villa.jpg \
  vip-apartment.jpg \
  vip-office.jpg
do
  test -s "public/assets/$img" || {
    echo "ERROR: $img е празен"
    exit 1
  }
done

echo "===== FILE CHECK ====="
file public/assets/*.jpg

echo "===== SERVER CHECK ====="
node --check server.js

if [ -f scripts/check-inline-js.js ]; then
  node scripts/check-inline-js.js public/index.html
fi

echo "======================================"
echo " ALL IMAGES INSTALLED SUCCESSFULLY"
echo "======================================"

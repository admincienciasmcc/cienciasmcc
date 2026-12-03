#!/bin/sh
# Gera as cópias leves das fotos de public/uploads/: WebP de 360, 720 e 1400 px
# (para a página) e JPEG de 1200 px terminado em -og.jpg (para compartilhar).
# Precisa do sips (já vem no Mac) e do cwebp (brew install webp).
# Só cria o que falta; não mexe nos originais.
set -e
cd "$(dirname "$0")/../public/uploads"
TMP=$(mktemp -d)
for f in *.jpg *.jpeg *.png; do
  [ -f "$f" ] || continue
  case "$f" in *-og.jpg) continue;; esac
  base="${f%.*}"
  if [ ! -f "$base-og.jpg" ]; then
    sips --resampleWidth 1200 "$f" --out "$TMP/og.jpg" >/dev/null
    sips -s formatOptions normal "$TMP/og.jpg" --out "$base-og.jpg" >/dev/null
    echo "criada $base-og.jpg"
  fi
  for w in 360 720 1400; do
    [ -f "$base-$w.webp" ] && continue
    largura=$(sips -g pixelWidth "$f" | awk '/pixelWidth/{print $2}')
    if [ "$largura" -gt "$w" ]; then sips --resampleWidth "$w" "$f" --out "$TMP/x.jpg" >/dev/null; else cp "$f" "$TMP/x.jpg"; fi
    cwebp -quiet -q 74 -m 6 "$TMP/x.jpg" -o "$base-$w.webp"
    echo "criada $base-$w.webp"
  done
done
rm -rf "$TMP"

#!/bin/sh
# Convertit les images sources (assets-source/) en WebP pour le site (src/assets/img/).
# Usage : npm run images   (nécessite cwebp)
set -e
cd "$(dirname "$0")/.."
P=src/assets/img/packshots
F=src/assets/img/photos
mkdir -p "$P" "$F"

# conv <source> <sortie-sans-extension> <largeurs…> [-- crop x y l h]
conv() {
  src=$1; out=$2; shift 2
  crop=""
  widths=""
  while [ $# -gt 0 ]; do
    if [ "$1" = "--" ]; then shift; crop="-crop $1 $2 $3 $4"; break; fi
    widths="$widths $1"; shift
  done
  for w in $widths; do
    # shellcheck disable=SC2086
    cwebp -quiet -q 80 -m 6 -metadata none $crop -resize "$w" 0 "$src" -o "$out-$w.webp"
  done
}

# Packshots (rendus 3D et photos allumées, 1080 × 1350, fond #ECE6DC)
for f in assets-source/packshots/*.jpg; do
  conv "$f" "$P/$(basename "$f" .jpg)" 540 1080
done

# Photos du site actuel (lairial.eu). Les photos de projets portent un titre incrusté en bas : on le recadre.
S=assets-source/site-actuel/images
conv $S/atelier-fabrication.webp          $F/corinne-atelier     800 1400
conv $S/neomarqueterie-savoir-faire.webp  $F/geste-lamelles      800 1400
conv $S/neomarqueterie-tel.webp           $F/lumiere-macro       540 1080
conv $S/stockage-bois.webp                $F/atelier-presses     800 1400
conv $S/services.webp                     $F/lamelles-orange     800 1400
conv $S/projet-camus.webp                 $F/projet-camus        720 1048 -- 0 0 1048 800
conv $S/projet-restaurant-sam.webp        $F/projet-ombres       720 1020 -- 0 0 1020 760
conv $S/projet-sncf.webp                  $F/projet-sncf         720 1200 -- 0 0 1200 900
conv $S/projet-galeries-lafayette.webp    $F/projet-galeries     720 1020 -- 0 0 1020 760

ls "$P" "$F" | wc -l | xargs echo "images générées :"

#!/usr/bin/env bash
# Downloads every image URL listed in docs/hotel-data.md into assets/images/.
# Any 404, network failure or non-image response falls back to a generated
# Mediterranean placeholder (placeholder.jpg, or placeholder-logo.png for the logo).
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DATA_FILE="$ROOT/docs/hotel-data.md"
OUT_DIR="$ROOT/assets/images"
PLACEHOLDER="$OUT_DIR/placeholder.jpg"
LOGO_PLACEHOLDER="$OUT_DIR/placeholder-logo.png"
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"

mkdir -p "$OUT_DIR"

# filename|doc_url[|hi_res_url]
# Order and labels mirror docs/hotel-data.md. Some doc URLs under /media/.../placeholder/
# only serve 60px thumbnails; for those we prefer the hotel site's full-size original
# (hi_res_url) when the doc URL returns a tiny image, and still fall back to the doc URL
# and then to the generated placeholder if anything fails.
IMAGES=(
  "logo-white.png|https://www.kelibiabeachhotel.com/images/kelibia-logo/kelibia-logo-white.png"
  "beach-access.jpg|https://www.kelibiabeachhotel.com/images/2022/02/23/ab42c3f2-1691-4aba-8e9b-81feabf1eb1d_1_201_a.jpg"
  "beach-sunrise.jpg|https://www.kelibiabeachhotel.com/images/2022/02/23/photo-plage.jpg"
  "pool-outdoor.jpg|https://www.kelibiabeachhotel.com/images/2022/02/23/telechargement-6.jpg"
  "pool-indoor.jpg|https://www.kelibiabeachhotel.com/images/2022/02/23/piscine-couverte1.jpg"
  "reception.jpg|https://www.kelibiabeachhotel.com/images/2022/02/23/photo-reception61.jpg"
  "hall-garden.jpg|https://www.kelibiabeachhotel.com/images/2022/02/23/photo-reception71.jpg"
  "hotel-exterior.jpg|https://www.kelibiabeachhotel.com/images/2022/02/23/cap-bon-kelibia-beach.jpg"
  "spa-area.jpg|https://www.kelibiabeachhotel.com/images/2022/02/23/spa2.jpg"
  "wellness-room.jpg|https://www.kelibiabeachhotel.com/images/2022/02/23/spa.jpg"
  "rooms-view.jpg|https://www.kelibiabeachhotel.com/images/2022/02/23/3a43933d-9bdc-473f-a459-31cea85b3b4b.jpg"
  "garden.jpg|https://www.kelibiabeachhotel.com/images/2022/02/23/000143f4-16ed-4a22-994e-df3255ef677d.jpg"
  "sports-courts.jpg|https://www.kelibiabeachhotel.com/images/2022/02/23/terrain-foot.jpg"
  "bar-jazz.jpg|https://www.kelibiabeachhotel.com/images/2022/02/22/bar-hall.jpg"
  "pool-bar-cocktail.jpg|https://www.kelibiabeachhotel.com/images/2022/02/22/cocktail.jpg"
  "arcade.jpg|https://www.kelibiabeachhotel.com/images/2022/02/22/photo-arcade.jpg"
  "fresh-pasta.jpg|https://www.kelibiabeachhotel.com/images/2022/02/22/plat-1.jpg"
  "traditional-cuisine.jpg|https://www.kelibiabeachhotel.com/images/2022/02/22/plat8.jpg"
  "la-fontaine.jpg|https://www.kelibiabeachhotel.com/images/2022/02/22/photo-restaurant-a-la-carte.jpg"
  "mediterranean-dishes.jpg|https://www.kelibiabeachhotel.com/images/2022/02/23/b643c224.jpg"
  "restaurant-main.jpg|https://www.kelibiabeachhotel.com/media/com_sppagebuilder/placeholder/photo-restaurant1.jpg|https://www.kelibiabeachhotel.com/images/photo-restaurant1.jpg"
  "spa-massage.jpg|https://www.kelibiabeachhotel.com/media/com_sppagebuilder/placeholder/photo-centre-de-massage.jpg|https://www.kelibiabeachhotel.com/images/2022/02/18/photo-centre-de-massage.jpg"
  "room-classique.jpg|https://www.kelibiabeachhotel.com/media/com_sppagebuilder/placeholder/standard-marrone_4820.jpeg|https://www.kelibiabeachhotel.com/images/camere/nuove/standard-marrone_4820.jpeg"
  "room-deluxe.jpg|https://www.kelibiabeachhotel.com/media/com_sppagebuilder/placeholder/deluxe-marrone7330.jpeg|https://www.kelibiabeachhotel.com/images/camere/nuove/deluxe-marrone7330.jpeg"
  "room-suite.jpg|https://www.kelibiabeachhotel.com/media/com_sppagebuilder/placeholder/suite_7500.jpg|https://www.kelibiabeachhotel.com/images/camere/nuove/suite_7500.jpg"
  "beach.jpg|https://www.kelibiabeachhotel.com/media/com_sppagebuilder/placeholder/spiaggia-1-1.jpg|https://www.kelibiabeachhotel.com/images/spiaggia/spiaggia-1-1.jpg"
  "garden-facade.jpg|https://www.kelibiabeachhotel.com/media/com_sppagebuilder/placeholder/interfacade22.jpg|https://www.kelibiabeachhotel.com/images/hotel/interfacade22.jpg"
  "show-cooking.jpg|https://www.kelibiabeachhotel.com/media/com_sppagebuilder/placeholder/show-cooking.jpg|https://www.kelibiabeachhotel.com/images/2022/02/18/show-cooking.jpg"
  "kids.jpg|https://www.kelibiabeachhotel.com/media/com_sppagebuilder/placeholder/kids.jpg|https://www.kelibiabeachhotel.com/images/2022/02/18/kids.jpg"
  "excursions-camels.jpg|https://www.kelibiabeachhotel.com/media/com_sppagebuilder/placeholder/cammelli.jpg|https://www.kelibiabeachhotel.com/images/2022/02/18/cammelli.jpg"
  "beach-volley.png|https://www.kelibiabeachhotel.com/media/com_sppagebuilder/placeholder/beach-volley_mod.png|https://www.kelibiabeachhotel.com/images/beach-volley_mod.png"

  # --- Supplemental full-size photos from the same official hotel site ---
  # The docs list only a few room photos; these add the Superior room, its sea-view
  # terrace, and wide resort views used on Home / Explore / Map headers.
  "resort-pool.jpg|https://www.kelibiabeachhotel.com/images/slideshow/mare-kelibia-foto-2.jpg"
  "resort-night.jpg|https://www.kelibiabeachhotel.com/images/slideshow/panoramica-kelibia-foto-1.jpg"
  "pool-sea.jpg|https://www.kelibiabeachhotel.com/images/slideshow/spa-kelibia-img_5608.jpg"
  "room-superior.jpg|https://www.kelibiabeachhotel.com/images/camere/nuove/superior_7440-1.jpg"
  "room-superior-terrace.jpg|https://www.kelibiabeachhotel.com/images/camere/nuove/superior_7425.jpg"
)

# Safety net: make sure no image URL in the data doc was forgotten above.
missing=0
while IFS= read -r url; do
  if ! grep -Fq "$url" "$0"; then
    echo "✗ URL in docs/hotel-data.md is not listed in this script: $url" >&2
    missing=$((missing + 1))
  fi
done < <(grep -Eo 'https?://[^ )]+\.(jpg|jpeg|png|webp)' "$DATA_FILE" | sort -u)
if [ "$missing" -gt 0 ]; then
  echo "Aborting: $missing image URL(s) missing from scripts/fetch-images.sh" >&2
  exit 1
fi

try_download() {
  # Sets globals: DL_CODE, DL_MIME, DL_BYTES; downloads into $2 from $1 and returns 0 on a usable image.
  local url="$1" tmp="$2"
  DL_CODE="$(curl -sSL --max-time 40 -A "$UA" -o "$tmp" -w '%{http_code}' "$url" 2>/dev/null || echo 000)"
  DL_MIME="$(file -b --mime-type "$tmp" 2>/dev/null || echo unknown)"
  DL_BYTES="$(wc -c < "$tmp" | tr -d ' ')"
  [ "$DL_CODE" = "200" ] && [[ "$DL_MIME" == image/* ]] && [ "$DL_BYTES" -gt 0 ]
}

fetch_one() {
  local name="$1" doc_url="$2" hi_url="${3:-}"
  local dest="$OUT_DIR/$name"
  local tmp tmp_hi fallback

  tmp="$(mktemp "${TMPDIR:-/tmp}/kelibia-img.XXXXXX")"
  if try_download "$doc_url" "$tmp"; then
    # A sub-8KB image from the docs URL is a tiny CMS thumbnail: try the full-size original.
    if [ -n "$hi_url" ] && [ "$DL_BYTES" -lt 8000 ]; then
      tmp_hi="$(mktemp "${TMPDIR:-/tmp}/kelibia-img-hi.XXXXXX")"
      if try_download "$hi_url" "$tmp_hi" && [ "$DL_BYTES" -ge 8000 ]; then
        rm -f "$tmp"
        mv "$tmp_hi" "$dest"
        printf '✓ %-28s %6s KB  %s  (full-size original)\n' "$name" "$((DL_BYTES / 1024))" "${DL_MIME#image/}"
        return 0
      fi
      rm -f "$tmp_hi"
    fi
    mv "$tmp" "$dest"
    printf '✓ %-28s %6s KB  %s\n' "$name" "$((DL_BYTES / 1024))" "${DL_MIME#image/}"
    return 0
  fi

  rm -f "$tmp"
  if [ "$name" = "logo-white.png" ]; then fallback="$LOGO_PLACEHOLDER"; else fallback="$PLACEHOLDER"; fi
  cp "$fallback" "$dest"
  printf '↺ %-28s placeholder (%s, %s, %s bytes)\n' "$name" "$DL_CODE" "$DL_MIME" "$DL_BYTES"
}

if [ ! -f "$PLACEHOLDER" ]; then
  echo "Missing $PLACEHOLDER — cannot continue." >&2
  exit 1
fi

fallbacks=0
for entry in "${IMAGES[@]}"; do
  IFS='|' read -r name doc_url hi_url <<< "$entry"
  fetch_one "$name" "$doc_url" "${hi_url:-}" || true
  if cmp -s "$OUT_DIR/$name" "$PLACEHOLDER" || cmp -s "$OUT_DIR/$name" "$LOGO_PLACEHOLDER"; then
    fallbacks=$((fallbacks + 1))
  fi
done

echo ""
echo "Done: ${#IMAGES[@]} images in assets/images ($fallbacks placeholder fallback(s))."

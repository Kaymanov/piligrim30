// Run from frontend/ after replacing either original. Keep CSS and srcSet in sync.
import sharp from 'sharp';

for (const [asset, widths] of [
  ['winter-spruce', [200, 400, 600]],
  ['mortgage-keys', [400, 560, 800]],
]) {
  const base = 'public/images/' + asset;
  for (const width of widths) {
    await sharp(base + '.webp').resize({ width }).webp({ quality: 90, effort: 6 })
      .toFile(base + '-' + width + '.webp');
  }
}

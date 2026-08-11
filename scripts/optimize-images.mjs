/**
 * Asl PNG'lar 0.6–1.4 MB — landing uchun juda og'ir.
 * Ularni ikki o'lchamdagi WebP'ga aylantiramiz:
 *   *.webp    — mobil/planshet uchun (max 960px)
 *   *@2x.webp — retina va desktop uchun (max 1600px)
 *
 * Ishga tushirish: npm run images
 */
import { readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const SRC = new URL('../src/assets/', import.meta.url).pathname
const SIZES = [
  { suffix: '', maxWidth: 960, quality: 78 },
  { suffix: '@2x', maxWidth: 1600, quality: 74 },
]

/**
 * Bevosita import qilinadigan fayllar konvertatsiya qilinmaydi.
 * logo.png komponentlarda aynan PNG sifatida ishlatiladi.
 */
const EXCLUDE = new Set(['logo.png'])

const files = (await readdir(SRC)).filter(
  (f) => f.endsWith('.png') && !EXCLUDE.has(f),
)
if (files.length === 0) {
  console.log('Konvertatsiya uchun yangi PNG topilmadi.')
  process.exit(0)
}

for (const file of files) {
  const base = path.basename(file, '.png')
  const before = (await stat(path.join(SRC, file))).size

  for (const size of SIZES) {
    const out = path.join(SRC, `${base}${size.suffix}.webp`)
    await sharp(path.join(SRC, file))
      .resize({ width: size.maxWidth, withoutEnlargement: true })
      .webp({ quality: size.quality })
      .toFile(out)

    const after = (await stat(out)).size
    console.log(
      `${base}${size.suffix}.webp  ${(before / 1024).toFixed(0)}KB -> ${(after / 1024).toFixed(0)}KB`,
    )
  }
}

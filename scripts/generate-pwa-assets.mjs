import { mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import sharp from 'sharp'

const root = resolve(import.meta.dirname, '..')
const outDir = resolve(root, 'public/icons')
mkdirSync(outDir, { recursive: true })

function iconSvg(innerRadius) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 64 64">
  <rect width="64" height="64" fill="#114a59"/>
  <circle cx="32" cy="32" r="${innerRadius}" fill="#f7f4ee"/>
  <circle cx="32" cy="32" r="${innerRadius}" fill="none" stroke="#c7a05a" stroke-width="1"/>
  <circle cx="32" cy="22.6" r="4.6" fill="#c7a05a"/>
  <path d="M20 30.6c4-2.6 8-2.6 12 0 4-2.6 8-2.6 12 0" fill="none" stroke="#114a59" stroke-width="2" stroke-linecap="round"/>
  <path d="M15.5 37.4c3.6-2.8 7.2-2.8 10.8 0s7.2 2.8 10.8 0 7.2-2.8 10.8 0" fill="none" stroke="#185f71" stroke-width="2.2" stroke-linecap="round"/>
  <path d="M17.5 43.2c3.2-2.4 6.4-2.4 9.6 0s6.4 2.4 9.6 0 6.4-2.4 9.6 0" fill="none" stroke="#3292a4" stroke-width="1.8" stroke-linecap="round" opacity="0.85"/>
  <text x="32" y="52.4" text-anchor="middle" font-size="6.2" font-weight="700" letter-spacing="0.5" fill="#114a59" font-family="Georgia, 'Times New Roman', serif">1952</text>
</svg>`
}

const standard = Buffer.from(iconSvg(25.5))
const maskable = Buffer.from(iconSvg(21))

const targets = [
  { file: 'icon-192.png', size: 192, svg: standard },
  { file: 'icon-512.png', size: 512, svg: standard },
  { file: 'icon-maskable-512.png', size: 512, svg: maskable },
  { file: 'apple-touch-icon.png', size: 180, svg: standard },
]

for (const { file, size, svg } of targets) {
  await sharp(svg, { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toFile(resolve(outDir, file))
  console.log('generated', file, `${size}x${size}`)
}

const ogSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <defs>
    <linearGradient id="shade" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#072832" stop-opacity="0.94"/>
      <stop offset="0.58" stop-color="#072832" stop-opacity="0.62"/>
      <stop offset="1" stop-color="#072832" stop-opacity="0.18"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#shade)"/>
  <rect x="76" y="78" width="60" height="6" rx="3" fill="#d8b878"/>
  <text x="76" y="146" font-family="'Microsoft YaHei', 'Noto Sans SC', sans-serif" font-size="25" letter-spacing="9" fill="#d8b878">CAOHE UNIVERSITY</text>
  <text x="70" y="330" font-family="'Microsoft YaHei', 'Noto Sans SC', sans-serif" font-weight="700" font-size="146" letter-spacing="8" fill="#ffffff">漕河大学</text>
  <text x="78" y="418" font-family="'Microsoft YaHei', 'Noto Sans SC', sans-serif" font-size="44" letter-spacing="8" fill="#f3f6f5">上善若水 · 厚德致远</text>
  <rect x="78" y="474" width="1044" height="1" fill="#ffffff" fill-opacity="0.28"/>
  <text x="78" y="534" font-family="'Microsoft YaHei', 'Noto Sans SC', sans-serif" font-size="26" letter-spacing="3" fill="#ecd9b2">因河而生 · 依水而兴 · 始建于 1952 年</text>
</svg>`

await sharp(resolve(root, 'src/assets/images/hero-campus.jpg'))
  .resize(1200, 630, { fit: 'cover', position: 'attention' })
  .composite([{ input: Buffer.from(ogSvg) }])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(resolve(root, 'public/og-image.jpg'))
console.log('generated og-image.jpg 1200x630')
/**
 * 一次性图片优化脚本：把 src/assets/images 下的原始 JPG 压成多尺寸 WebP，
 * 输出到 src/assets/images/optimized/，由前端用 <picture> 优先加载、JPG 兜底。
 *
 * 仅在更新原图后手动执行：npm run optimize:images
 * 生成物会提交到仓库，构建与 CI 不依赖 sharp。
 */
import { mkdir, readdir, rm, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC_DIR = path.join(ROOT, 'src/assets/images')
const OUT_DIR = path.join(SRC_DIR, 'optimized')
const WIDTHS = [480, 960]
const WEBP_QUALITY = 70

await rm(OUT_DIR, { recursive: true, force: true })
await mkdir(OUT_DIR, { recursive: true })

const files = (await readdir(SRC_DIR))
  .filter((file) => /\.jpe?g$/i.test(file))
  .sort()

let totalJpg = 0
let totalWebp = 0

for (const file of files) {
  const input = path.join(SRC_DIR, file)
  const { width, height } = await sharp(input).metadata()
  if (!width || !height) throw new Error(`无法读取图片尺寸：${file}`)

  const base = path.basename(file, path.extname(file))
  const targets = [...WIDTHS.filter((w) => w < width), width]
  const parts = []

  for (const target of targets) {
    const output = path.join(OUT_DIR, `${base}-${target}.webp`)
    const info = await sharp(input)
      .resize({ width: target, withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY, effort: 5 })
      .toFile(output)
    totalWebp += info.size
    parts.push(`${target}w ${(info.size / 1024).toFixed(1)} KB`)
  }

  totalJpg += (await stat(input)).size
  console.log(`${file.padEnd(22)} ${String(width).padStart(4)}x${String(height).padEnd(4)} → ${parts.join(' · ')}`)
}

console.log(
  `\n原始 JPG 共 ${(totalJpg / 1024).toFixed(1)} KB；生成 ${files.length} 组多尺寸 WebP，体积合计 ${(totalWebp / 1024).toFixed(1)} KB`,
)
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { gzipSync } from 'node:zlib'

const assetsDir = resolve(import.meta.dirname, '..', 'dist', 'assets')
const BUDGET_BYTES = 150 * 1024

const files = readdirSync(assetsDir).filter((name) => /^index-.*\.js$/.test(name))
if (files.length === 0) {
  console.error('未找到入口主 JS（dist/assets/index-*.js），请先运行 npm run build')
  process.exit(1)
}

let failed = false
for (const name of files) {
  const size = readFileSync(resolve(assetsDir, name))
  const gzip = gzipSync(size)
  const ratio = `${(gzip.length / 1024).toFixed(2)} KB gzip`
  console.log(`${name}: ${(size.length / 1024).toFixed(2)} KB（${ratio}）`)
  if (gzip.length > BUDGET_BYTES) {
    console.error(`主 JS gzip ${(gzip.length / 1024).toFixed(2)} KB，超过 ${BUDGET_BYTES / 1024} KB 预算`)
    failed = true
  }
}
if (failed) process.exit(1)
console.log(`主 JS gzip 预算通过（≤ ${BUDGET_BYTES / 1024} KB）`)

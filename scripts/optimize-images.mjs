import sharp from 'sharp';
import { readdir, stat } from 'node:fs/promises';
import { join, parse } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const PUBLIC_DIR = join(__dirname, '..', 'public');

const TARGETS = ['me.png', 'spiderman.png', 'portrait.png', 'portrait-2.png', 'mask.png'];

async function fileSize(p) {
  try { return (await stat(p)).size; } catch { return 0; }
}
function fmt(n) { return (n / 1024).toFixed(1) + ' KB'; }

let totalIn = 0, totalOut = 0;

for (const name of TARGETS) {
  const src = join(PUBLIC_DIR, name);
  const { name: base } = parse(name);
  const dst = join(PUBLIC_DIR, base + '.webp');

  const srcSize = await fileSize(src);
  if (!srcSize) {
    console.log(`skip ${name} (not found)`);
    continue;
  }
  await sharp(src).webp({ quality: 82, effort: 6 }).toFile(dst);
  const dstSize = await fileSize(dst);
  totalIn += srcSize; totalOut += dstSize;
  const pct = (100 - (dstSize / srcSize) * 100).toFixed(1);
  console.log(`${name} → ${base}.webp   ${fmt(srcSize)} → ${fmt(dstSize)}   (-${pct}%)`);
}

console.log('---');
console.log(`Total: ${fmt(totalIn)} → ${fmt(totalOut)}   saved ${fmt(totalIn - totalOut)}`);

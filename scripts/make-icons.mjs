import sharp from 'sharp';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const PUBLIC_DIR = join(__dirname, '..', 'public');
const MASK = join(PUBLIC_DIR, 'mask.webp');

// ── 1. favicon-32 / favicon-64 — transparent BG, mask scaled to fit ────────
async function favicon(size, outName) {
  const out = join(PUBLIC_DIR, outName);
  await sharp(MASK)
    .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(out);
  console.log('wrote', outName);
}

// ── 2. apple-touch-icon — 180×180 on a near-black BG with red glow ────────
async function appleTouchIcon() {
  const size = 180;
  const padding = 18;
  const inner = size - padding * 2;
  // Dark base with a soft red radial glow.
  const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
    <defs>
      <radialGradient id="g" cx="50%" cy="55%" r="65%">
        <stop offset="0%" stop-color="#3a0608"/>
        <stop offset="100%" stop-color="#0a0203"/>
      </radialGradient>
    </defs>
    <rect width="${size}" height="${size}" rx="36" ry="36" fill="url(#g)"/>
  </svg>`;

  const maskBuf = await sharp(MASK)
    .resize(inner, inner, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  await sharp(Buffer.from(bg))
    .composite([{ input: maskBuf, top: padding, left: padding }])
    .png()
    .toFile(join(PUBLIC_DIR, 'apple-touch-icon.png'));
  console.log('wrote apple-touch-icon.png');
}

// ── 3. og-image — 1200×630 social card with mask + name + tagline ─────────
async function ogImage() {
  const W = 1200, H = 630;
  // Right-side mask area
  const maskSize = 460;
  const maskX = W - maskSize - 70;
  const maskY = (H - maskSize) / 2;

  const bg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <radialGradient id="g" cx="78%" cy="50%" r="55%">
        <stop offset="0%" stop-color="#4a0608" stop-opacity="0.9"/>
        <stop offset="60%" stop-color="#180204" stop-opacity="0.4"/>
        <stop offset="100%" stop-color="#0a0203" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="#0a0203"/>
    <rect width="${W}" height="${H}" fill="url(#g)"/>
    <!-- subtle grid -->
    <g stroke="#E2231A" stroke-opacity="0.06" stroke-width="1">
      ${Array.from({ length: 12 }).map((_, i) => `<line x1="${i * 100}" y1="0" x2="${i * 100}" y2="${H}"/>`).join('')}
      ${Array.from({ length: 7 }).map((_, i) => `<line x1="0" y1="${i * 100}" x2="${W}" y2="${i * 100}"/>`).join('')}
    </g>
    <!-- left text block -->
    <text x="80" y="160" fill="#E2231A" font-family="monospace" font-size="22" letter-spacing="6">SUBJECT 042 // KRRISH PROTOCOL</text>
    <text x="80" y="280" fill="#ffffff" font-family="Oswald, Impact, sans-serif" font-size="92" font-weight="900" letter-spacing="-2">GOURAV YADAV</text>
    <text x="80" y="350" fill="#ffffff" fill-opacity="0.78" font-family="Inter, system-ui, sans-serif" font-size="32" font-weight="500">Software Engineer · AI/ML &amp; Full-Stack</text>
    <text x="80" y="408" fill="#ffffff" fill-opacity="0.55" font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="400">4 production products in 8 months across defence, telecom &amp; security.</text>
    <!-- bottom-left URL bar -->
    <rect x="80" y="500" width="320" height="44" fill="none" stroke="#E2231A" stroke-opacity="0.6" stroke-width="2"/>
    <text x="100" y="530" fill="#E2231A" font-family="monospace" font-size="20" letter-spacing="4">▸ ENGAGE PROTOCOL</text>
  </svg>`;

  const maskBuf = await sharp(MASK)
    .resize(maskSize, maskSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .toBuffer();

  await sharp(Buffer.from(bg))
    .composite([{ input: maskBuf, top: Math.round(maskY), left: Math.round(maskX) }])
    .png({ compressionLevel: 9 })
    .toFile(join(PUBLIC_DIR, 'og-image.png'));
  console.log('wrote og-image.png');
}

await favicon(32, 'favicon-32.png');
await favicon(64, 'favicon-64.png');
await appleTouchIcon();
await ogImage();

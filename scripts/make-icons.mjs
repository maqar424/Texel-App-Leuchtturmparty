// Erzeugt alle App-Icons aus einer SVG-Vorlage: npm run icons
import { chromium } from '@playwright/test';

/** `scale` verkleinert das Motiv, damit runde Masken nichts abschneiden. */
const svg = (scale) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
  <rect width="512" height="512" fill="#12313C"/>
  <g transform="translate(256 256) scale(${scale}) translate(-256 -256)">
    <circle cx="256" cy="250" r="190" fill="#E4D6B4"/>
    <path d="M-300 400 Q100 350 256 384 Q420 410 812 360 V900 H-300 Z" fill="#08151F"/>
    <polygon points="206,178 306,178 336,400 176,400" fill="#B23A2E"/>
    <polygon points="206,178 248,178 234,400 176,400" fill="#6E1F22"/>
    <rect x="188" y="160" width="136" height="20" fill="#08151F"/>
    <rect x="220" y="104" width="72" height="58" fill="#12313C"/>
    <path d="M208 106 Q214 62 256 50 Q298 62 304 106 Z" fill="#6E1F22"/>
    <path d="M236 290 V246 Q256 220 276 246 V290 Z" fill="#F4B942"/>
  </g>
</svg>`;

const icons = [
  ['public/icon-192.png', 192, 1],
  ['public/icon-512.png', 512, 1],
  ['public/icon-maskable-512.png', 512, 0.78],
  ['public/apple-touch-icon.png', 180, 0.9],
  ['assets/icon.png', 1024, 0.9],
  ['assets/favicon.png', 48, 1.1],
];

const browser = await chromium.launch();
for (const [path, size, scale] of icons) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0">${svg(scale)}</body>`);
  await page.screenshot({ path });
  await page.close();
}
await browser.close();

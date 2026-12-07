// Renders the SVG icon artwork to the PNG sizes a PWA needs.
// Usage: npm run icons   (uses the Playwright Chromium already installed for e2e tests)
import { writeFile, mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { iconSvg } from './icon.svg.mjs';

const out = new URL('../public/', import.meta.url);
await mkdir(new URL('icons/', out), { recursive: true });

const targets = [
  { file: 'icons/icon-192.png', size: 192, svg: iconSvg({ rounded: true }) },
  { file: 'icons/icon-512.png', size: 512, svg: iconSvg({ rounded: true }) },
  // Maskable: full-bleed background, artwork kept inside the central 80% safe zone.
  { file: 'icons/icon-maskable-512.png', size: 512, svg: iconSvg({ rounded: false, scale: 0.78 }) },
  // iOS applies its own corner mask, so use a full-bleed square.
  { file: 'icons/apple-touch-icon.png', size: 180, svg: iconSvg({ rounded: false, scale: 0.9 }) },
];

await writeFile(new URL('favicon.svg', out), iconSvg({ rounded: true }));

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  for (const { file, size, svg } of targets) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(
      `<html><body style="margin:0;background:transparent">${svg.replace('width="512" height="512"', `width="${size}" height="${size}"`)}</body></html>`,
    );
    await page.screenshot({ path: new URL(file, out).pathname, omitBackground: true, clip: { x: 0, y: 0, width: size, height: size } });
    console.log('wrote', file);
  }
} finally {
  await browser.close();
}

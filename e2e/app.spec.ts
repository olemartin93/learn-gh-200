import { expect, test, type Page } from '@playwright/test';

async function swipe(page: Page, dx: number) {
  const card = page.getByTestId('swipe-card');
  const box = await card.boundingBox();
  if (!box) throw new Error('card not visible');
  const y = box.y + box.height / 2;
  const x = box.x + box.width / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  for (let i = 1; i <= 10; i++) await page.mouse.move(x + (dx * i) / 10, y);
  await page.mouse.up();
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('dashboard loads with readiness, goal and navigation', async ({ page }) => {
  await expect(page).toHaveTitle('GH-200');
  await expect(page.getByRole('heading', { name: 'Exam readiness' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
});

test('swiping a card right marks it known and earns XP', async ({ page }) => {
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Cards' }).click();
  const left = page.getByText(/left in this session/);
  const before = Number((await left.textContent())?.match(/\d+/)?.[0]);
  await swipe(page, 220);
  await expect(left).toHaveText(new RegExp(`^${before - 1} left`));
  await expect(page.getByLabel('1 experience points')).toBeVisible();
});

test('swiping left keeps the card in the session', async ({ page }) => {
  await page.goto('./#/cards');
  const left = page.getByText(/left in this session/);
  const before = await left.textContent();
  await swipe(page, -220);
  await expect(left).toHaveText(before ?? '');
});

test('a quick quiz gives feedback with an official source', async ({ page }) => {
  await page.goto('./#/quiz?mode=quick');
  await page.locator('fieldset label').first().click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText(/^(Correct!|Not quite\.)$/)).toBeVisible();
  const source = page.getByRole('link', { name: /GitHub Docs:/ });
  await expect(source).toHaveAttribute('href', /^https:\/\/docs\.github\.com\/en\/actions\//);
  await expect(source).toHaveAttribute('rel', 'noopener noreferrer');
});

test('a challenge can be solved', async ({ page }) => {
  await page.goto('./#/challenges/ch-fill-oidc');
  await page.getByLabel('Blank 1').fill('id-token');
  await page.getByLabel('Blank 2').fill('read');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.getByText('🎉 Correct!')).toBeVisible();
});

test('progress survives a reload', async ({ page }) => {
  await page.goto('./#/challenges/ch-fill-oidc');
  await page.getByLabel('Blank 1').fill('id-token');
  await page.getByLabel('Blank 2').fill('read');
  await page.getByRole('button', { name: 'Check' }).click();
  await page.reload();
  await expect(page.getByLabel('15 experience points')).toBeVisible();
});

test('web app manifest is installable', async ({ page, request }) => {
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href).toBeTruthy();
  const manifestUrl = new URL(href ?? '', page.url()).toString();
  const res = await request.get(manifestUrl);
  expect(res.ok()).toBe(true);
  const manifest = (await res.json()) as {
    name: string;
    short_name: string;
    display: string;
    start_url: string;
    icons: { src: string; sizes: string; purpose?: string }[];
  };
  expect(manifest.name).toBe('GH-200');
  expect(manifest.short_name).toBe('GH-200');
  expect(manifest.display).toBe('standalone');
  expect(manifest.icons.some((i) => i.sizes === '192x192')).toBe(true);
  expect(manifest.icons.some((i) => i.sizes === '512x512' && i.purpose === 'maskable')).toBe(true);
  for (const icon of manifest.icons) {
    const iconRes = await request.get(new URL(icon.src, manifestUrl).toString());
    expect(iconRes.ok(), icon.src).toBe(true);
    expect(iconRes.headers()['content-type']).toContain('image/png');
  }
});

test('works offline after the first visit', async ({ page, context }) => {
  // Wait until the service worker controls the page and has cached the app shell.
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null)).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Exam readiness' })).toBeVisible();
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Quiz' }).click();
  await page.getByText('Quick quiz').first().click();
  await expect(page.getByRole('button', { name: 'Check answer' })).toBeVisible();
  await context.setOffline(false);
});

test('has a strict Content-Security-Policy', async ({ page }) => {
  const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
  expect(csp).toContain("script-src 'self'");
  expect(csp).toContain("default-src 'self'");
});

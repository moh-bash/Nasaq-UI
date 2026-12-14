import { test, expect } from '@playwright/test';

test('route changes reset the main scroller, history restores it, and hashes target sections', async ({
  page,
}) => {
  await page.goto('/docs/components/accordion');
  const main = page.locator('#main-content');
  await expect(page.getByRole('heading', { level: 1, name: 'Accordion' })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  await main.evaluate((element) => {
    element.scrollTo({ top: element.scrollHeight, behavior: 'instant' });
  });
  const next = page.locator('[data-next]');
  await next.scrollIntoViewIfNeeded();
  const accordionScrollTop = await main.evaluate((element) => element.scrollTop);
  expect(accordionScrollTop).toBeGreaterThan(0);

  await next.click();
  await expect(page).toHaveURL(/\/docs\/components\/tabs$/);
  await expect.poll(() => main.evaluate((element) => element.scrollTop)).toBe(0);

  await page.getByRole('link', { name: /open in playground/i }).click();
  await expect(page).toHaveURL(/\/docs\/components\/tabs\/playground$/);
  await expect.poll(() => main.evaluate((element) => element.scrollTop)).toBe(0);

  await page.goBack();
  await expect(page).toHaveURL(/\/docs\/components\/tabs$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/docs\/components\/accordion$/);
  await expect.poll(async () => {
    const restoredScrollTop = await main.evaluate((element) => element.scrollTop);
    return Math.abs(accordionScrollTop - restoredScrollTop);
  }).toBeLessThanOrEqual(300);
  await page.goForward();
  await expect(page).toHaveURL(/\/docs\/components\/tabs$/);
  await expect.poll(() => main.evaluate((element) => element.scrollTop)).toBe(0);

  await page.goto('/docs/components/accordion#usage');
  const usage = page.locator('#usage');
  await expect.poll(async () => {
    const [mainBounds, usageBounds] = await Promise.all([
      main.boundingBox(),
      usage.boundingBox(),
    ]);
    return usageBounds.y - mainBounds.y;
  }).toBeGreaterThanOrEqual(20);

  await page.reload();
  await expect(page).toHaveURL(/\/docs\/components\/accordion#usage$/);
  await expect.poll(async () => {
    const [mainBounds, usageBounds] = await Promise.all([
      main.boundingBox(),
      usage.boundingBox(),
    ]);
    return usageBounds.y - mainBounds.y;
  }).toBeGreaterThanOrEqual(20);

  await page.getByRole('button', { name: 'AR Arabic' }).click();
  await expect(page).toHaveURL(/\/docs\/components\/accordion#usage$/);
  await expect.poll(() => main.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  await page.getByRole('button', { name: /^EN/ }).click();
  await expect.poll(() => main.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);

  await page.evaluate(() => {
    window.location.hash = 'notes';
  });
  await expect(page).toHaveURL(/\/docs\/components\/accordion#notes$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/docs\/components\/accordion#usage$/);
  await expect.poll(async () => {
    const [mainBounds, usageBounds] = await Promise.all([
      main.boundingBox(),
      usage.boundingBox(),
    ]);
    return usageBounds.y - mainBounds.y;
  }).toBeGreaterThanOrEqual(20);
  await page.goForward();
  await expect(page).toHaveURL(/\/docs\/components\/accordion#notes$/);
  await expect.poll(async () => {
    const [mainBounds, notesBounds] = await Promise.all([
      main.boundingBox(),
      page.locator('#notes').boundingBox(),
    ]);
    return notesBounds.y - mainBounds.y;
  }).toBeGreaterThanOrEqual(20);
});

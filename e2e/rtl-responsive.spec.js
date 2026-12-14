import { test, expect } from '@playwright/test';

const VIEWPORTS = [
  { width: 320, height: 700 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

async function setLanguage(page, language) {
  await page.locator(`button[aria-label^="${language.toUpperCase()} "]`).click();
  await expect(page.locator('html')).toHaveAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
}

async function expectNoHorizontalOverflow(page) {
  const overflow = await page.evaluate(() => ({
    document: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    body: document.body.scrollWidth > document.documentElement.clientWidth,
  }));
  expect(overflow).toEqual({ document: false, body: false });
}

test('RTL shell drawers open from the correct edges and remain keyboard accessible', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-1440', 'The viewport matrix runs in one project.');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs');

  const trigger = page.locator('#shell-mobile-trigger');
  const sidebar = page.locator('aside[aria-label="Sidebar"]');
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('searchbox', { name: 'Search components' })).toBeFocused();
  await expect.poll(async () => (await sidebar.boundingBox())?.x).toBe(0);
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  await expect(sidebar).toHaveAttribute('role', 'dialog');
  await expect(sidebar).toHaveAttribute('aria-modal', 'true');
  await expect(trigger).toHaveAttribute('aria-controls', 'docs-sidebar');

  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('link', { name: 'Theming & tokens' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('searchbox', { name: 'Search components' })).toBeFocused();

  let box = await sidebar.boundingBox();
  expect(box.x).toBe(0);
  expect(box.y).toBeGreaterThanOrEqual(56);

  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');

  await setLanguage(page, 'ar');
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('searchbox', { name: 'البحث في المكوّنات' })).toBeFocused();
  await expect.poll(async () => {
    const openBox = await sidebar.boundingBox();
    return Math.round(openBox.x + openBox.width);
  }).toBe(390);
  box = await sidebar.boundingBox();
  expect(Math.round(box.x + box.width)).toBe(390);

  await page.locator('button[aria-label="Close sidebar"]').click({ position: { x: 30, y: 200 } });
  await expect(trigger).toBeFocused();
  await setLanguage(page, 'en');
  await trigger.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('searchbox', { name: 'Search components' })).toBeFocused();
  await expect.poll(async () => (await sidebar.boundingBox())?.x).toBe(0);

  await sidebar.locator('button[data-nav-label="button"]').click();
  await expect(page).toHaveURL(/\/docs\/components\/button$/);
  await expect(sidebar).toHaveAttribute('data-mobile', 'closed');
  await expect(trigger).toBeFocused();
});

test('desktop sidebar and inspector follow document direction', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-1440', 'The viewport matrix runs in one project.');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/docs/components/button/playground');

  const sidebar = page.locator('aside[aria-label="Sidebar"]');
  const inspector = page.locator('[data-inspector] > div:nth-child(2)');
  let sidebarBox = await sidebar.boundingBox();
  let inspectorBox = await inspector.boundingBox();
  expect(sidebarBox.x).toBe(0);
  expect(Math.round(inspectorBox.x + inspectorBox.width)).toBe(1440);

  await setLanguage(page, 'ar');
  sidebarBox = await sidebar.boundingBox();
  inspectorBox = await inspector.boundingBox();
  expect(Math.round(sidebarBox.x + sidebarBox.width)).toBe(1440);
  expect(inspectorBox.x).toBe(0);
});

test('mobile inspector respects RTL, preserves the header, and keeps code LTR', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-1440', 'The viewport matrix runs in one project.');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs/components/button/playground');

  const inspector = page.locator('[data-inspector] > div:nth-child(2)');
  const inspectorTrigger = page.locator('button[aria-controls="properties-inspector"]');
  await inspectorTrigger.focus();
  await page.keyboard.press('Enter');
  const inspectorDialog = page.locator('#properties-inspector');
  await expect(inspectorDialog).toHaveAttribute('role', 'dialog');
  await expect(inspectorDialog).toHaveAttribute('aria-modal', 'true');
  const firstInspectorControl = inspectorDialog.locator(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
  ).first();
  const lastInspectorControl = inspectorDialog.locator(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
  ).last();
  await expect(firstInspectorControl).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(lastInspectorControl).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(firstInspectorControl).toBeFocused();
  await expect.poll(async () => {
    const box = await inspector.boundingBox();
    return Math.round(box.x + box.width);
  }).toBe(390);
  let box = await inspector.boundingBox();
  expect(box.y).toBeGreaterThanOrEqual(56);
  await expect(page.locator('header').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(inspectorTrigger).toBeFocused();

  await setLanguage(page, 'ar');
  await inspectorTrigger.click();
  await expect.poll(async () => (await inspector.boundingBox()).x).toBe(0);
  box = await inspector.boundingBox();
  expect(box.x).toBe(0);
  expect(box.y).toBeGreaterThanOrEqual(56);
  await page.locator('[data-inspector] button[aria-label="Close panels"]').click({
    position: { x: 350, y: 200 },
  });
  await expect(inspectorTrigger).toBeFocused();
  await setLanguage(page, 'en');

  await page.getByRole('tab', { name: 'Code', exact: true }).click();
  await expect(page.getByRole('region', { name: 'JSX' })).toHaveAttribute('dir', 'ltr');
});

test('documentation and playground fit the required viewport matrix in both languages', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-1440', 'The viewport matrix runs in one project.');
  test.setTimeout(180_000);
  const consoleErrors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => consoleErrors.push(error.message));

  for (const language of ['en', 'ar']) {
    await page.setViewportSize(VIEWPORTS[0]);
    await page.goto('/docs/components/button');
    await setLanguage(page, language);

    for (const viewport of VIEWPORTS) {
      await page.setViewportSize(viewport);
      await page.goto('/docs/components/button');
      await expect(page.locator('main#main-content')).toBeVisible();
      await expectNoHorizontalOverflow(page);
      await page.screenshot({
        path: testInfo.outputPath(`docs-${language}-${viewport.width}.png`),
        fullPage: true,
      });

      await page.goto('/docs/components/button/playground');
      await expect(page.locator('#preview-canvas')).toBeVisible();
      await expectNoHorizontalOverflow(page);
      await page.screenshot({
        path: testInfo.outputPath(`playground-${language}-${viewport.width}.png`),
        fullPage: true,
      });
    }
  }

  expect(consoleErrors).toEqual([]);
});

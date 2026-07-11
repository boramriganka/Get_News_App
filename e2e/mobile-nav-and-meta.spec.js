// @ts-check
import { test, expect } from '@playwright/test';

/**
 * New-feature coverage:
 *  - Mobile hamburger menu open/close (PRD §2.4, §12.1 aria-expanded)
 *  - Robots meta on noindex routes (PRD §10.3)
 *  - Reading progress bar uses a JS inline width with no CSS transition (PRD §2.6)
 */

test.describe('Mobile hamburger menu', () => {
  // Narrow viewport triggers the mobile header (< 768px breakpoint).
  // Viewport-only (no isMobile) keeps this portable across chromium/firefox/webkit.
  test.use({ viewport: { width: 393, height: 851 } });

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('menu button exposes aria-expanded and toggles it open/closed', async ({ page }) => {
    const openBtn = page.getByRole('button', { name: /open menu/i });
    await expect(openBtn).toHaveAttribute('aria-expanded', 'false');

    await openBtn.click();
    await expect(openBtn).toHaveAttribute('aria-expanded', 'true');

    // A dedicated Close button lives inside the menu dialog.
    await page.getByRole('button', { name: /close menu/i }).click();
    await expect(openBtn).toHaveAttribute('aria-expanded', 'false');
  });

  test('open menu reveals the primary nav links and is a modal dialog', async ({ page }) => {
    await page.getByRole('button', { name: /open menu/i }).click();
    const dialog = page.getByRole('dialog', { name: /site menu/i });
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await expect(dialog.getByRole('link', { name: /explainers/i })).toBeVisible();
    // The mobile menu labels the newsroom link "News" (with a "reader" subtitle).
    await expect(dialog.getByRole('link', { name: /news/i })).toBeVisible();
  });

  test('selecting a nav link from the menu navigates and closes it', async ({ page }) => {
    await page.getByRole('button', { name: /open menu/i }).click();
    const dialog = page.getByRole('dialog', { name: /site menu/i });
    await dialog.getByRole('link', { name: /news/i }).click();
    await expect(page).toHaveURL('/news');
    await expect(page.getByRole('button', { name: /open menu/i })).toHaveAttribute('aria-expanded', 'false');
  });
});

test.describe('Robots meta on noindex routes (PRD §10.3)', () => {
  const robotsContent = (page) =>
    page.locator('meta[name="robots"]').getAttribute('content');

  test('/news/search is noindex, follow (thin internal search page)', async ({ page }) => {
    await page.goto('/news/search?q=react');
    await expect.poll(() => robotsContent(page)).toBe('noindex, follow');
  });

  test('/studio (Tech Radar) is noindex, nofollow (personal/studio route)', async ({ page }) => {
    await page.goto('/studio');
    await expect.poll(() => robotsContent(page)).toBe('noindex, nofollow');
  });
});

test.describe('Reading progress bar (PRD §2.6)', () => {
  test('explainer progress bar uses an inline width and no CSS width transition', async ({ page }) => {
    const { default: allExplainers } = await import('../src/explainers/index.js');
    await page.goto(`/explained/${allExplainers[0].slug}`);

    // The bar is the fixed, aria-hidden 2px element with an inline width style.
    const bar = page.locator('[aria-hidden="true"][style*="width"]').first();
    await expect(bar).toBeAttached();

    const info = await bar.evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        inlineWidth: el.getAttribute('style') || '',
        position: cs.position,
        height: cs.height,
        // PRD §2.6: width must not be CSS-animated (JS drives it each frame).
        transitionProperty: cs.transitionProperty,
        transitionDuration: cs.transitionDuration,
      };
    });

    expect(info.inlineWidth).toMatch(/width:\s*\d/);
    expect(info.position).toBe('fixed');
    expect(info.height).toBe('2px');
    const animatesWidth =
      /\b(all|width)\b/.test(info.transitionProperty) &&
      !/^0s(,\s*0s)*$/.test(info.transitionDuration);
    expect(animatesWidth).toBe(false);
  });

  test('progress bar advances as the reader scrolls', async ({ page }) => {
    const { default: allExplainers } = await import('../src/explainers/index.js');
    await page.goto(`/explained/${allExplainers[0].slug}`);
    const bar = page.locator('[aria-hidden="true"][style*="width"]').first();

    const widthAt = async () =>
      bar.evaluate((el) => parseFloat((el.getAttribute('style').match(/width:\s*([\d.]+)%/) || [])[1] || '0'));

    const before = await widthAt();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(200);
    const after = await widthAt();
    expect(after).toBeGreaterThan(before);
  });
});

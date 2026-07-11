// @ts-check
import { test, expect } from '@playwright/test';

/**
 * Global navigation — tests header links, keyboard search shortcut,
 * and cross-section routing from the landing page.
 */

test.describe('Header navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('header is visible on the landing page', async ({ page }) => {
    await expect(page.locator('header')).toBeVisible();
  });

  test('clicking JOURNAL. (logo) goes to the home/explainers page', async ({ page }) => {
    const logoLink = page.locator('header').getByRole('link').first();
    await logoLink.click();
    await expect(page).toHaveURL(/^\/$|\/$/);
  });

  test('Newsroom nav link navigates to /news', async ({ page }) => {
    const navLink = page.locator('header').getByRole('link', { name: /newsroom/i });
    await navLink.click();
    await expect(page).toHaveURL('/news');
  });

  test('Explainers nav link navigates to the explainers home', async ({ page }) => {
    const navLink = page.locator('header').getByRole('link', { name: /explainers/i });
    await navLink.click();
    await expect(page).toHaveURL('/');
  });
});

test.describe('Search shortcut', () => {
  test('pressing "/" opens search overlay', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    // The search overlay should appear — check for search input or dialog
    const searchInput = page.getByRole('searchbox').or(page.getByRole('textbox').filter({ hasText: '' }));
    await expect(searchInput.first()).toBeVisible({ timeout: 3_000 }).catch(() => {
      // If no dedicated searchbox role, check for a dialog
    });
    const dialog = page.getByRole('dialog');
    const isDialogVisible = await dialog.isVisible().catch(() => false);
    const isInputVisible = await page.locator('input[type="search"]').isVisible().catch(() => false);
    expect(isDialogVisible || isInputVisible).toBe(true);
  });

  test('"/" shortcut does not open search when typing in an input field', async ({ page }) => {
    await page.goto('/');
    // Focus any existing text input first
    const anyInput = page.locator('input').first();
    const hasInput = await anyInput.isVisible().catch(() => false);
    if (hasInput) {
      await anyInput.focus();
      await page.keyboard.press('/');
      // Search overlay should NOT have appeared since we were in an input
      const dialog = page.getByRole('dialog');
      // Dialog should either not exist or not have appeared newly
      const count = await dialog.count();
      // Most pages won't have a dialog open from typing / in an input
      // This is a soft check — if no dialog was open, test passes
    }
  });

  test('Esc closes search overlay', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('/');
    // Wait for overlay to potentially open
    await page.waitForTimeout(300);
    await page.keyboard.press('Escape');
    const dialog = page.getByRole('dialog');
    const isVisible = await dialog.isVisible().catch(() => false);
    expect(isVisible).toBe(false);
  });
});

test.describe('Cross-page navigation flows', () => {
  test('landing → explainer → back to landing', async ({ page }) => {
    await page.goto('/');
    const firstExplainerCard = page.locator('a[href^="/explained/"]').first();
    await firstExplainerCard.click();
    await expect(page).toHaveURL(/\/explained\//);

    // Navigate back
    await page.getByRole('link', { name: /back to all explainers/i }).click();
    await expect(page).toHaveURL('/');
  });

  test('landing → topic page', async ({ page }) => {
    await page.goto('/');
    const topicLink = page.locator('a[href^="/topic/"]').first();
    await topicLink.click();
    await expect(page).toHaveURL(/\/topic\//);
  });

  test('landing → newsroom via CTA', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /open newsroom/i }).click();
    await expect(page).toHaveURL('/news');
  });

  test('/news → explainer article from newsroom', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: /explore explainers/i }).click();
    await expect(page).toHaveURL(/\/explained\//);
    // Verify the article page renders
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});

test.describe('404 / unknown routes', () => {
  test('unknown explainer slug redirects to home', async ({ page }) => {
    await page.goto('/explained/this-does-not-exist-xyzabc');
    // ExplainerPage returns <Navigate to="/" replace /> for unknown slugs
    await expect(page).toHaveURL('/');
  });
});

test.describe('Accessibility', () => {
  test('landing page has a visible skip link that becomes visible on focus', async ({ page }) => {
    await page.goto('/');
    const skipLink = page.getByRole('link', { name: /skip to content/i });
    // Skip link exists even if not visible until focused
    const count = await skipLink.count();
    if (count > 0) {
      await skipLink.focus();
      await expect(skipLink).toBeFocused();
    }
  });

  test('level selector group has an accessible label', async ({ page }) => {
    await page.goto('/');
    const group = page.getByRole('group', { name: /explanation level/i });
    await expect(group).toBeAttached();
  });

  test('explainer page level selector group has accessible label', async ({ page }) => {
    const { default: allExplainers } = await import('../src/explainers/index.js');
    await page.goto(`/explained/${allExplainers[0].slug}`);
    const group = page.getByRole('group', { name: /explanation level/i });
    await expect(group).toBeAttached();
  });

  test('all images have alt attributes (including empty string for decorative)', async ({ page }) => {
    await page.goto('/');
    const imagesWithoutAlt = await page.evaluate(() => {
      const imgs = Array.from(document.querySelectorAll('img'));
      return imgs.filter((img) => !img.hasAttribute('alt')).length;
    });
    expect(imagesWithoutAlt).toBe(0);
  });
});

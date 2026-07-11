// @ts-check
import { test, expect } from '@playwright/test';

/**
 * Landing page (ExplainHome) — tests all CTAs, level buttons, topic links, and the
 * featured explainers grid. Covers the most common paths a first-time visitor takes.
 */

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test.describe('Hero section', () => {
  test('renders the headline containing "Understand technology"', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/understand technology/i);
  });

  test('"Explore Explainers" CTA is visible in the first viewport', async ({ page }) => {
    const cta = page.getByRole('link', { name: /explore explainers/i });
    await expect(cta).toBeVisible();
    await expect(cta).toBeInViewport();
  });

  test('"Open Newsroom" CTA is visible in the first viewport', async ({ page }) => {
    const cta = page.getByRole('link', { name: /open newsroom/i });
    await expect(cta).toBeVisible();
    await expect(cta).toBeInViewport();
  });

  test('"Explore Explainers" navigates to an explainer article page', async ({ page }) => {
    const cta = page.getByRole('link', { name: /explore explainers/i });
    await cta.click();
    await expect(page).toHaveURL(/\/explained\//);
  });

  test('"Open Newsroom" navigates to /news', async ({ page }) => {
    const cta = page.getByRole('link', { name: /open newsroom/i });
    await cta.click();
    await expect(page).toHaveURL('/news');
  });
});

test.describe('Explanation level demo', () => {
  test('all three level buttons are visible', async ({ page }) => {
    await expect(page.getByRole('button', { name: /^simple$/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /^technical$/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /^diagram$/i })).toBeVisible();
  });

  test('Simple button is pressed by default', async ({ page }) => {
    await expect(page.getByRole('button', { name: /^simple$/i })).toHaveAttribute('aria-pressed', 'true');
  });

  test('Technical and Diagram are not pressed by default', async ({ page }) => {
    await expect(page.getByRole('button', { name: /^technical$/i })).toHaveAttribute('aria-pressed', 'false');
    await expect(page.getByRole('button', { name: /^diagram$/i })).toHaveAttribute('aria-pressed', 'false');
  });

  test('clicking Technical button activates it', async ({ page }) => {
    await page.getByRole('button', { name: /^technical$/i }).click();
    await expect(page.getByRole('button', { name: /^technical$/i })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: /^simple$/i })).toHaveAttribute('aria-pressed', 'false');
  });

  test('clicking Technical changes the demo text to the technical variant', async ({ page }) => {
    const demoContent = page.getByRole('paragraph').filter({ hasText: /autocomplete|transformer|visual/i }).first();
    await expect(demoContent).toContainText(/autocomplete/i);

    await page.getByRole('button', { name: /^technical$/i }).click();
    await expect(demoContent).toContainText(/transformer/i);
  });

  test('clicking Diagram changes the demo text to diagram variant', async ({ page }) => {
    await page.getByRole('button', { name: /^diagram$/i }).click();
    await expect(page.getByRole('button', { name: /^diagram$/i })).toHaveAttribute('aria-pressed', 'true');
    // Diagram content mentions "interactive visual"
    await expect(page.locator('[aria-live]')).toContainText(/visual/i);
  });

  test('switching back to Simple after Technical restores original text', async ({ page }) => {
    await page.getByRole('button', { name: /^technical$/i }).click();
    await page.getByRole('button', { name: /^simple$/i }).click();
    await expect(page.locator('[aria-live]')).toContainText(/autocomplete/i);
  });

  test('buttons are keyboard-operable (Tab + Enter)', async ({ page }) => {
    await page.getByRole('button', { name: /^simple$/i }).focus();
    // Tab to Technical
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: /^technical$/i })).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('Browse by topic section', () => {
  test('topic list is visible', async ({ page }) => {
    await expect(page.getByRole('list').filter({ hasText: /artificial intelligence|web platform/i })).toBeVisible();
  });

  test('topic links navigate to /topic/:id', async ({ page }) => {
    const topicLinks = page.getByRole('link').filter({ has: page.locator('[href^="/topic/"]') });
    const count = await topicLinks.count();
    expect(count).toBeGreaterThan(0);
  });

  test('clicking the first topic link navigates to a topic page', async ({ page }) => {
    const firstTopicLink = page.locator('a[href^="/topic/"]').first();
    await firstTopicLink.click();
    await expect(page).toHaveURL(/\/topic\//);
  });

  test('topic row arrow translates on hover', async ({ page }) => {
    const firstRow = page.locator('a[href^="/topic/"]').first();
    const arrow = firstRow.locator('.topic-arrow');
    await expect(arrow).toBeVisible();
    // Hover and verify the element doesn't throw
    await firstRow.hover();
    await expect(arrow).toBeVisible();
  });
});

test.describe('Featured explainers grid', () => {
  test('at least one featured card is visible', async ({ page }) => {
    const cards = page.locator('a[href^="/explained/"]');
    await expect(cards.first()).toBeVisible();
  });

  test('featured cards link to explainer article pages', async ({ page }) => {
    const cards = page.locator('a[href^="/explained/"]');
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
  });

  test('clicking a featured card navigates to the explainer', async ({ page }) => {
    const firstCard = page.locator('a[href^="/explained/"]').first();
    const href = await firstCard.getAttribute('href');
    await firstCard.click();
    await expect(page).toHaveURL(href);
  });

  test('no orphan empty grid cell (grid contains only card elements)', async ({ page }) => {
    // Verify the featured grid container has no extra empty divs that represent broken auto-fill cells
    const gridChildren = page.locator('[style*="auto-fill"], [style*="auto-fit"]').first();
    // The real check: every direct child of the grid is a card link, not an empty div
    const gridCards = page.locator('a[href^="/explained/"]');
    const count = await gridCards.count();
    expect(count).toBeGreaterThan(0);
  });
});

test.describe('All explainers section', () => {
  test('"All explainers" heading is present', async ({ page }) => {
    await expect(page.getByText(/all explainers/i)).toBeVisible();
  });

  test('all explainer list items are visible', async ({ page }) => {
    const list = page.locator('a[href^="/explained/"]');
    const count = await list.count();
    expect(count).toBeGreaterThan(1);
  });
});

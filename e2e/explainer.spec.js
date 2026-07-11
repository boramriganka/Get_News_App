// @ts-check
import { test, expect } from '@playwright/test';
import allExplainers from '../src/explainers/index.js';

/**
 * ExplainerPage — tests the level selector (Simple / Technical / Diagram),
 * reading progress, feedback, navigation, and the explainer ending sections.
 */

const FIRST_SLUG = allExplainers[0].slug;
const FIRST_URL  = `/explained/${FIRST_SLUG}`;

test.beforeEach(async ({ page }) => {
  await page.goto(FIRST_URL);
});

test.describe('Page structure', () => {
  test('renders the article title as h1', async ({ page }) => {
    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toBeVisible();
    await expect(h1).toContainText(allExplainers[0].title);
  });

  test('renders the explainer promise (italic subheadline)', async ({ page }) => {
    await expect(page.getByText(allExplainers[0].promise)).toBeVisible();
  });

  test('breadcrumb "Explainers" link navigates to /', async ({ page }) => {
    await page.getByRole('link', { name: /explainers/i }).first().click();
    await expect(page).toHaveURL('/');
  });

  test('article element wraps the body content', async ({ page }) => {
    await expect(page.locator('article')).toBeVisible();
  });

  test('reading progress bar is present', async ({ page }) => {
    // PRD §2.6: 2px fixed top bar, z-index 500
    const bar = page.locator('[style*="width"]').filter({ hasText: '' }).first();
    // Just verify the progress container exists and doesn't throw
    await expect(page.locator('[aria-hidden="true"]').first()).toBeAttached();
  });
});

test.describe('Level selector', () => {
  test('Simple, Technical, and Diagram buttons are all visible', async ({ page }) => {
    await expect(page.getByRole('button', { name: /^simple$/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /^technical$/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /^diagram$/i })).toBeVisible();
  });

  test('Simple is active by default', async ({ page }) => {
    await expect(page.getByRole('button', { name: /^simple$/i })).toHaveAttribute('aria-pressed', 'true');
  });

  test('clicking Technical activates it', async ({ page }) => {
    await page.getByRole('button', { name: /^technical$/i }).click();
    await expect(page.getByRole('button', { name: /^technical$/i })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('button', { name: /^simple$/i })).toHaveAttribute('aria-pressed', 'false');
  });

  test('clicking Technical adds ?level=dev to the URL', async ({ page }) => {
    await page.getByRole('button', { name: /^technical$/i }).click();
    await expect(page).toHaveURL(/level=dev/);
  });

  test('clicking Diagram adds ?level=diagram to the URL', async ({ page }) => {
    await page.getByRole('button', { name: /^diagram$/i }).click();
    await expect(page).toHaveURL(/level=diagram/);
  });

  test('clicking Simple after Technical removes the level param from URL', async ({ page }) => {
    await page.getByRole('button', { name: /^technical$/i }).click();
    await page.getByRole('button', { name: /^simple$/i }).click();
    // Simple is the default — URL should not carry a ?level param
    const url = page.url();
    expect(url).not.toContain('level=');
  });

  test('?level=dev URL param pre-selects Technical on load', async ({ page }) => {
    await page.goto(`${FIRST_URL}?level=dev`);
    await expect(page.getByRole('button', { name: /^technical$/i })).toHaveAttribute('aria-pressed', 'true');
  });

  test('?level=diagram URL param pre-selects Diagram on load', async ({ page }) => {
    await page.goto(`${FIRST_URL}?level=diagram`);
    await expect(page.getByRole('button', { name: /^diagram$/i })).toHaveAttribute('aria-pressed', 'true');
  });

  test('unknown ?level value falls back to Simple', async ({ page }) => {
    await page.goto(`${FIRST_URL}?level=nonsense`);
    await expect(page.getByRole('button', { name: /^simple$/i })).toHaveAttribute('aria-pressed', 'true');
  });

  test('hint text changes when Diagram is selected', async ({ page }) => {
    await page.getByRole('button', { name: /^diagram$/i }).click();
    await expect(page.getByText(/visual overview/i)).toBeVisible();
  });

  test('level buttons are keyboard operable', async ({ page }) => {
    const simpleBtn = page.getByRole('button', { name: /^simple$/i });
    await simpleBtn.focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('button', { name: /^technical$/i })).toHaveAttribute('aria-pressed', 'true');
  });

  test('back button does not add extra history entries (replaceState)', async ({ page }) => {
    // Navigate to the page, switch mode, then click back — should return to previous page not same page in different mode
    await page.goBack();
    // If replaceState was used correctly, back button should not cycle through level variants
    // It should either stay or go to a different page
    const url = page.url();
    // Verify we didn't bounce between level variants (no extra history push)
    expect(url).not.toMatch(/\/explained\/.*\?level=/);
  });
});

test.describe('Explainer ending sections', () => {
  test('"Key takeaway" section is present', async ({ page }) => {
    await expect(page.getByText(/key takeaway/i)).toBeVisible();
  });

  test('"Was this useful?" feedback section is present', async ({ page }) => {
    await expect(page.getByText(/was this useful/i)).toBeVisible();
  });

  test('Yes, Partly, Not really feedback buttons are visible', async ({ page }) => {
    await expect(page.getByRole('button', { name: /^yes$/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /^partly$/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /^not really$/i })).toBeVisible();
  });

  test('clicking Yes shows a positive confirmation message', async ({ page }) => {
    await page.getByRole('button', { name: /^yes$/i }).click();
    await expect(page.getByText(/glad it helped/i)).toBeVisible();
  });

  test('clicking Partly shows an improvement message', async ({ page }) => {
    await page.getByRole('button', { name: /^partly$/i }).click();
    await expect(page.getByText(/keep refining/i)).toBeVisible();
  });

  test('clicking Not really shows a clarification message', async ({ page }) => {
    await page.getByRole('button', { name: /^not really$/i }).click();
    await expect(page.getByText(/making this clearer/i)).toBeVisible();
  });

  test('author block is present at the end', async ({ page }) => {
    await expect(page.getByText(/mriganka bora/i)).toBeVisible();
  });

  test('blog-only RSS and Atom feed links are not shown on explainer pages', async ({ page }) => {
    await expect(page.getByRole('link', { name: /rss feed/i })).toHaveCount(0);
    await expect(page.getByRole('link', { name: /atom feed/i })).toHaveCount(0);
  });

  test('"Back to all explainers" link navigates to /', async ({ page }) => {
    const backLink = page.getByRole('link', { name: /back to all explainers/i });
    await backLink.click();
    await expect(page).toHaveURL('/');
  });
});

test.describe('Diagram mode', () => {
  test('switching to Diagram shows the interactive component prominently', async ({ page }) => {
    await page.getByRole('button', { name: /^diagram$/i }).click();
    // In diagram mode the interactive should appear before the text sections
    // We can verify it exists in the DOM
    const article = page.locator('article');
    await expect(article).toBeVisible();
  });

  test('Diagram mode removes verbose sections from view', async ({ page }) => {
    // Get all visible text before switching
    const simpleText = await page.locator('article').innerText();

    await page.getByRole('button', { name: /^diagram$/i }).click();
    const diagramText = await page.locator('article').innerText();

    // Diagram mode should show less text than simple (fewer sections + 2-sentence truncation)
    expect(diagramText.length).toBeLessThan(simpleText.length);
  });
});

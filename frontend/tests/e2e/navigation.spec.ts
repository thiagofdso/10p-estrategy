import { test, expect } from '@playwright/test';

test('navigate through tabs and take screenshots', async ({ page }) => {
  // Go to the main page
  await page.goto('/');

  // Wait for the app to load
  await expect(page.locator('h1:has-text("Portal Método 10P")')).toBeVisible({ timeout: 10000 });

  // Ensure the Briefing tab is active and visible
  await expect(page.getByRole('button', { name: /Painel do Briefing & Backlog/i })).toBeVisible();

  // Briefing form specific elements
  await expect(page.locator('text=Segmento de Mercado')).toBeVisible();

  // Take screenshot of the first tab (Briefing)
  await page.screenshot({ path: 'screenshots/briefing.png', fullPage: true });

  // Navigate to "Os 10 Passos do Fluxo"
  await page.getByRole('button', { name: /Os 10 Passos do Fluxo/i }).click();

  // Verify that the Steps tab loaded (wait for an element like "Objetivos" from step 1)
  await expect(page.locator('text=Objetivos').first()).toBeVisible({ timeout: 5000 });

  // Take screenshot of the second tab (Steps)
  await page.screenshot({ path: 'screenshots/steps.png', fullPage: true });

  // Navigate to "Outcome & Entrega"
  await page.getByRole('button', { name: /Outcome & Entrega/i }).click();

  // Verify that the Outcome tab loaded
  await expect(page.locator('text=Consolidação e Geração do Outcome Tático').first()).toBeVisible({ timeout: 5000 });

  // Take screenshot of the third tab (Outcome)
  await page.screenshot({ path: 'screenshots/outcome.png', fullPage: true });
});

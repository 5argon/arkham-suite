import { expect, test } from '@playwright/test';

test('home page has the menu bar', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('menuitem', { name: 'File', exact: true }).click();
	await expect(page.getByRole('menuitem', { name: 'Load Database...' })).toBeVisible();
});

import { test, expect } from '@playwright/test';

// Student ID: 202310785

test.describe('Order form', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('valid order shows a PAID confirmation (202310785)', async ({ page }) => {
    await page.getByLabel('Customer ID').fill('C-202310785');
    await page.getByLabel('Quantity').fill('2');
    await page.getByLabel('Unit price').fill('30');

    await page.getByRole('button', { name: 'Place order' }).click();

    await expect(page.getByText('PAID')).toBeVisible();
    await expect(page.getByText('total 60')).toBeVisible();
  });

  test('invalid quantity shows the error message', async ({ page }) => {
    await page.getByLabel('Customer ID').fill('C-1');
    await page.getByLabel('Quantity').fill('0');
    await page.getByLabel('Unit price').fill('30');

    await page.getByRole('button', { name: 'Place order' }).click();

    await expect(page.getByText('Request rejected')).toBeVisible();
    await expect(page.getByText('Quantity must be positive')).toBeVisible();
  });
});
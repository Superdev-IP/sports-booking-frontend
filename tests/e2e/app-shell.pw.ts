import { expect, test } from '@playwright/test'

test('login screen loads in the browser', async ({ page }) => {
  await page.goto('/login')

  await expect(page.getByRole('heading', { name: 'Bine ai revenit' })).toBeVisible()
  await expect(page.getByLabel('Email')).toBeVisible()
  await expect(page.getByLabel('Parolă')).toBeVisible()
})

import { expect, test, type Page } from '@playwright/test'

const BASE_URL = 'https://coach-app-b5f.pages.dev'

function requiredEnvironmentValue(name: string) {
  const value = process.env[name]?.trim()
  if (!value) throw new Error(`Missing required environment variable: ${name}`)
  return value
}

async function login(page: Page, email: string, password: string) {
  await page.goto(`${BASE_URL}/login`)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Log in with password' }).click()
  await page.waitForLoadState('networkidle')
  await expect(page).not.toHaveURL(/\/login$/)
}

async function completeOnboarding(page: Page, fullName: string) {
  await expect(page).toHaveURL(/\/onboarding$/)

  await page.getByLabel('Full name').fill(fullName)
  await page.getByLabel(/Date of birth/).fill('1990-01-01')
  await page.getByLabel('Training experience').selectOption('intermediate')
  await page.getByRole('button', { name: /Continue/ }).click()

  await expect(page.getByText('STEP 2 OF 3')).toBeVisible()
  await page.getByRole('radio', { name: /Performance Focused Experience/ }).check()
  await page.getByRole('button', { name: /Continue/ }).click()

  await expect(page.getByText('STEP 3 OF 3')).toBeVisible()
  await page.getByRole('button', { name: 'Add Bench Press' }).first().click()
  await page.getByLabel('Target estimated 1RM').fill('100')
  await page.getByRole('button', { name: 'Complete profile' }).click()

  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByText(/Welcome/).first()).toBeVisible()
}

async function verifyAndLogout(page: Page, email: string, password: string) {
  await login(page, email, password)
  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByText(/Welcome/).first()).toBeVisible()
  await page.getByRole('button', { name: 'Sign out' }).first().click()
  await expect.poll(() => page.url()).toMatch(/\/$|\/login$/)
}

test('prepare both Playwright accounts for account-isolation validation', async ({ page }) => {
  const accountAEmail = requiredEnvironmentValue('TEST_ACCOUNT_A_EMAIL')
  const accountAPassword = requiredEnvironmentValue('TEST_ACCOUNT_A_PASSWORD')
  const accountBEmail = requiredEnvironmentValue('TEST_ACCOUNT_B_EMAIL')
  const accountBPassword = requiredEnvironmentValue('TEST_ACCOUNT_B_PASSWORD')

  await login(page, accountAEmail, accountAPassword)
  if (new URL(page.url()).pathname === '/onboarding') {
    await completeOnboarding(page, 'Playwright Account A')
  } else {
    await expect(page).toHaveURL(/\/dashboard$/)
  }
  await page.getByRole('button', { name: 'Sign out' }).first().click()
  await expect.poll(() => page.url()).toMatch(/\/$|\/login$/)

  await login(page, accountBEmail, accountBPassword)
  if (new URL(page.url()).pathname === '/onboarding') {
    await completeOnboarding(page, 'Playwright Account B')
  } else {
    await expect(page).toHaveURL(/\/dashboard$/)
  }
  await page.getByRole('button', { name: 'Sign out' }).first().click()
  await expect.poll(() => page.url()).toMatch(/\/$|\/login$/)

  await verifyAndLogout(page, accountAEmail, accountAPassword)
  await verifyAndLogout(page, accountBEmail, accountBPassword)
})

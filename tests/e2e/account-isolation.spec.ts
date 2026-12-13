import { expect, test, type Page } from '@playwright/test'

const BASE_URL = 'https://coach-app-b5f.pages.dev'

function requiredEnvironmentValue(name: string) {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}

async function login(page: Page, email: string, password: string) {
  await page.goto(`${BASE_URL}/login`)
  await page.getByLabel('Email').fill(email)
  await page.getByLabel('Password').fill(password)
  await page.getByRole('button', { name: 'Log in with password' }).click()

  await page.waitForLoadState('networkidle')
  await expect(page).not.toHaveURL(/\/login$/)

  const route = new URL(page.url()).pathname
  expect(['/dashboard', '/onboarding']).toContain(route)
  if (route === '/onboarding') {
    await completeOnboarding(page, email)
  }
  await expect(page.getByText('Welcome').first()).toBeVisible()
}

async function completeOnboarding(page: Page, email: string) {
  await expect(page).toHaveURL(/\/onboarding$/)
  const accountLabel = email === process.env.TEST_ACCOUNT_A_EMAIL?.trim()
    ? 'Playwright Account A'
    : 'Playwright Account B'

  await page.getByLabel('Full name').fill(accountLabel)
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

async function logout(page: Page) {
  await page.getByRole('button', { name: 'Sign out' }).first().click()
  await expect.poll(() => page.url()).toMatch(/\/$|\/login$/)
  await expect(page).not.toHaveURL(/\/dashboard/)
}

async function createWorkout(page: Page, exerciseName: string) {
  await page.goto(`${BASE_URL}/workouts`)
  await page.getByLabel('Exercise').fill(exerciseName)
  await page.getByRole('spinbutton', { name: 'Weight (kg)', exact: true }).fill('82.5')
  await page.getByRole('spinbutton', { name: 'Reps', exact: true }).fill('8')
  await page.getByRole('spinbutton', { name: 'Sets', exact: true }).fill('3')
  await page.getByRole('radio', { name: /Amber/ }).check()
  await page.getByLabel('Notes').fill(`Isolation record: ${exerciseName}`)
  await page.getByRole('button', { name: /Save workout session/ }).click()

  await expect(page.getByRole('status')).toContainText('Workout saved')
  await expect(page.getByText(exerciseName).first()).toBeVisible()
}

async function createHistoricalPerformance(page: Page, activityName: string) {
  await page.goto(`${BASE_URL}/historical-performance`)
  await page.getByLabel('Activity name').fill(activityName)
  await page.getByRole('spinbutton', { name: 'Result', exact: true }).fill('100')
  await page.getByRole('textbox', { name: 'Unit', exact: true }).fill('kg')
  await page.getByLabel('Measured subject').fill(activityName)
  await page.getByRole('button', { name: /Add past activity/ }).click()

  await expect(page.getByRole('status')).toContainText('Past activity saved')
  await expect(page.getByText(activityName).first()).toBeVisible()
}

async function assertProfileIsolation(page: Page, ownEmail: string) {
  await page.goto(`${BASE_URL}/profile`)
  await expect(page).toHaveURL(/\/profile$/)
  await expect(page.getByText(ownEmail, { exact: true }).first()).toBeVisible()
  await expect(page.getByText('Signed in', { exact: true }).first()).toBeVisible()
}

async function assertProtectedRoutes(page: Page) {
  for (const route of ['/dashboard', '/workouts', '/historical-performance', '/profile', '/settings/privacy']) {
    await page.goto(`${BASE_URL}${route}`)
    await expect(page).not.toHaveURL(/\/login$/)
  }
}

test('hosted two-account account-isolation replay', async ({ page }) => {
  const accountAEmail = requiredEnvironmentValue('TEST_ACCOUNT_A_EMAIL')
  const accountAPassword = requiredEnvironmentValue('TEST_ACCOUNT_A_PASSWORD')
  const accountBEmail = requiredEnvironmentValue('TEST_ACCOUNT_B_EMAIL')
  const accountBPassword = requiredEnvironmentValue('TEST_ACCOUNT_B_PASSWORD')

  const accountAWorkout = 'Account A Isolation Test'
  const accountAHistorical = 'Account A Historical Test'
  const accountBWorkout = 'Account B Isolation Test'
  const accountBHistorical = 'Account B Historical Test'

  await page.goto(BASE_URL)
  await page.goto(`${BASE_URL}/workouts`)
  await expect(page).toHaveURL(/\/login$/)

  await login(page, accountAEmail, accountAPassword)
  await assertProfileIsolation(page, accountAEmail)
  await createWorkout(page, accountAWorkout)
  await page.reload()
  await expect(page.getByText(accountAWorkout).first()).toBeVisible()
  await createHistoricalPerformance(page, accountAHistorical)
  await page.reload()
  await expect(page.getByText(accountAHistorical).first()).toBeVisible()
  await logout(page)

  await login(page, accountBEmail, accountBPassword)
  await assertProfileIsolation(page, accountBEmail)

  await page.goto(`${BASE_URL}/workouts`)
  await expect(page.getByText(accountAWorkout, { exact: true })).toHaveCount(0)
  await createWorkout(page, accountBWorkout)
  await page.reload()
  await expect(page.getByText(accountBWorkout).first()).toBeVisible()

  await page.goto(`${BASE_URL}/historical-performance`)
  await expect(page.getByText(accountAHistorical, { exact: true })).toHaveCount(0)
  await createHistoricalPerformance(page, accountBHistorical)
  await page.reload()
  await expect(page.getByText(accountBHistorical).first()).toBeVisible()

  await logout(page)

  await login(page, accountAEmail, accountAPassword)
  await page.goto(`${BASE_URL}/workouts`)
  await expect(page.getByText(accountAWorkout).first()).toBeVisible()
  await expect(page.getByText(accountBWorkout, { exact: true })).toHaveCount(0)

  await page.goto(`${BASE_URL}/historical-performance`)
  await expect(page.getByText(accountAHistorical).first()).toBeVisible()
  await expect(page.getByText(accountBHistorical, { exact: true })).toHaveCount(0)

  await assertProfileIsolation(page, accountAEmail)
  await assertProtectedRoutes(page)
  await logout(page)
})

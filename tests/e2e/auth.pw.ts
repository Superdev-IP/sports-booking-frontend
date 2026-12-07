import { expect, test } from '@playwright/test'

const apiUrl = '**/api/v1/auth/**'
const credentials = {
  name: 'Alex Popescu',
  email: 'alex.popescu@example.com',
  password: 'CampusSport!2026',
}

test('signs in with valid credentials and loads the member profile', async ({ page }) => {
  let loginPayload: unknown
  await page.route(`${apiUrl}login`, async route => {
    loginPayload = route.request().postDataJSON()
    await route.fulfill({ json: { accessToken: 'browser-test-token', expiresIn: 7200, tokenType: 'bearer' } })
  })
  await page.route(`${apiUrl}me`, async route => {
    expect(route.request().headers().authorization).toBe('Bearer browser-test-token')
    await route.fulfill({ json: { id: 12, name: credentials.name, email: credentials.email, role: 'STUDENT' } })
  })

  await page.goto('/login')
  await page.getByLabel('Email').fill(credentials.email)
  await page.getByLabel('Parolă').fill(credentials.password)
  await page.getByRole('button', { name: 'Autentificare' }).click()

  await expect(page).toHaveURL(/\/cont$/)
  await expect(page.getByRole('heading', { name: credentials.name })).toBeVisible()
  await expect(page.getByText(credentials.email)).toBeVisible()
  expect(loginPayload).toEqual({ email: credentials.email, password: credentials.password })
})

test('refuses incorrect credentials and displays the API error', async ({ page }) => {
  let loginRequests = 0
  await page.route(`${apiUrl}login`, async route => {
    loginRequests += 1
    await route.fulfill({ status: 401, json: { detail: 'Email sau parolă incorectă' } })
  })

  await page.goto('/login')
  await page.getByLabel('Email').fill(credentials.email)
  await page.getByLabel('Parolă').fill('WrongPassword!2026')
  await page.getByRole('button', { name: 'Autentificare' }).click()

  await expect(page.getByRole('alert')).toHaveText('Email sau parolă incorectă')
  await expect(page).toHaveURL(/\/login$/)
  expect(loginRequests).toBe(1)
})

test('creates an account with valid credentials and signs in', async ({ page }) => {
  let registrationPayload: unknown
  await page.route(`${apiUrl}register`, async route => {
    registrationPayload = route.request().postDataJSON()
    await route.fulfill({ status: 201, json: { id: 13, name: credentials.name, email: credentials.email, role: 'STUDENT' } })
  })
  let loginRequests = 0
  await page.route(`${apiUrl}login`, async route => {
    loginRequests += 1
    await route.fulfill({ json: { accessToken: 'new-member-token', expiresIn: 7200, tokenType: 'bearer' } })
  })
  await page.route(`${apiUrl}me`, async route => {
    await route.fulfill({ json: { id: 13, name: credentials.name, email: credentials.email, role: 'STUDENT' } })
  })

  await page.goto('/register')
  await page.getByLabel('Nume complet').fill(credentials.name)
  await page.getByLabel('Email').fill(credentials.email)
  await page.getByLabel('Parolă').fill(credentials.password)
  await page.getByRole('button', { name: 'Creează cont' }).click()

  await expect(page).toHaveURL(/\/cont$/)
  await expect(page.getByRole('heading', { name: credentials.name })).toBeVisible()
  expect(registrationPayload).toEqual(credentials)
  expect(loginRequests).toBe(1)
})

test('rejects an email that is already registered', async ({ page }) => {
  let loginRequests = 0
  await page.route(`${apiUrl}register`, async route => {
    await route.fulfill({ status: 409, json: { detail: 'Există deja un cont cu acest e-mail' } })
  })
  await page.route(`${apiUrl}login`, async route => {
    loginRequests += 1
    await route.fulfill({ json: { accessToken: 'unexpected-token', expiresIn: 7200, tokenType: 'bearer' } })
  })

  await page.goto('/register')
  await page.getByLabel('Nume complet').fill(credentials.name)
  await page.getByLabel('Email').fill(credentials.email)
  await page.getByLabel('Parolă').fill(credentials.password)
  await page.getByRole('button', { name: 'Creează cont' }).click()

  await expect(page.getByRole('alert')).toHaveText('Există deja un cont cu acest e-mail')
  await expect(page).toHaveURL(/\/register$/)
  expect(loginRequests).toBe(0)
})

test('rejects a weak password before sending a registration request', async ({ page }) => {
  let registrationRequests = 0
  await page.route(`${apiUrl}register`, async route => {
    registrationRequests += 1
    await route.fulfill({ status: 201, json: { id: 13, name: credentials.name, email: credentials.email, role: 'STUDENT' } })
  })

  await page.goto('/register')
  await page.getByLabel('Nume complet').fill(credentials.name)
  await page.getByLabel('Email').fill(credentials.email)
  await page.getByLabel('Parolă').fill('short')
  await page.getByRole('button', { name: 'Creează cont' }).click()

  await expect(page.getByRole('alert')).toHaveText('Numele trebuie să aibă 2 caractere, iar parola minimum 12.')
  await expect(page).toHaveURL(/\/register$/)
  expect(registrationRequests).toBe(0)
})

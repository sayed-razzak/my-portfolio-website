import { test, expect } from '@playwright/test'
import profile from '../src/data/profile.json' with { type: 'json' }

const api = 'https://portfolio-backend-3uzd.onrender.com/api'
test.beforeEach(async ({ page }) => {
  await page.route(api + '/**', (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === '/api/portfolio/') return route.fulfill({ json: profile })
    if (path === '/api/resume/')
      return route.fulfill({ json: { available: true } })
    return route.abort()
  })
})
for (const width of [320, 375, 390, 768, 1024, 1440, 1920]) {
  test('layout and navigation at ' + width, async ({ page }) => {
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    await page.setViewportSize({ width, height: width < 768 ? 844 : 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.locator('h1')).toHaveAccessibleName('Sayed Razzak')
    await expect(page.locator('.intro')).toHaveCount(0)
    expect(
      await page.locator('html').evaluate((el) => el.scrollWidth <= innerWidth),
    ).toBe(true)
    await expect(page.locator('.project h3')).toHaveText([
      'Crystal People Lite',
      'PostYourBrand',
      'Arati Gram Cricket Carnival',
    ])
    for (const p of await page.locator('.project').all()) {
      await p.scrollIntoViewIfNeeded()
      for (const img of await p.locator('img').all())
        expect(
          await img.evaluate(async (el) => {
            await el.decode()
            return el.naturalWidth
          }),
        ).toBeGreaterThan(0)
      await expect(p.locator('.text-link')).toHaveAttribute('target', '_blank')
    }
    await page.getByRole('link', { name: 'Back to top' }).click()
    if (width <= 760) {
      await page.getByRole('button', { name: 'Open navigation' }).click()
      await page.keyboard.press('Escape')
      await expect(
        page.getByRole('button', { name: 'Open navigation' }),
      ).toBeFocused()
      await page.getByRole('button', { name: 'Open navigation' }).click()
    }
    await page
      .getByRole('navigation', { name: 'Primary' })
      .getByRole('link', { name: 'Contact' })
      .click()
    await expect(page).toHaveURL(/#contact$/)
    await expect(page.getByLabel('Your name')).toBeInViewport()
    await page.getByRole('button', { name: 'Switch to light theme' }).click()
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    expect(errors).toEqual([])
  })
}
test('contact sends the existing payload once, preserves failed input and allows retry', async ({
  page,
}) => {
  const requests = []
  let fail = true
  await page.route(api + '/contact/', async (route) => {
    requests.push(route.request().postDataJSON())
    await new Promise((resolve) => setTimeout(resolve, 250))
    await route.fulfill({
      status: fail ? 400 : 201,
      json: fail
        ? { error: 'All fields are required' }
        : { message: 'Message sent successfully' },
    })
  })
  await page.goto('/#contact')
  await page.getByLabel('Your name').fill('Test visitor')
  await page.getByLabel('Email address').fill('visitor@example.test')
  await page.getByLabel('Message', { exact: true }).fill('Mock delivery only')
  await page.locator('form').evaluate((form) => {
    form.requestSubmit()
    form.requestSubmit()
  })
  await expect(page.getByRole('status')).toHaveText('All fields are required')
  expect(requests).toHaveLength(1)
  fail = false
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByRole('status')).toContainText('Message sent')
  expect(requests).toEqual(
    Array(2).fill({
      name: 'Test visitor',
      email: 'visitor@example.test',
      message: 'Mock delivery only',
    }),
  )
  await expect(page.getByLabel('Your name')).toHaveValue('')
})
test('intro skips once per session and WebGL failure retains the artwork', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type.startsWith('webgl')
        ? null
        : original.call(this, type, ...args)
    }
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Skip intro' }).click()
  await page.reload()
  await expect(page.locator('.intro')).toHaveCount(0)
  await expect(page.locator('img.knot')).toBeVisible()
  expect(
    await page.locator('img.knot').evaluate(async (img) => {
      await img.decode()
      return img.naturalWidth
    }),
  ).toBeGreaterThan(0)
  await page.getByRole('link', { name: 'Explore my work' }).click()
  await expect(page).toHaveURL(/#projects$/)
  await expect(page.locator('.project').first()).toBeInViewport()
})
test('resume honors backend availability and download contract', async ({
  page,
}) => {
  await page.route(api + '/resume/download/', (route) =>
    route.fulfill({
      contentType: 'application/pdf',
      headers: { 'content-disposition': 'attachment; filename="resume.pdf"' },
      body: '%PDF-1.7',
    }),
  )
  await page.goto('/#home')
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: 'Download resume' }).click()
  expect((await download).suggestedFilename()).toBe('resume.pdf')
  await page.route(api + '/resume/', (route) =>
    route.fulfill({ json: { available: false } }),
  )
  await page.reload()
  await expect(page.getByRole('link', { name: 'Download resume' })).toHaveCount(
    0,
  )
})

import { expect, test } from '@playwright/test'

const FIXED_NOW = new Date('2030-07-15T16:00:00.000Z')
const SCREENSHOT_OPTIONS = {
  animations: 'disabled',
  caret: 'hide',
  fullPage: true,
  maxDiffPixelRatio: 0.025,
  scale: 'css',
} as const

test.describe('public visual system baselines', () => {
  test.use({ extraHTTPHeaders: { 'x-grande-e2e-content': 'live' } })

  test.beforeEach(async ({ page }) => {
    await page.clock.install({ time: FIXED_NOW })
  })

  test('preserves the complete public-page composition', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByTestId('google-rating')).toHaveAttribute('data-google-status', 'live')
    await expect(page.locator('[aria-current="date"]')).toContainText('Monday')
    await expect(page.locator('[aria-current="date"]')).toContainText('Today')
    await expect(page.getByTestId('current-day-hours-status')).toHaveCount(0)

    await expect(page).toHaveScreenshot('public-page.png', SCREENSHOT_OPTIONS)
  })

  test('preserves the stale-content system state without obscuring essentials', async ({
    page,
  }) => {
    await page.setExtraHTTPHeaders({ 'x-grande-e2e-content': 'outage' })
    await page.goto('/')
    await expect(page.getByTestId('content-freshness')).toBeVisible()
    await expect(page.getByTestId('google-rating')).toHaveAttribute('data-google-status', 'live')

    await expect(page).toHaveScreenshot('stale-content-state.png', SCREENSHOT_OPTIONS)
  })

  test('preserves the living design-system specimen', async ({ page }) => {
    await page.goto('/system')
    await expect(page.getByTestId('design-system')).toBeVisible()
    await expect(page.getByTestId('current-day-hours-status')).toHaveText('Open now')

    await expect(page).toHaveScreenshot('design-system.png', SCREENSHOT_OPTIONS)
  })
})

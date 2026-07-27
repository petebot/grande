import { expect, test } from '@playwright/test'

const FIXED_NOW = new Date('2030-07-15T16:00:00.000Z')

test.describe('WebKit hydration resilience', () => {
  test.use({ extraHTTPHeaders: { 'x-grande-e2e-content': 'outage' } })

  test('keeps the restored snapshot and animated hero painted after hydration', async ({
    page,
  }) => {
    const hydrationWarnings: string[] = []

    page.on('console', (message) => {
      if (message.text().includes('hydration_mismatch')) hydrationWarnings.push(message.text())
    })
    await page.clock.install({ time: FIXED_NOW })

    for (let attempt = 0; attempt < 2; attempt++) {
      const response = attempt === 0 ? await page.goto('/') : await page.reload()

      expect(response?.status()).toBe(200)
      await expect(page.locator('main')).toBeVisible()
      await expect(page.getByTestId('brand-mark')).toBeVisible()
      await expect(page.getByTestId('content-freshness')).toContainText(
        'Saved Jul 15, 2030 at 12:00 PM Eastern.',
      )
      await expect(
        page.getByRole('heading', { name: 'Entirely Fictional Development Menu' }),
      ).toBeVisible()
    }

    expect(hydrationWarnings).toEqual([])
  })
})

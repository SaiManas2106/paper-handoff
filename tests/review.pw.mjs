import { test, expect } from '@playwright/test'
import { preview } from 'vite'

let server
test.beforeAll(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
})
test.afterAll(async () => {
  await server?.close()
})

test.beforeEach(async ({ page }) => {
  await page.goto(server.resolvedUrls.local[0])
  await page.evaluate(() => document.fonts.ready)
})

function side(page, name) {
  const group = page.getByRole('group', { name })
  return {
    channel: group.getByLabel('Channel'),
    destination: group.getByLabel('Destination'),
  }
}

test('Room change walkthrough and keyboard print action', async ({ page }, testInfo) => {
  const sender = side(page, /Sender/)
  const receiver = side(page, /Receiver/)
  const print = page.getByRole('button', { name: 'Print role cards' })
  const status = page.getByRole('status')
  await expect(status).toContainText('Channel mismatch')
  await expect(status).toContainText('Teams is unavailable')
  await expect(print).toBeDisabled()
  await page.screenshot({ path: testInfo.outputPath('desktop.png'), fullPage: true })

  const keys = page.keyboard
  for (const control of [
    page.getByRole('button', { name: 'Reset demo' }),
    page.getByRole('button', { name: /Room change/ }),
    page.getByRole('button', { name: /Equipment request/ }),
    page.getByRole('button', { name: /Schedule confirmation/ }),
    sender.channel, sender.destination, receiver.channel,
  ]) {
    await keys.press('Tab')
    await expect(control).toBeFocused()
  }
  await keys.press('ArrowUp')
  await expect(receiver.channel).toHaveValue('Paper')
  await expect(sender.destination).toHaveValue('Front Desk')
  await expect(status).toContainText('Incomplete')
  await expect(print).toBeDisabled()
  await keys.press('Tab')
  await expect(receiver.destination).toBeFocused()
  await keys.press('End')
  await expect(status).toContainText('Destination mismatch')
  await expect(status).toContainText('sender chose Front Desk')
  await expect(status).toContainText('receiver chose Events Desk')
  await expect(print).toBeDisabled()
  await keys.press('ArrowUp')
  await expect(status).toContainText('Entries match in this scenario')
  await expect(print).toBeEnabled()
  await keys.press('Tab')
  await expect(print).toBeFocused()
  await page.evaluate(() => {
    window.print = () => { window.printCalled = true }
  })
  await keys.press('Enter')
  expect(await page.evaluate(() => window.printCalled)).toBe(true)
  await page.screenshot({ path: testInfo.outputPath('matched.png'), fullPage: true, animations: 'disabled' })

  await page.emulateMedia({ media: 'print' })
  await expect(page.getByRole('button')).toHaveCount(0)
  await expect(page.getByRole('combobox')).toHaveCount(0)
  const cards = page.getByRole('article')
  await expect(cards).toHaveCount(2)
  await expect(cards.first()).toContainText('Sender card')
  await expect(cards.last()).toContainText('Receiver card')
  for (const card of await cards.all()) {
    await expect(card).toContainText('Fictional drill demo')
    await expect(card).toContainText('PH-01 · Rev 4')
    await expect(card.getByRole('heading')).toHaveText('Room change')
    await expect(card.locator('.action')).toHaveText('Share the event name, start time and new room number.')
    await expect(card.locator('dd')).toHaveText(['Front Desk', 'Events Team', 'Paper', 'Front Desk'])
  }
  const sheet = await page.locator('body').innerText()
  expect(sheet).not.toMatch(/Reset demo|Equipment request|Schedule confirmation|Print role cards/)
  for (const format of ['A4', 'Letter']) {
    await page.pdf({ path: testInfo.outputPath(`room-${format}.pdf`), format })
  }
})

test('row isolation, blocked printing, shared outage and reset', async ({ page }) => {
  const print = page.getByRole('button', { name: 'Print role cards' })
  const status = page.getByRole('status')
  async function checkBlocked() {
    await expect(print).toBeDisabled()
    await page.emulateMedia({ media: 'print' })
    await expect(page.getByRole('article')).toHaveCount(0)
    expect(await page.locator('body').innerText()).toBe('')
    await page.emulateMedia({ media: 'screen' })
  }
  await checkBlocked()
  await page.getByRole('button', { name: /Equipment request/ }).click()
  await expect(status).toContainText('Entries match in this scenario')
  await expect(print).toBeEnabled()
  const sender = side(page, /Sender/)
  await sender.destination.selectOption('')
  await expect(status).toContainText('Incomplete')
  await checkBlocked()
  await page.getByRole('button', { name: /Schedule confirmation/ }).click()
  await expect(status).toContainText('Both entries use Teams')
  await expect(status).toContainText('Teams is unavailable')
  await checkBlocked()
  await sender.channel.selectOption('Paper')
  await sender.destination.selectOption('Events Desk')
  await expect(status).toContainText('Channel mismatch')
  await page.getByRole('button', { name: /Equipment request/ }).click()
  await expect(sender.destination).toHaveValue('')
  await page.getByRole('button', { name: /Reset demo/ }).click()
  await expect(page.getByRole('heading', { name: 'Room change' })).toBeVisible()
  await expect(page.getByRole('button', { name: /Equipment request Match/ })).toBeVisible()
  await expect(page.getByRole('button', { name: /Schedule confirmation Unavailable/ })).toBeVisible()
})

test('small screens keep all four controls usable', async ({ page }, testInfo) => {
  for (const width of [320, 390, 540, 768, 1024]) {
    await page.setViewportSize({ width, height: 844 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await expect(page.getByRole('combobox')).toHaveCount(4)
    for (const select of await page.getByRole('combobox').all()) {
      await expect(select).toBeVisible()
      expect((await select.boundingBox()).height).toBeGreaterThanOrEqual(44)
    }
    await page.screenshot({ path: testInfo.outputPath(`width-${width}.png`), fullPage: true })
  }
  await page.setViewportSize({ width: 390, height: 844 })
  const receiver = side(page, /Receiver/)
  await receiver.channel.selectOption('Paper')
  await receiver.destination.selectOption('Events Desk')
  await expect(page.getByRole('status')).toContainText('Destination mismatch')
  await receiver.destination.selectOption('Front Desk')
  await expect(page.getByRole('button', { name: 'Print role cards' })).toBeEnabled()
})

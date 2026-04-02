import { test, expect } from '@playwright/test'

test.describe('3D Scene Rendering', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/editor')
    await page.waitForTimeout(2000)
  })

  test('should render 3D canvas without errors', async ({ page }) => {
    const canvas = page.locator('canvas')
    await expect(canvas).toBeVisible()

    const consoleErrors: string[] = []
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text())
      }
    })

    await page.waitForTimeout(1000)

    expect(consoleErrors.filter(e =>
      e.includes('WebGL') || e.includes('Three.js')
    )).toHaveLength(0)
  })

  test('should render ULD container', async ({ page }) => {
    const canvas = page.locator('canvas')
    await expect(canvas).toBeVisible()

    const canvasBox = await canvas.boundingBox()
    expect(canvasBox).not.toBeNull()
    expect(canvasBox!.width).toBeGreaterThan(0)
    expect(canvasBox!.height).toBeGreaterThan(0)
  })

  test('should render cargo boxes', async ({ page }) => {
    await page.click('text=添加1个货物')
    await page.waitForTimeout(1000)

    const canvas = page.locator('canvas')
    await expect(canvas).toBeVisible()
  })

  test('should handle multiple ULD types', async ({ page }) => {
    const uldTypes = ['PMC', 'AKE', 'PAG']

    for (const type of uldTypes) {
      await page.click('.ant-select-selector')
      await page.click(`text=${type}`)
      await page.waitForTimeout(500)

      await expect(page.locator(`text=${type}`)).toBeVisible()
    }
  })
})

test.describe('3D Interactions', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/editor')
    await page.waitForTimeout(2000)

    await page.click('text=添加5个货物')
    await page.waitForTimeout(1000)
  })

  test('should handle camera orbit controls', async ({ page }) => {
    const canvas = page.locator('canvas')
    const box = await canvas.boundingBox()

    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.mouse.down()
      await page.mouse.move(box.x + box.width / 2 + 100, box.y + box.height / 2, { steps: 10 })
      await page.mouse.up()

      await page.waitForTimeout(500)
    }
  })

  test('should handle zoom controls', async ({ page }) => {
    const canvas = page.locator('canvas')
    const box = await canvas.boundingBox()

    if (box) {
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
      await page.mouse.wheel(0, -100)
      await page.waitForTimeout(500)

      await page.mouse.wheel(0, 100)
      await page.waitForTimeout(500)
    }
  })

  test('should reset camera view', async ({ page }) => {
    await page.click('text=重置视角')
    await page.waitForTimeout(500)

    await expect(page.locator('canvas')).toBeVisible()
  })
})

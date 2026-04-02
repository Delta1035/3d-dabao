import { test, expect } from '@playwright/test'

test.describe('3D Editor', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/editor')
    await page.waitForLoadState('networkidle')
  })

  test('should display 3D editor page', async ({ page }) => {
    await expect(page).toHaveTitle(/AirCargo/)
    await expect(page.locator('text=3D编辑器')).toBeVisible()
  })

  test('should display ULD selector', async ({ page }) => {
    await expect(page.locator('text=选择ULD类型')).toBeVisible()
    await expect(page.locator('.ant-select')).toBeVisible()
  })

  test('should display canvas', async ({ page }) => {
    const canvas = page.locator('canvas')
    await expect(canvas).toBeVisible()
    await expect(canvas).toHaveCount(1)
  })

  test('should display statistics panel', async ({ page }) => {
    await expect(page.locator('text=ULD信息')).toBeVisible()
    await expect(page.locator('text=装载统计')).toBeVisible()
    await expect(page.locator('text=货物数量')).toBeVisible()
    await expect(page.locator('text=总重量')).toBeVisible()
    await expect(page.locator('text=体积利用率')).toBeVisible()
  })

  test('should add test cargo', async ({ page }) => {
    const initialCount = await page.locator('text=0 件').first().textContent()

    await page.click('text=添加1个货物')
    await page.waitForTimeout(500)

    const newCount = await page.locator('.ant-statistic-content-value').first().textContent()
    expect(newCount).toBe('1')
  })

  test('should change ULD type', async ({ page }) => {
    await page.click('.ant-select-selector')
    await page.click('text=AKE 集装箱')
    await page.waitForTimeout(500)

    await expect(page.locator('text=AKE')).toBeVisible()
  })

  test('should toggle grid display', async ({ page }) => {
    await page.click('button:has-text("网格")')
    await page.waitForTimeout(300)
  })

  test('should toggle axes display', async ({ page }) => {
    await page.click('button:has-text("坐标轴")')
    await page.waitForTimeout(300)
  })

  test('should batch add cargo', async ({ page }) => {
    await page.click('text=+10')
    await page.waitForTimeout(1000)

    const count = await page.locator('.ant-statistic-content-value').first().textContent()
    expect(parseInt(count || '0')).toBeGreaterThanOrEqual(10)
  })

  test('should display cargo legend', async ({ page }) => {
    await expect(page.locator('text=货物类型图例')).toBeVisible()
    await expect(page.locator('text=普通货物')).toBeVisible()
    await expect(page.locator('text=危险品')).toBeVisible()
  })
})

test.describe('Navigation', () => {
  test('should navigate to home', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('text=航空3D打板系统')).toBeVisible()
  })

  test('should navigate to cargo management', async ({ page }) => {
    await page.goto('/cargo')
    await expect(page.locator('text=货物管理')).toBeVisible()
  })
})

test.describe('Cargo Management', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/cargo')
    await page.waitForLoadState('networkidle')
  })

  test('should display cargo list', async ({ page }) => {
    await expect(page.locator('text=货物管理')).toBeVisible()
    await expect(page.locator('.ant-table')).toBeVisible()
  })

  test('should search cargo', async ({ page }) => {
    await page.fill('[placeholder="搜索货物"]', '测试')
    await page.waitForTimeout(500)
  })
})

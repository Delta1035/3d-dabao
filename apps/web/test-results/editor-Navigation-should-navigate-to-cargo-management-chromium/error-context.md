# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: editor.spec.ts >> Navigation >> should navigate to cargo management
- Location: e2e/editor.spec.ts:82:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('text=货物管理')
Expected: visible
Error: strict mode violation: locator('text=货物管理') resolved to 2 elements:
    1) <a href="/cargo">货物管理</a> aka getByRole('link', { name: '货物管理' })
    2) <div class="ant-card-head-title">货物管理</div> aka getByRole('main').getByText('货物管理')

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('text=货物管理')

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [ref=e5]: AirCargo 3D
    - menu [ref=e6]:
      - menuitem "home 首页" [ref=e7] [cursor=pointer]:
        - img "home" [ref=e8]:
          - img [ref=e9]
        - link "首页" [ref=e12]:
          - /url: /
      - menuitem "appstore 3D编辑器" [ref=e13] [cursor=pointer]:
        - img "appstore" [ref=e14]:
          - img [ref=e15]
        - link "3D编辑器" [ref=e18]:
          - /url: /editor
      - menuitem "container 货物管理" [ref=e19] [cursor=pointer]:
        - img "container" [ref=e20]:
          - img [ref=e21]
        - link "货物管理" [ref=e24]:
          - /url: /cargo
      - menuitem [disabled]:
        - img:
          - img
    - button "登 录" [ref=e25] [cursor=pointer]:
      - generic [ref=e26]: 登 录
  - main [ref=e27]:
    - generic [ref=e29]:
      - generic [ref=e31]:
        - generic [ref=e32]: 货物管理
        - generic [ref=e34]:
          - generic [ref=e37]:
            - searchbox "搜索货物" [ref=e38]
            - button "search" [ref=e40] [cursor=pointer]:
              - img "search" [ref=e42]:
                - img [ref=e43]
          - button "upload Excel导入" [ref=e49] [cursor=pointer]:
            - img "upload" [ref=e51]:
              - img [ref=e52]
            - generic [ref=e54]: Excel导入
          - button "plus 新增货物" [ref=e56] [cursor=pointer]:
            - img "plus" [ref=e58]:
              - img [ref=e59]
            - generic [ref=e62]: 新增货物
      - generic [ref=e66]:
        - table [ref=e70]:
          - rowgroup [ref=e71]:
            - row "货物编号 尺寸 (L×W×H) 重量 类型 创建时间 操作" [ref=e72]:
              - columnheader "货物编号" [ref=e73]
              - columnheader "尺寸 (L×W×H)" [ref=e74]
              - columnheader "重量" [ref=e75]
              - columnheader "类型" [ref=e76]
              - columnheader "创建时间" [ref=e77]
              - columnheader "操作" [ref=e78]
          - rowgroup [ref=e79]:
            - row "货物A001 100×80×60 cm 25 kg general 2024-01-01 编辑 删除" [ref=e80]:
              - cell "货物A001" [ref=e81]
              - cell "100×80×60 cm" [ref=e82]
              - cell "25 kg" [ref=e83]
              - cell "general" [ref=e84]
              - cell "2024-01-01" [ref=e85]
              - cell "编辑 删除" [ref=e86]:
                - generic [ref=e87]:
                  - button "编辑" [ref=e89] [cursor=pointer]:
                    - generic [ref=e90]: 编辑
                  - button "删除" [ref=e92] [cursor=pointer]:
                    - generic [ref=e93]: 删除
            - row "货物A002 120×100×80 cm 45 kg general 2024-01-02 编辑 删除" [ref=e94]:
              - cell "货物A002" [ref=e95]
              - cell "120×100×80 cm" [ref=e96]
              - cell "45 kg" [ref=e97]
              - cell "general" [ref=e98]
              - cell "2024-01-02" [ref=e99]
              - cell "编辑 删除" [ref=e100]:
                - generic [ref=e101]:
                  - button "编辑" [ref=e103] [cursor=pointer]:
                    - generic [ref=e104]: 编辑
                  - button "删除" [ref=e106] [cursor=pointer]:
                    - generic [ref=e107]: 删除
        - list [ref=e108]:
          - listitem "上一页" [ref=e109]:
            - button "left" [disabled] [ref=e110]:
              - img "left" [ref=e111]:
                - img [ref=e112]
          - listitem "1" [ref=e114] [cursor=pointer]:
            - generic [ref=e115]: "1"
          - listitem "下一页" [ref=e116]:
            - button "right" [disabled] [ref=e117]:
              - img "right" [ref=e118]:
                - img [ref=e119]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test'
  2   | 
  3   | test.describe('3D Editor', () => {
  4   |   test.beforeEach(async ({ page }) => {
  5   |     await page.goto('/editor')
  6   |     await page.waitForLoadState('networkidle')
  7   |   })
  8   | 
  9   |   test('should display 3D editor page', async ({ page }) => {
  10  |     await expect(page).toHaveTitle(/AirCargo/)
  11  |     await expect(page.locator('text=3D编辑器')).toBeVisible()
  12  |   })
  13  | 
  14  |   test('should display ULD selector', async ({ page }) => {
  15  |     await expect(page.locator('text=选择ULD类型')).toBeVisible()
  16  |     await expect(page.locator('.ant-select')).toBeVisible()
  17  |   })
  18  | 
  19  |   test('should display canvas', async ({ page }) => {
  20  |     const canvas = page.locator('canvas')
  21  |     await expect(canvas).toBeVisible()
  22  |     await expect(canvas).toHaveCount(1)
  23  |   })
  24  | 
  25  |   test('should display statistics panel', async ({ page }) => {
  26  |     await expect(page.locator('text=ULD信息')).toBeVisible()
  27  |     await expect(page.locator('text=装载统计')).toBeVisible()
  28  |     await expect(page.locator('text=货物数量')).toBeVisible()
  29  |     await expect(page.locator('text=总重量')).toBeVisible()
  30  |     await expect(page.locator('text=体积利用率')).toBeVisible()
  31  |   })
  32  | 
  33  |   test('should add test cargo', async ({ page }) => {
  34  |     const initialCount = await page.locator('text=0 件').first().textContent()
  35  | 
  36  |     await page.click('text=添加1个货物')
  37  |     await page.waitForTimeout(500)
  38  | 
  39  |     const newCount = await page.locator('.ant-statistic-content-value').first().textContent()
  40  |     expect(newCount).toBe('1')
  41  |   })
  42  | 
  43  |   test('should change ULD type', async ({ page }) => {
  44  |     await page.click('.ant-select-selector')
  45  |     await page.click('text=AKE 集装箱')
  46  |     await page.waitForTimeout(500)
  47  | 
  48  |     await expect(page.locator('text=AKE')).toBeVisible()
  49  |   })
  50  | 
  51  |   test('should toggle grid display', async ({ page }) => {
  52  |     await page.click('button:has-text("网格")')
  53  |     await page.waitForTimeout(300)
  54  |   })
  55  | 
  56  |   test('should toggle axes display', async ({ page }) => {
  57  |     await page.click('button:has-text("坐标轴")')
  58  |     await page.waitForTimeout(300)
  59  |   })
  60  | 
  61  |   test('should batch add cargo', async ({ page }) => {
  62  |     await page.click('text=+10')
  63  |     await page.waitForTimeout(1000)
  64  | 
  65  |     const count = await page.locator('.ant-statistic-content-value').first().textContent()
  66  |     expect(parseInt(count || '0')).toBeGreaterThanOrEqual(10)
  67  |   })
  68  | 
  69  |   test('should display cargo legend', async ({ page }) => {
  70  |     await expect(page.locator('text=货物类型图例')).toBeVisible()
  71  |     await expect(page.locator('text=普通货物')).toBeVisible()
  72  |     await expect(page.locator('text=危险品')).toBeVisible()
  73  |   })
  74  | })
  75  | 
  76  | test.describe('Navigation', () => {
  77  |   test('should navigate to home', async ({ page }) => {
  78  |     await page.goto('/')
  79  |     await expect(page.locator('text=航空3D打板系统')).toBeVisible()
  80  |   })
  81  | 
  82  |   test('should navigate to cargo management', async ({ page }) => {
  83  |     await page.goto('/cargo')
> 84  |     await expect(page.locator('text=货物管理')).toBeVisible()
      |                                             ^ Error: expect(locator).toBeVisible() failed
  85  |   })
  86  | })
  87  | 
  88  | test.describe('Cargo Management', () => {
  89  |   test.beforeEach(async ({ page }) => {
  90  |     await page.goto('/cargo')
  91  |     await page.waitForLoadState('networkidle')
  92  |   })
  93  | 
  94  |   test('should display cargo list', async ({ page }) => {
  95  |     await expect(page.locator('text=货物管理')).toBeVisible()
  96  |     await expect(page.locator('.ant-table')).toBeVisible()
  97  |   })
  98  | 
  99  |   test('should search cargo', async ({ page }) => {
  100 |     await page.fill('[placeholder="搜索货物"]', '测试')
  101 |     await page.waitForTimeout(500)
  102 |   })
  103 | })
  104 | 
```
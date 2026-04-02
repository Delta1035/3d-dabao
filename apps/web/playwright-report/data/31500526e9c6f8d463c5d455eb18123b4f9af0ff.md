# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: editor.spec.ts >> 3D Editor >> should change ULD type
- Location: e2e/editor.spec.ts:43:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('text=AKE')
Expected: visible
Error: strict mode violation: locator('text=AKE') resolved to 6 elements:
    1) <span aria-live="polite">AKE 集装箱 (LD3) - 156×153×162cm</span> aka getByText('AKE 集装箱 (LD3) - 156×153×162cm').first()
    2) <span class="ant-select-selection-item" title="AKE 集装箱 (LD3) - 156×153×162cm">AKE 集装箱 (LD3) - 156×153×162cm</span> aka locator('#root').getByTitle('AKE 集装箱 (LD3) - 156×153×162cm')
    3) <span class="ant-tag ant-tag-blue css-dev-only-do-not-override-mncuj7">AKE</span> aka locator('#root').getByText('AKE', { exact: true })
    4) <div>AKE 集装箱 (LD3)</div> aka getByText('AKE 集装箱 (LD3)', { exact: true })
    5) <div role="option" aria-selected="true" id="rc_select_2_list_2" aria-label="AKE 集装箱 (LD3) - 156×153×162cm">AKE</div> aka getByLabel('AKE 集装箱 (LD3) - 156×153×162cm')
    6) <div class="ant-select-item-option-content">AKE 集装箱 (LD3) - 156×153×162cm</div> aka getByText('AKE 集装箱 (LD3) - 156×153×162cm').nth(2)

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('text=AKE')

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
        - generic [ref=e34]: 工具箱
        - generic [ref=e36]:
          - generic [ref=e38]:
            - text: "选择ULD类型:"
            - generic [ref=e39] [cursor=pointer]:
              - generic: AKE 集装箱 (LD3) - 156×153×162cm
              - generic [ref=e41]:
                - combobox [active] [ref=e43]
                - generic "AKE 集装箱 (LD3) - 156×153×162cm" [ref=e44]
              - generic:
                - img:
                  - img
            - generic [ref=e45]:
              - generic [ref=e46]: "最大载重: 1518 kg"
              - generic [ref=e47]: "容积: 3.87 m³"
          - generic [ref=e49]:
            - text: "操作模式:"
            - generic [ref=e50] [cursor=pointer]:
              - generic [ref=e52]:
                - combobox [ref=e54]
                - generic "查看模式" [ref=e55]
              - generic:
                - img:
                  - img
          - generic [ref=e57]:
            - text: "显示控制:"
            - generic [ref=e58]:
              - button "eye 网格" [ref=e60] [cursor=pointer]:
                - img "eye" [ref=e62]:
                  - img [ref=e63]
                - generic [ref=e65]: 网格
              - button "eye 坐标轴" [ref=e67] [cursor=pointer]:
                - img "eye" [ref=e69]:
                  - img [ref=e70]
                - generic [ref=e72]: 坐标轴
              - button "rotate-left 重置视角" [ref=e74] [cursor=pointer]:
                - img "rotate-left" [ref=e76]:
                  - img [ref=e77]
                - generic [ref=e80]: 重置视角
          - separator [ref=e82]
          - generic [ref=e84]:
            - text: "添加货物 (测试):"
            - generic [ref=e85]:
              - button "添加1个货物" [ref=e86] [cursor=pointer]:
                - generic [ref=e87]: 添加1个货物
              - generic [ref=e88]:
                - button "+5" [ref=e90] [cursor=pointer]:
                  - generic [ref=e91]: "+5"
                - button "+10" [ref=e93] [cursor=pointer]:
                  - generic [ref=e94]: "+10"
                - button "+20" [ref=e96] [cursor=pointer]:
                  - generic [ref=e97]: "+20"
          - generic [ref=e99]:
            - text: "编辑操作:"
            - generic [ref=e100]:
              - button "undo 撤销" [disabled] [ref=e102]:
                - generic:
                  - img "undo":
                    - img
                - generic: 撤销
              - button "redo 重做" [disabled] [ref=e104]:
                - generic:
                  - img "redo":
                    - img
                - generic: 重做
          - separator [ref=e106]
          - button "play-circle 自动打板" [ref=e108] [cursor=pointer]:
            - img "play-circle" [ref=e110]:
              - img [ref=e111]
            - generic [ref=e114]: 自动打板
          - button "save 保存方案" [ref=e116] [cursor=pointer]:
            - img "save" [ref=e118]:
              - img [ref=e119]
            - generic [ref=e121]: 保存方案
          - button "export 导出报告" [ref=e123] [cursor=pointer]:
            - img "export" [ref=e125]:
              - img [ref=e126]
            - generic [ref=e128]: 导出报告
      - generic [ref=e137]:
        - generic [ref=e140]: 属性面板
        - generic [ref=e142]:
          - generic [ref=e144]:
            - text: "ULD信息:"
            - generic [ref=e145]:
              - generic [ref=e146]: AKE
              - generic [ref=e147]: AKE 集装箱 (LD3)
          - generic [ref=e149]:
            - text: "装载统计:"
            - generic [ref=e150]:
              - generic [ref=e151]:
                - generic [ref=e153]:
                  - generic [ref=e154]: 货物数量
                  - generic [ref=e155]:
                    - generic [ref=e156]: "0"
                    - generic [ref=e157]: 件
                - generic [ref=e159]:
                  - generic [ref=e160]: 总重量
                  - generic [ref=e161]:
                    - generic [ref=e162]: "70"
                    - generic [ref=e163]: / 1588 kg
              - generic [ref=e164]:
                - generic [ref=e165]: "体积利用率:"
                - slider [disabled] [ref=e168]
                - generic [ref=e169]: 0%
          - generic [ref=e171]:
            - text: "货物类型图例:"
            - generic [ref=e172]:
              - generic [ref=e175]: 普通货物
              - generic [ref=e178]: 危险品
              - generic [ref=e181]: 鲜活易腐
              - generic [ref=e184]: 贵重物品
              - generic [ref=e187]: 活体动物
              - generic [ref=e190]: 医药制品
              - generic [ref=e193]: 易碎品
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
> 48  |     await expect(page.locator('text=AKE')).toBeVisible()
      |                                            ^ Error: expect(locator).toBeVisible() failed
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
  84  |     await expect(page.locator('text=货物管理')).toBeVisible()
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
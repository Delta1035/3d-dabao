# 3D编辑器交互优化方案

## 当前问题分析

1. **OrbitControls 与拖拽冲突** - 拖拽货物时相机跟着旋转
2. **缺少标准变换控件** - 没有平移/旋转/缩放手柄（TransformControls）
3. **操作模式不明确** - 用户不清楚当前是"视角模式"还是"编辑模式"
4. **事件优先级混乱** - 指针事件同时触发相机和物体操作

## 参考方案（Blender/Unity风格）

### 方案A：工具栏切换模式（推荐）
```
[手型] [移动] [旋转] [缩放]  <- 工具栏
  ↓     ↓     ↓     ↓
视角   平移   旋转   缩放
```

**交互逻辑：**
- **手型工具 (Q)**：OrbitControls 启用，左键旋转视角，中键平移
- **移动工具 (W)**：TransformControls 平移模式，拖动轴/平面移动货物
- **旋转工具 (E)**：TransformControls 旋转模式，拖动圆环旋转货物
- **缩放工具 (R)**：TransformControls 缩放模式，拖动轴缩放货物

### 方案B：鼠标按键分离
```
左键 -> 选择/编辑物体
右键 -> 旋转视角
中键 -> 平移视角
滚轮 -> 缩放视角
```

## 技术实现

### 1. 使用 TransformControls
```typescript
import { TransformControls } from '@react-three/drei'

<TransformControls
  mode="translate" // translate | rotate | scale
  object={selectedObject}
  onChange={handleTransform}
/>
```

### 2. 事件优先级处理
```typescript
// OrbitControls 和 TransformControls 共存时的配置
<OrbitControls
  makeDefault
  enabled={!isEditing} // 编辑时禁用相机控制
/>

<TransformControls
  onMouseDown={() => setIsEditing(true)}
  onMouseUp={() => setIsEditing(false)}
/>
```

### 3. 键盘快捷键
| 按键 | 功能 |
|------|------|
| Q | 手型工具（视角模式）|
| W | 移动工具 |
| E | 旋转工具 |
| R | 缩放工具 |
| Delete | 删除选中物体 |
| Ctrl+Z | 撤销 |
| Ctrl+Y | 重做 |

## 具体优化步骤

### Step 1: 添加 TransformControls 支持
```bash
npm install three@latest @react-three/drei@latest
```

### Step 2: 创建 Toolbar 组件
- 显示当前激活的工具
- 支持点击切换
- 显示快捷键提示

### Step 3: 重构 CargoBox
- 支持 TransformControls 绑定
- 移除自定义拖拽逻辑
- 添加选中高亮效果

### Step 4: 统一事件管理
- 键盘事件监听
- 工具状态管理
- 相机控制和变换控制的切换

## 预期效果

### 选中货物前
- 左键拖拽：旋转视角
- 右键拖拽：平移视角
- 滚轮：缩放视角

### 选中货物后（移动工具）
- 显示红绿蓝三轴手柄
- 点击轴：沿轴移动
- 点击轴平面：在平面内移动
- 空白处拖拽：旋转视角（不移动货物）

### 选中货物后（旋转工具）
- 显示三个圆环
- 点击圆环：绕该轴旋转
- 圆环颜色：红(X)、绿(Y)、蓝(Z)

## 对比

| 功能 | 当前实现 | 优化后 |
|------|----------|--------|
| 移动货物 | 自定义拖拽，容易冲突 | TransformControls，标准交互 |
| 旋转视角 | 总是触发 | 工具切换，互不干扰 |
| 选中反馈 | 简单边框 | 包围盒 + 变换手柄 |
| 操作模式 | 不明确 | 工具栏清晰显示 |
| 快捷键 | 无 | Q/W/E/R 标准快捷键 |

## 参考软件

- **Blender**：G(移动)、R(旋转)、S(缩放) + 鼠标操作
- **Unity**：Q(手型)、W(移动)、E(旋转)、R(缩放) 工具栏
- **SketchUp**：推拉、移动、旋转工具分离
- **Fusion 360**：视图立方体 + 变换手柄

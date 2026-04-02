import { useEffect, useCallback } from 'react'
import { Button, Space, Tooltip } from 'antd'
import {
  DragOutlined,
  SwapOutlined,
  ExpandOutlined,
  ScanOutlined,
} from '@ant-design/icons'
import { useSceneStore } from '../../stores/scene'

type ToolMode = 'hand' | 'translate' | 'rotate' | 'scale'

const TOOLS: Array<{
  mode: ToolMode
  icon: React.ReactNode
  label: string
  shortcut: string
}> = [
  { mode: 'hand', icon: <DragOutlined />, label: '手型', shortcut: 'Q' },
  { mode: 'translate', icon: <ScanOutlined />, label: '移动', shortcut: 'W' },
  { mode: 'rotate', icon: <SwapOutlined />, label: '旋转', shortcut: 'E' },
  { mode: 'scale', icon: <ExpandOutlined />, label: '缩放', shortcut: 'R' },
]

export function TransformToolbar() {
  const { toolMode, setToolMode, selectedCargoId } = useSceneStore()

  // 键盘快捷键
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // 忽略输入框中的快捷键
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return
      }

      const keyMap: Record<string, ToolMode> = {
        q: 'hand',
        w: 'translate',
        e: 'rotate',
        r: 'scale',
      }

      const mode = keyMap[e.key.toLowerCase()]
      if (mode) {
        e.preventDefault()
        setToolMode(mode)
      }

      // Delete 键删除选中货物
      if (e.key === 'Delete' && selectedCargoId) {
        // 触发删除逻辑
      }
    },
    [setToolMode, selectedCargoId]
  )

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleKeyDown])

  return (
    <Space>
      {TOOLS.map((tool) => (
        <Tooltip
          key={tool.mode}
          title={`${tool.label} (${tool.shortcut})`}
          placement="bottom"
        >
          <Button
            type={toolMode === tool.mode ? 'primary' : 'default'}
            icon={tool.icon}
            onClick={() => setToolMode(tool.mode)}
          >
            {tool.label}
          </Button>
        </Tooltip>
      ))}
    </Space>
  )
}

export default TransformToolbar

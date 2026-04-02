import { useState, useCallback } from 'react'
import { Button, Modal, Select, Space, message, Progress } from 'antd'
import { PlayCircleOutlined } from '@ant-design/icons'
import { useAutoLoad } from '../hooks/useApi'
import { useSceneStore } from '../stores/scene'

interface AutoLoadButtonProps {
  planId?: string
}

const ALGORITHMS = [
  { value: 'greedy', label: '贪心算法 (快速)' },
  { value: 'genetic', label: '遗传算法 (优化)' },
]

export function AutoLoadButton({ planId }: AutoLoadButtonProps) {
  const [open, setOpen] = useState(false)
  const [algorithm, setAlgorithm] = useState('greedy')
  const { autoLoad, loading } = useAutoLoad()
  const { currentULD, setCurrentULD } = useSceneStore()

  const handleAutoLoad = useCallback(async () => {
    if (!currentULD) {
      message.warning('请先选择ULD')
      return
    }

    const id = planId || `temp-${Date.now()}`
    const result = await autoLoad(id, algorithm)

    if (result) {
      // 转换后端返回的位置数据到前端格式
      const loadedCargo = result.positions?.map((pos: any) => ({
        id: pos.cargoId,
        name: `货物-${pos.cargoId.slice(0, 6)}`,
        length: 50, // 默认值，实际应从货物数据获取
        width: 40,
        height: 30,
        weight: 10,
        type: 'general',
        color: '#4ecdc4',
        position: {
          x: pos.x / 100, // cm to m
          y: pos.y / 100,
          z: pos.z / 100,
        },
        rotation: { x: 0, y: 0, z: 0 },
        isSelected: false,
      }))

      setCurrentULD({
        ...currentULD,
        loadedCargo: loadedCargo || [],
        totalWeight: result.totalWeight,
        volumeUtilization: result.volumeUtilization,
      })

      message.success(`自动打板完成！利用率: ${result.volumeUtilization?.toFixed(1)}%`)
      setOpen(false)
    }
  }, [autoLoad, algorithm, currentULD, planId, setCurrentULD])

  return (
    <>
      <Button
        type="primary"
        icon={<PlayCircleOutlined />}
        block
        size="large"
        onClick={() => setOpen(true)}
      >
        自动打板
      </Button>

      <Modal
        title="自动打板"
        open={open}
        onOk={handleAutoLoad}
        onCancel={() => setOpen(false)}
        confirmLoading={loading}
        okText="开始"
        cancelText="取消"
      >
        <Space direction="vertical" style={{ width: '100%' }}>
          <div>
            <label>选择算法:</label>
            <Select
              style={{ width: '100%', marginTop: 8 }}
              value={algorithm}
              onChange={setAlgorithm}
              options={ALGORITHMS}
            />
          </div>
          <div style={{ fontSize: 12, color: '#666' }}>
            {algorithm === 'greedy'
              ? '贪心算法：速度快，适合大批量货物'
              : '遗传算法：优化效果好，计算时间较长'}
          </div>
        </Space>
      </Modal>
    </>
  )
}

export default AutoLoadButton

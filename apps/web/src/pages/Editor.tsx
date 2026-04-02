import { useState, useCallback, useMemo } from 'react'
import { Card, Row, Col, Button, Select, Space, Slider, Tag, Statistic, Tooltip } from 'antd'
import {
  PlayCircleOutlined,
  SaveOutlined,
  ExportOutlined,
  UndoOutlined,
  RedoOutlined,
  DeleteOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  RotateLeftOutlined,
} from '@ant-design/icons'
import { SceneManager, TransformToolbar } from '../components/3d'
import ExportButtons from '../components/ExportButtons'
import ExcelImportModal from '../components/ExcelImportModal'
import { useSceneStore } from '../stores/scene'
import { getULDList, getULDSpec, getCargoTypeColor, getCargoTypeLabel, CARGO_TYPES } from '../lib/uld-data'
import type { Cargo3D } from '../stores/scene'
import { generateUUID } from '../utils/uuid'

const { Option } = Select

// 生成随机货物
function generateRandomCargo(uldCode: string): Cargo3D {
  const spec = getULDSpec(uldCode)
  const types = CARGO_TYPES.map((t) => t.value)
  const type = types[Math.floor(Math.random() * types.length)]
  const color = getCargoTypeColor(type)

  // 随机尺寸 (10-100cm)
  const length = Math.floor(Math.random() * 60) + 30
  const width = Math.floor(Math.random() * 50) + 25
  const height = Math.floor(Math.random() * 50) + 20

  // 随机位置 (在ULD范围内，从0,0,0开始)
  const uldSize = spec?.dimensions || { width: 244, length: 318, height: 163 }
  const availableWidth = uldSize.width / 100 - width / 100
  const availableLength = uldSize.length / 100 - length / 100
  const x = Math.random() * availableWidth + width / 100 / 2
  const z = Math.random() * availableLength + length / 100 / 2
  const y = height / 200 + 0.01 // 放在地面之上

  return {
    id: generateUUID(),
    name: `货物-${Math.floor(Math.random() * 1000)}`,
    length,
    width,
    height,
    weight: Math.floor(Math.random() * 50) + 10,
    type,
    color,
    position: { x, y, z },
    rotation: { x: 0, y: 0, z: 0 },
    isSelected: false,
  }
}

function EditorPage() {
  const [selectedULD, setSelectedULD] = useState('PMC')
  const [cargoCount, setCargoCount] = useState(0)

  const {
    currentULD,
    selectedCargoId,
    showGrid,
    showAxes,
    mode,
    toggleGrid,
    toggleAxes,
    setMode,
    addCargo,
    removeCargo,
    selectCargo,
    undo,
    redo,
    canUndo,
    canRedo,
    resetCamera,
  } = useSceneStore()

  // ULD 规格
  const uldSpec = useMemo(() => getULDSpec(selectedULD), [selectedULD])

  // 添加测试货物
  const handleAddTestCargo = useCallback(() => {
    const cargo = generateRandomCargo(selectedULD)
    addCargo(cargo)
    setCargoCount((prev) => prev + 1)
  }, [selectedULD, addCargo])

  // 批量添加货物
  const handleBatchAdd = useCallback(
    (count: number) => {
      for (let i = 0; i < count; i++) {
        const cargo = generateRandomCargo(selectedULD)
        addCargo(cargo)
      }
      setCargoCount((prev) => prev + count)
    },
    [selectedULD, addCargo]
  )

  // 删除选中的货物
  const handleDeleteSelected = useCallback(() => {
    if (selectedCargoId) {
      removeCargo(selectedCargoId)
      setCargoCount((prev) => Math.max(0, prev - 1))
    }
  }, [selectedCargoId, removeCargo])

  // 统计数据
  const stats = useMemo(() => {
    if (!currentULD) return { totalWeight: 0, volumeUtilization: 0, cargoCount: 0 }

    const cargoWeight = currentULD.loadedCargo.reduce((sum, c) => sum + c.weight, 0)
    const totalWeight = currentULD.spec.weight.tare + cargoWeight

    const cargoVolume = currentULD.loadedCargo.reduce(
      (sum, c) => sum + (c.length * c.width * c.height) / 1000000,
      0
    )
    const uldVolume = currentULD.spec.dimensions.volume / 1000000
    const volumeUtilization = Math.round((cargoVolume / uldVolume) * 100)

    return {
      totalWeight,
      volumeUtilization,
      cargoCount: currentULD.loadedCargo.length,
    }
  }, [currentULD])

  return (
    <div style={{ height: 'calc(100vh - 112px)' }}>
      <Row gutter={16} style={{ height: '100%' }}>
        {/* 左侧工具栏 */}
        <Col span={5}>
          <Card title="工具箱" size="small" style={{ height: '100%', overflow: 'auto' }}>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              {/* ULD 选择 */}
              <div>
                <label style={{ fontWeight: 'bold' }}>选择ULD类型:</label>
                <Select style={{ width: '100%', marginTop: 8 }} value={selectedULD} onChange={setSelectedULD}>
                  {getULDList().map((uld) => (
                    <Option key={uld.code} value={uld.code}>
                      {uld.name}
                    </Option>
                  ))}
                </Select>
                {uldSpec && (
                  <div style={{ marginTop: 8, fontSize: 12, color: '#666' }}>
                    <div>最大载重: {uldSpec.weight.maxPayload} kg</div>
                    <div>容积: {(uldSpec.dimensions.volume / 1000000).toFixed(2)} m³</div>
                  </div>
                )}
              </div>

              {/* 操作模式 */}
              <div>
                <label style={{ fontWeight: 'bold' }}>操作模式:</label>
                <Select style={{ width: '100%', marginTop: 8 }} value={mode} onChange={setMode}>
                  <Option value="view">查看模式</Option>
                  <Option value="select">选择模式</Option>
                  <Option value="drag">拖拽模式</Option>
                </Select>
              </div>

              {/* 3D变换工具栏 */}
              <div>
                <label style={{ fontWeight: 'bold' }}>变换工具:</label>
                <div style={{ marginTop: 8 }}>
                  <TransformToolbar />
                </div>
              </div>

              {/* 显示控制 */}
              <div>
                <label style={{ fontWeight: 'bold' }}>显示控制:</label>
                <Space style={{ marginTop: 8, flexWrap: 'wrap' }}>
                  <Button size="small" icon={showGrid ? <EyeOutlined /> : <EyeInvisibleOutlined />} onClick={toggleGrid}>
                    网格
                  </Button>
                  <Button size="small" icon={showAxes ? <EyeOutlined /> : <EyeInvisibleOutlined />} onClick={toggleAxes}>
                    坐标轴
                  </Button>
                  <Button size="small" icon={<RotateLeftOutlined />} onClick={resetCamera}>
                    重置视角
                  </Button>
                </Space>
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid #eee' }} />

              {/* 货物操作 */}
              <div>
                <label style={{ fontWeight: 'bold' }}>添加货物 (测试):</label>
                <div style={{ marginTop: 8 }}>
                  <Button type="primary" block onClick={handleAddTestCargo} style={{ marginBottom: 8 }}>
                    添加1个货物
                  </Button>
                  <Space style={{ width: '100%' }}>
                    <Button onClick={() => handleBatchAdd(5)}>+5</Button>
                    <Button onClick={() => handleBatchAdd(10)}>+10</Button>
                    <Button onClick={() => handleBatchAdd(20)}>+20</Button>
                  </Space>
                </div>
              </div>

              {/* 编辑操作 */}
              <div>
                <label style={{ fontWeight: 'bold' }}>编辑操作:</label>
                <Space style={{ marginTop: 8, flexWrap: 'wrap' }}>
                  <Button icon={<UndoOutlined />} onClick={undo} disabled={!canUndo()}>
                    撤销
                  </Button>
                  <Button icon={<RedoOutlined />} onClick={redo} disabled={!canRedo()}>
                    重做
                  </Button>
                </Space>
                {selectedCargoId && (
                  <Button danger block icon={<DeleteOutlined />} onClick={handleDeleteSelected} style={{ marginTop: 8 }}>
                    删除选中货物
                  </Button>
                )}
              </div>

              <hr style={{ border: 'none', borderTop: '1px solid #eee' }} />

              {/* 主要操作 */}
              <Button type="primary" icon={<PlayCircleOutlined />} block size="large">
                自动打板
              </Button>
              <Button icon={<SaveOutlined />} block>
                保存方案
              </Button>
              <ExportButtons />
            </Space>
          </Card>
        </Col>

        {/* 3D场景 */}
        <Col span={14}>
          <Card styles={{ body: { padding: 0, height: 'calc(100vh - 112px)' } }} style={{ height: '100%' }}>
            <div style={{ width: '100%', height: '100%' }}>
            <SceneManager uldCode={selectedULD} />
          </div>
          </Card>
        </Col>

        {/* 右侧属性面板 */}
        <Col span={5}>
          <Card title="属性面板" size="small" style={{ height: '100%', overflow: 'auto' }}>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              {/* ULD 信息 */}
              <div>
                <label style={{ fontWeight: 'bold' }}>ULD信息:</label>
                <div style={{ marginTop: 8 }}>
                  <Tag color="blue">{selectedULD}</Tag>
                  <div style={{ marginTop: 4, fontSize: 12 }}>{uldSpec?.name}</div>
                </div>
              </div>

              {/* 装载统计 */}
              <div>
                <label style={{ fontWeight: 'bold' }}>装载统计:</label>
                <div style={{ marginTop: 8 }}>
                  <Row gutter={[8, 8]}>
                    <Col span={12}>
                      <Statistic title="货物数量" value={stats.cargoCount} suffix="件" />
                    </Col>
                    <Col span={12}>
                      <Statistic
                        title="总重量"
                        value={stats.totalWeight}
                        suffix={`/ ${uldSpec?.weight.maxGross || 0} kg`}
                        valueStyle={{
                          color: uldSpec && stats.totalWeight > uldSpec.weight.maxGross * 0.9 ? '#ff4d4f' : undefined,
                        }}
                      />
                    </Col>
                  </Row>
                  <div style={{ marginTop: 16 }}>
                    <div>体积利用率:</div>
                    <Slider value={stats.volumeUtilization} disabled tooltip={{ formatter: (v) => `${v}%` }} />
                    <div style={{ textAlign: 'center', fontSize: 24, fontWeight: 'bold', color: '#52c41a' }}>
                      {stats.volumeUtilization}%
                    </div>
                  </div>
                </div>
              </div>

              {/* 货物列表 */}
              <div>
                <label style={{ fontWeight: 'bold' }}>货物列表:</label>
                <div style={{ marginTop: 8, maxHeight: 200, overflow: 'auto' }}>
                  {currentULD?.loadedCargo.length === 0 ? (
                    <div style={{ color: '#999', fontSize: 12 }}>暂无货物</div>
                  ) : (
                    currentULD?.loadedCargo.map((cargo) => (
                      <div
                        key={cargo.id}
                        onClick={() => selectCargo(cargo.id)}
                        style={{
                          padding: '6px 8px',
                          marginBottom: 4,
                          borderRadius: 4,
                          border: `1px solid ${selectedCargoId === cargo.id ? '#1890ff' : '#e8e8e8'}`,
                          background: selectedCargoId === cargo.id ? '#e6f7ff' : '#fff',
                          cursor: 'pointer',
                          fontSize: 12,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span
                            style={{
                              width: 12,
                              height: 12,
                              borderRadius: 2,
                              backgroundColor: cargo.color,
                              flexShrink: 0,
                            }}
                          />
                          <span style={{ fontWeight: selectedCargoId === cargo.id ? 'bold' : 'normal' }}>
                            {cargo.name}
                          </span>
                        </div>
                        <div style={{ marginTop: 2, color: '#666', fontSize: 11 }}>
                          {cargo.length}×{cargo.width}×{cargo.height} cm · {cargo.weight} kg
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* 选中货物详情 */}
              {selectedCargoId && currentULD?.loadedCargo.find((c) => c.id === selectedCargoId) && (
                <div>
                  <label style={{ fontWeight: 'bold' }}>选中货物:</label>
                  {(() => {
                    const cargo = currentULD.loadedCargo.find((c) => c.id === selectedCargoId)!
                    return (
                      <div style={{ marginTop: 8, padding: 12, background: '#f5f5f5', borderRadius: 4 }}>
                        <div style={{ fontWeight: 'bold' }}>{cargo.name}</div>
                        <Tag color={cargo.color} style={{ marginTop: 4 }}>
                          {getCargoTypeLabel(cargo.type)}
                        </Tag>
                        <div style={{ marginTop: 8, fontSize: 12 }}>
                          <div>尺寸: {cargo.length}×{cargo.width}×{cargo.height} cm</div>
                          <div>重量: {cargo.weight} kg</div>
                          <div style={{ marginTop: 4 }}>
                            位置: ({cargo.position.x.toFixed(2)}, {cargo.position.y.toFixed(2)}, {cargo.position.z.toFixed(2)})
                          </div>
                        </div>
                      </div>
                    )
                  })()}
                </div>
              )}

              {/* 图例 */}
              <div>
                <label style={{ fontWeight: 'bold' }}>货物类型图例:</label>
                <div style={{ marginTop: 8 }}>
                  {CARGO_TYPES.map((type) => (
                    <div key={type.value} style={{ display: 'flex', alignItems: 'center', marginBottom: 4 }}>
                      <span
                        style={{
                          display: 'inline-block',
                          width: 16,
                          height: 16,
                          backgroundColor: type.color,
                          marginRight: 8,
                          borderRadius: 2,
                          border: '1px solid #ccc',
                        }}
                      />
                      <span style={{ fontSize: 12 }}>{type.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Space>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default EditorPage

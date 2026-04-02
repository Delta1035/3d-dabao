import { useEffect } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Grid, PerspectiveCamera } from '@react-three/drei'
import ULDContainer from './ULDContainer'
import SelectableCargo from './SelectableCargo'
import { useSceneStore } from '../../stores/scene'
import { getULDSpec } from '../../lib/uld-data'

interface SceneManagerProps {
  uldCode: string
}

export function SceneManager({ uldCode }: SceneManagerProps) {
  const {
    currentULD,
    showGrid,
    showAxes,
    cameraPosition,
    isEditing,
    setCurrentULD,
    selectCargo,
  } = useSceneStore()

  // 初始化或更新 ULD
  useEffect(() => {
    const spec = getULDSpec(uldCode)
    if (!spec) return

    // 如果 ULD 改变，重置场景
    if (!currentULD || currentULD.spec.code !== uldCode) {
      setCurrentULD({
        id: `uld-${Date.now()}`,
        spec,
        loadedCargo: [],
        totalWeight: spec.weight.tare,
        volumeUtilization: 0,
      })
    }
  }, [uldCode, currentULD, setCurrentULD])

  if (!currentULD) return null

  const camPos: [number, number, number] = [cameraPosition.x, cameraPosition.y, cameraPosition.z]

  // 点击空白处取消选择
  const handleBackgroundClick = () => {
    selectCargo(null)
  }

  return (
    <Canvas
      camera={{ position: camPos, fov: 50 }}
      style={{ background: '#f5f5f5', width: '100%', height: '100%' }}
      gl={{ antialias: true, alpha: true }}
      onPointerMissed={handleBackgroundClick}
    >
      <PerspectiveCamera makeDefault position={camPos} />

      {/* 灯光系统 */}
      <ambientLight intensity={0.6} />
      <directionalLight position={[10, 20, 10]} intensity={1.2} castShadow />
      <directionalLight position={[-10, 10, -10]} intensity={0.4} />

      {/* 网格和坐标轴 */}
      {showAxes && <axesHelper args={[5]} />}
      {showGrid && (
        <Grid
          args={[20, 20]}
          cellSize={0.5}
          cellThickness={0.5}
          cellColor="#c0c0c0"
          sectionSize={1}
          sectionThickness={1}
          sectionColor="#9d4edd"
          fadeDistance={25}
          fadeStrength={1}
          followCamera={false}
          infiniteGrid={false}
          position={[0, -0.01, 0]}
        />
      )}

      {/* ULD 容器 */}
      <ULDContainer uldCode={uldCode} />

      {/* 货物列表 */}
      {currentULD.loadedCargo.map((cargo) => (
        <SelectableCargo key={cargo.id} cargo={cargo} />
      ))}

      {/* 控制器 - 编辑时禁用相机控制 */}
      <OrbitControls
        makeDefault
        enabled={!isEditing} // 关键：编辑时禁用OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={1}
        maxDistance={20}
        maxPolarAngle={Math.PI / 2 - 0.1}
        mouseButtons={{
          LEFT: undefined, // 左键不触发OrbitControls（用于选择/编辑）
          MIDDLE: 1, // 中键平移
          RIGHT: 0, // 右键旋转
        }}
      />
    </Canvas>
  )
}

export default SceneManager

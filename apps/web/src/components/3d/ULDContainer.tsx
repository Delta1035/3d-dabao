import { useRef, useMemo } from 'react'
import * as THREE from 'three'
import { getULDThreeJSSize, getULDSpec } from '../../lib/uld-data'

interface ULDContainerProps {
  uldCode: string
  isTransparent?: boolean
}

export function ULDContainer({ uldCode, isTransparent = false }: ULDContainerProps) {
  const groupRef = useRef<THREE.Group>(null)
  const spec = getULDSpec(uldCode)
  const { width, length, height } = getULDThreeJSSize(uldCode)

  // 边框几何体
  const edgesGeometry = useMemo(() => {
    const geometry = new THREE.BoxGeometry(width, height, length)
    return new THREE.EdgesGeometry(geometry)
  }, [width, height, length])

  // 底面几何体
  const floorGeometry = useMemo(() => {
    return new THREE.PlaneGeometry(width - 0.02, length - 0.02)
  }, [width, length])

  // 侧面网格（用于显示透明外壳）
  const shellGeometry = useMemo(() => {
    return new THREE.BoxGeometry(width, height, length)
  }, [width, height, length])

  // 根据ULD类型调整材质
  const frameColor = useMemo(() => {
    if (!spec) return '#1890ff'
    switch (spec.type) {
      case 'container':
        return '#52c41a' // 集装箱 - 绿色
      case 'pallet':
        return '#1890ff' // 集装板 - 蓝色
      default:
        return '#1890ff'
    }
  }, [spec])

  return (
    <group ref={groupRef}>
      {/* 边框线条 */}
      <lineSegments geometry={edgesGeometry}>
        <lineBasicMaterial color={frameColor} linewidth={2} />
      </lineSegments>

      {/* 底部平面 */}
      <mesh
        geometry={floorGeometry}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
      >
        <meshStandardMaterial
          color="#f0f0f0"
          transparent
          opacity={0.3}
        />
      </mesh>

      {/* 半透明外壳 */}
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, length]} />
        <meshStandardMaterial
          color={frameColor}
          transparent
          opacity={isTransparent ? 0.05 : 0.1}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* ULD标签 */}
      <group position={[0, height + 0.1, -length / 2 - 0.05]}>
        <mesh>
          <planeGeometry args={[0.6, 0.2]} />
          <meshBasicMaterial color="white" />
        </mesh>
        {/* 这里可以用 Text 组件显示 ULD 代码 */}
      </group>
    </group>
  )
}

export default ULDContainer

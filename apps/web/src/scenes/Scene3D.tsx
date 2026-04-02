import { useRef, useMemo } from 'react'
import * as THREE from 'three'

interface Scene3DProps {
  uldType: string
  cargoCount: number
}

// ULD规格定义 (单位: 米)
const ULD_SPECS: Record<string, { width: number; length: number; height: number }> = {
  PMC: { width: 3.18, length: 3.18, height: 1.63 },
  AKE: { width: 1.53, length: 1.56, height: 1.62 },
  PAG: { width: 3.18, length: 4.06, height: 1.63 },
}

function ULDModel({ type }: { type: string }) {
  const meshRef = useRef<THREE.Group>(null)

  const dimensions = ULD_SPECS[type] || ULD_SPECS.PMC
  const { width, length, height } = dimensions

  // 创建ULD边框
  const edges = useMemo(() => {
    const geometry = new THREE.BoxGeometry(width, height, length)
    const edges = new THREE.EdgesGeometry(geometry)
    return edges
  }, [width, length, height])

  // 创建底部平面
  const floorGeometry = useMemo(() => {
    return new THREE.PlaneGeometry(width - 0.02, length - 0.02)
  }, [width, length])

  return (
    <group ref={meshRef}>
      {/* ULD边框 */}
      <lineSegments geometry={edges}>
        <lineBasicMaterial color="#1890ff" linewidth={2} />
      </lineSegments>

      {/* ULD底部 */}
      <mesh
        geometry={floorGeometry}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.01, 0]}
      >
        <meshStandardMaterial color="#e6f7ff" transparent opacity={0.5} />
      </mesh>

      {/* ULD侧面（半透明） */}
      <mesh position={[0, height / 2, 0]}>
        <boxGeometry args={[width, height, length]} />
        <meshStandardMaterial
          color="#1890ff"
          transparent
          opacity={0.1}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}

function CargoBox({ position, size }: { position: [number, number, number]; size: [number, number, number] }) {
  const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#ffeaa7', '#dfe6e9']
  const color = colors[Math.floor(Math.random() * colors.length)]

  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} />
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(...size)]} />
        <lineBasicMaterial color="#333" linewidth={1} />
      </lineSegments>
    </mesh>
  )
}

function Scene3D({ uldType, cargoCount }: Scene3DProps) {
  // 生成示例货物
  const cargoBoxes = useMemo(() => {
    const boxes = []
    const dimensions = ULD_SPECS[uldType] || ULD_SPECS.PMC

    for (let i = 0; i < cargoCount; i++) {
      const size: [number, number, number] = [
        0.4 + Math.random() * 0.3,
        0.3 + Math.random() * 0.3,
        0.4 + Math.random() * 0.3,
      ]

      const x = (Math.random() - 0.5) * (dimensions.width - size[0] - 0.2)
      const z = (Math.random() - 0.5) * (dimensions.length - size[2] - 0.2)
      const y = size[1] / 2 + 0.02

      boxes.push({
        id: i,
        position: [x, y, z] as [number, number, number],
        size,
      })
    }
    return boxes
  }, [uldType, cargoCount])

  return (
    <group>
      {/* ULD容器 */}
      <ULDModel type={uldType} />

      {/* 货物 */}
      {cargoBoxes.map((box) => (
        <CargoBox
          key={box.id}
          position={box.position}
          size={box.size}
        />
      ))}
    </group>
  )
}

export default Scene3D

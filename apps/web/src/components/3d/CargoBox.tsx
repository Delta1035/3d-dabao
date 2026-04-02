import { useRef, useMemo, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import type { Cargo3D } from '../../stores/scene'

interface CargoBoxProps {
  cargo: Cargo3D
  isHovered?: boolean
  onClick?: () => void
  onPointerEnter?: () => void
  onPointerLeave?: () => void
}

// 将厘米转换为米
const cmToM = (cm: number) => cm / 100

export function CargoBox({
  cargo,
  isHovered = false,
  onClick,
  onPointerEnter,
  onPointerLeave,
}: CargoBoxProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const [isDragging, setIsDragging] = useState(false)

  // 尺寸转换为米
  const size: [number, number, number] = useMemo(
    () => [cmToM(cargo.width), cmToM(cargo.height), cmToM(cargo.length)],
    [cargo.width, cargo.height, cargo.length]
  )

  // 边框几何体
  const edgesGeometry = useMemo(() => {
    return new THREE.EdgesGeometry(new THREE.BoxGeometry(...size))
  }, [size])

  // 悬停动画
  useFrame(() => {
    if (meshRef.current && isHovered && !isDragging) {
      // 轻微的浮动效果
      meshRef.current.position.y = cargo.position.y + Math.sin(Date.now() * 0.005) * 0.02
    }
  })

  // 计算发光效果
  const emissiveIntensity = useMemo(() => {
    if (cargo.isSelected) return 0.3
    if (isHovered) return 0.15
    return 0
  }, [cargo.isSelected, isHovered])

  return (
    <group
      position={[cargo.position.x, cargo.position.y, cargo.position.z]}
      rotation={[cargo.rotation.x, cargo.rotation.y, cargo.rotation.z]}
    >
      {/* 货物主体 */}
      <mesh
        ref={meshRef}
        onClick={onClick}
        onPointerEnter={onPointerEnter}
        onPointerLeave={onPointerLeave}
      >
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={cargo.color}
          emissive={cargo.color}
          emissiveIntensity={emissiveIntensity}
          transparent={isDragging}
          opacity={isDragging ? 0.7 : 1}
        />
      </mesh>

      {/* 边框 */}
      <lineSegments geometry={edgesGeometry}>
        <lineBasicMaterial
          color={cargo.isSelected ? '#ffff00' : '#333333'}
          linewidth={cargo.isSelected ? 2 : 1}
        />
      </lineSegments>

      {/* 选中时显示尺寸标签 */}
      {cargo.isSelected && (
        <Text
          position={[0, size[1] / 2 + 0.1, 0]}
          fontSize={0.08}
          color="#333"
          anchorX="center"
          anchorY="bottom"
        >
          {`${cargo.length}×${cargo.width}×${cargo.height}cm`}
        </Text>
      )}

      {/* 悬停时显示货物名称 */}
      {isHovered && !cargo.isSelected && (
        <Text
          position={[0, size[1] / 2 + 0.15, 0]}
          fontSize={0.06}
          color="#333"
          anchorX="center"
          anchorY="bottom"
          billboard
        >
          {cargo.name}
        </Text>
      )}
    </group>
  )
}

export default CargoBox

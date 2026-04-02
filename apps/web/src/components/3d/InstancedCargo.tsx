import { useRef, useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import type { Cargo3D } from '../../stores/scene'

interface InstancedCargoProps {
  cargoList: Cargo3D[]
  onInstanceClick?: (cargoId: string) => void
}

// 将厘米转换为米
const cmToM = (cm: number) => cm / 100

export function InstancedCargo({ cargoList, onInstanceClick }: InstancedCargoProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])

  // 为每种尺寸创建几何体
  const geometry = useMemo(() => {
    return new THREE.BoxGeometry(1, 1, 1)
  }, [])

  const material = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.5,
      metalness: 0.1,
    })
  }, [])

  // 更新实例
  useFrame(() => {
    if (!meshRef.current) return

    cargoList.forEach((cargo, index) => {
      const width = cmToM(cargo.width)
      const height = cmToM(cargo.height)
      const length = cmToM(cargo.length)

      dummy.position.set(cargo.position.x, cargo.position.y, cargo.position.z)
      dummy.rotation.set(cargo.rotation.x, cargo.rotation.y, cargo.rotation.z)
      dummy.scale.set(width, height, length)
      dummy.updateMatrix()

      meshRef.current!.setMatrixAt(index, dummy.matrix)

      // 设置颜色
      const color = new THREE.Color(cargo.color)
      if (cargo.isSelected) {
        color.multiplyScalar(1.5) // 选中时变亮
      }
      meshRef.current!.setColorAt(index, color)
    })

    meshRef.current.instanceMatrix.needsUpdate = true
    if (meshRef.current.instanceColor) {
      meshRef.current.instanceColor.needsUpdate = true
    }
  })

  if (cargoList.length === 0) return null

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, cargoList.length]}
      onClick={(e) => {
        e.stopPropagation()
        if (onInstanceClick && e.instanceId !== undefined) {
          onInstanceClick(cargoList[e.instanceId].id)
        }
      }}
    />
  )
}

export default InstancedCargo

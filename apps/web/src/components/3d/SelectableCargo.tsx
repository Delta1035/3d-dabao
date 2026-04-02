import { useRef, useCallback, useState, useEffect } from 'react'
import * as THREE from 'three'
import type { ThreeEvent } from '@react-three/fiber'
import { TransformControls } from '@react-three/drei'
import { useSceneStore, type Cargo3D } from '../../stores/scene'
import { checkSingleCargoCollision, checkULDBoundary, resolveCollision } from '../../utils/collision'

interface SelectableCargoProps {
  cargo: Cargo3D
}

// 将厘米转换为米
const cmToM = (cm: number) => cm / 100
const GRID_SIZE = 0.05 // 5cm 网格

export function SelectableCargo({ cargo }: SelectableCargoProps) {
  const meshRef = useRef<THREE.Mesh>(null)
  const outlineRef = useRef<THREE.LineSegments>(null)
  const {
    currentULD,
    selectedCargoId,
    hoveredCargoId,
    toolMode,
    setIsEditing,
    updateCargoPosition,
    updateCargoRotation,
    selectCargo,
    hoverCargo,
    saveToHistory,
  } = useSceneStore()

  const [isValid, setIsValid] = useState(true)
  const [localPosition, setLocalPosition] = useState({ x: cargo.position.x, y: cargo.position.y, z: cargo.position.z })
  const [localRotation, setLocalRotation] = useState({ x: cargo.rotation.x, y: cargo.rotation.y, z: cargo.rotation.z })

  // 当 cargo.position 更新时同步本地状态
  useEffect(() => {
    setLocalPosition({ ...cargo.position })
    setLocalRotation({ ...cargo.rotation })
  }, [cargo.position, cargo.rotation])

  const isSelected = selectedCargoId === cargo.id
  const isHovered = hoveredCargoId === cargo.id

  // 网格吸附
  const snapToGrid = useCallback((value: number): number => {
    return Math.round(value / GRID_SIZE) * GRID_SIZE
  }, [])

  // 限制位置在ULD范围内 (容器从0,0,0开始)
  const clampPosition = useCallback(
    (position: THREE.Vector3) => {
      if (!currentULD) return position

      const { spec } = currentULD
      const uldWidth = spec.dimensions.width / 100
      const uldLength = spec.dimensions.length / 100
      const uldHeight = spec.dimensions.height / 100

      const cargoWidthM = cmToM(cargo.width)
      const cargoLengthM = cmToM(cargo.length)
      const cargoHeightM = cmToM(cargo.height)

      // 货物中心点在容器范围内
      const minX = cargoWidthM / 2
      const maxX = uldWidth - cargoWidthM / 2
      const minZ = cargoLengthM / 2
      const maxZ = uldLength - cargoLengthM / 2
      const minY = cargoHeightM / 2
      const maxY = uldHeight - cargoHeightM / 2

      return new THREE.Vector3(
        Math.max(minX, Math.min(maxX, position.x)),
        Math.max(minY, Math.min(maxY, position.y)),
        Math.max(minZ, Math.min(maxZ, position.z))
      )
    },
    [currentULD, cargo]
  )

  // 验证位置是否有效
  const validatePosition = useCallback(
    (position: { x: number; y: number; z: number }) => {
      if (!currentULD) return true

      const { spec } = currentULD
      const uldWidth = spec.dimensions.width / 100
      const uldLength = spec.dimensions.length / 100
      const uldHeight = spec.dimensions.height / 100
      const cargoWidthM = cmToM(cargo.width)
      const cargoLengthM = cmToM(cargo.length)
      const cargoHeightM = cmToM(cargo.height)

      // 检查边界 - 货物不能超出容器
      const halfW = cargoWidthM / 2
      const halfL = cargoLengthM / 2
      const halfH = cargoHeightM / 2

      if (position.x - halfW < 0) return false
      if (position.x + halfW > uldWidth) return false
      if (position.z - halfL < 0) return false
      if (position.z + halfL > uldLength) return false
      if (position.y - halfH < 0) return false
      if (position.y + halfH > uldHeight) return false

      // 检查碰撞
      const collisionCheck = checkSingleCargoCollision(
        { ...cargo, position },
        currentULD.loadedCargo
      )
      if (collisionCheck.hasCollision) return false

      return true
    },
    [cargo, currentULD]
  )

  // TransformControls 变换事件 - 实时更新位置
  const handleTransformChange = useCallback(() => {
    if (!meshRef.current) return

    const position = meshRef.current.position

    // 应用网格吸附
    position.x = snapToGrid(position.x)
    position.z = snapToGrid(position.z)

    // 限制在ULD范围内
    const clamped = clampPosition(position)
    position.copy(clamped)

    // 解决与其他货物的碰撞
    if (currentULD) {
      const resolved = resolveCollision(
        { x: position.x, y: position.y, z: position.z },
        cargo,
        currentULD.loadedCargo
      )
      position.set(resolved.x, resolved.y, resolved.z)
    }

    // 实时同步到本地状态
    setLocalPosition({
      x: position.x,
      y: position.y,
      z: position.z,
    })
    setLocalRotation({
      x: meshRef.current.rotation.x,
      y: meshRef.current.rotation.y,
      z: meshRef.current.rotation.z,
    })

    // 验证位置
    const valid = validatePosition({ x: position.x, y: position.y, z: position.z })
    setIsValid(valid)
  }, [snapToGrid, clampPosition, validatePosition, currentULD, cargo])

  const handleTransformStart = useCallback(() => {
    setIsEditing(true)
  }, [setIsEditing])

  const handleTransformEnd = useCallback(() => {
    setIsEditing(false)

    if (meshRef.current && isValid) {
      updateCargoPosition(cargo.id, {
        x: meshRef.current.position.x,
        y: meshRef.current.position.y,
        z: meshRef.current.position.z,
      })

      updateCargoRotation(cargo.id, {
        x: meshRef.current.rotation.x,
        y: meshRef.current.rotation.y,
        z: meshRef.current.rotation.z,
      })

      saveToHistory()
    }
  }, [setIsEditing, isValid, cargo.id, updateCargoPosition, updateCargoRotation, saveToHistory])

  // 点击选择货物
  const handleClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation()
      selectCargo(cargo.id)
    },
    [cargo.id, selectCargo]
  )

  // 悬停回调
  const handlePointerEnter = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation()
      hoverCargo(cargo.id)
    },
    [cargo.id, hoverCargo]
  )

  const handlePointerLeave = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation()
      hoverCargo(null)
    },
    [hoverCargo]
  )

  // 工具模式映射
  const transformMode = toolMode === 'hand' ? undefined : toolMode

  // 如果选中且不是手型工具，显示TransformControls
  const showTransformControls = isSelected && transformMode && toolMode !== 'hand'

  // 尺寸
  const size: [number, number, number] = [cmToM(cargo.width), cmToM(cargo.height), cmToM(cargo.length)]

  // 计算发光效果
  const emissiveIntensity = isSelected ? 0.3 : isHovered ? 0.15 : 0

  return (
    <>
      {/* 货物主体 - 用于TransformControls */}
      <mesh
        ref={meshRef}
        position={[localPosition.x, localPosition.y, localPosition.z]}
        rotation={[localRotation.x, localRotation.y, localRotation.z]}
        onClick={handleClick}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
      >
        <boxGeometry args={size} />
        <meshStandardMaterial
          color={cargo.color}
          emissive={cargo.color}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* 边框 */}
      <lineSegments
        ref={outlineRef}
        position={[localPosition.x, localPosition.y, localPosition.z]}
        rotation={[localRotation.x, localRotation.y, localRotation.z]}
      >
        <edgesGeometry args={[new THREE.BoxGeometry(size[0] + 0.02, size[1] + 0.02, size[2] + 0.02)]} />
        <lineBasicMaterial color={isValid ? (isSelected ? '#ffff00' : '#333333') : '#ff0000'} linewidth={isSelected ? 2 : 1} />
      </lineSegments>

      {/* TransformControls */}
      {showTransformControls && meshRef.current && (
        <TransformControls
          object={meshRef.current}
          mode={transformMode}
          onChange={handleTransformChange}
          onMouseDown={handleTransformStart}
          onMouseUp={handleTransformEnd}
          size={0.8}
        />
      )}

      {/* 尺寸标签 */}
      {isSelected && (
        <group position={[localPosition.x, localPosition.y, localPosition.z]} rotation={[localRotation.x, localRotation.y, localRotation.z]}>
          <mesh position={[0, size[1] / 2 + 0.1, 0]}>
            <planeGeometry args={[0.8, 0.15]} />
            <meshBasicMaterial transparent opacity={0} />
          </mesh>
        </group>
      )}
    </>
  )
}

export default SelectableCargo

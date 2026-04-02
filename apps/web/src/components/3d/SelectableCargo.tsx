import { useRef, useCallback, useState } from 'react'
import * as THREE from 'three'
import type { ThreeEvent } from '@react-three/fiber'
import { TransformControls } from '@react-three/drei'
import { useSceneStore, type Cargo3D } from '../../stores/scene'
import { checkSingleCargoCollision, checkULDBoundary } from '../../utils/collision'
import CargoBox from './CargoBox'

interface SelectableCargoProps {
  cargo: Cargo3D
}

// 将厘米转换为米
const cmToM = (cm: number) => cm / 100
const GRID_SIZE = 0.05 // 5cm 网格

export function SelectableCargo({ cargo }: SelectableCargoProps) {
  const meshRef = useRef<THREE.Mesh>(null)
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

  const isSelected = selectedCargoId === cargo.id
  const isHovered = hoveredCargoId === cargo.id

  // 网格吸附
  const snapToGrid = useCallback((value: number): number => {
    return Math.round(value / GRID_SIZE) * GRID_SIZE
  }, [])

  // 限制位置在ULD范围内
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

      const minX = -(uldWidth / 2) + cargoWidthM / 2
      const maxX = uldWidth / 2 - cargoWidthM / 2
      const minZ = -(uldLength / 2) + cargoLengthM / 2
      const maxZ = uldLength / 2 - cargoLengthM / 2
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

      // 检查ULD边界
      const boundaryCheck = checkULDBoundary(
        { ...cargo, position },
        currentULD.spec.dimensions
      )
      if (!boundaryCheck.isValid) return false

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

  // TransformControls 变换事件
  const handleTransformChange = useCallback(() => {
    if (!meshRef.current) return

    const position = meshRef.current.position

    // 应用网格吸附
    position.x = snapToGrid(position.x)
    position.z = snapToGrid(position.z)

    // 限制在ULD范围内
    clampPosition(position)

    // 验证位置
    const valid = validatePosition({ x: position.x, y: position.y, z: position.z })
    setIsValid(valid)
  }, [snapToGrid, clampPosition, validatePosition])

  const handleTransformStart = useCallback(() => {
    setIsEditing(true)
  }, [setIsEditing])

  const handleTransformEnd = useCallback(() => {
    setIsEditing(false)

    if (meshRef.current && isValid) {
      // 保存最终位置
      updateCargoPosition(cargo.id, {
        x: meshRef.current.position.x,
        y: meshRef.current.position.y,
        z: meshRef.current.position.z,
      })

      // 保存旋转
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

  return (
    <>
      {/* 可视化的货物 - 带事件处理 */}
      <CargoBox
        cargo={cargo}
        isHovered={isHovered}
        onClick={handleClick}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
      />

      {/* TransformControls 的隐形mesh */}
      <mesh
        ref={meshRef}
        position={[cargo.position.x, cargo.position.y, cargo.position.z]}
        rotation={[cargo.rotation.x, cargo.rotation.y, cargo.rotation.z]}
        visible={false}
        raycast={() => null}
      >
        <boxGeometry args={[cmToM(cargo.width), cmToM(cargo.height), cmToM(cargo.length)]} />
      </mesh>

      {/* TransformControls - 只在选中且非手型工具时显示 */}
      {showTransformControls && meshRef.current && (
        <TransformControls
          object={meshRef.current}
          mode={transformMode}
          onChange={handleTransformChange}
          onMouseDown={handleTransformStart}
          onMouseUp={handleTransformEnd}
          size={0.8}
          showX={isValid}
          showY={isValid}
          showZ={isValid}
        />
      )}

      {/* 选中高亮框 */}
      {isSelected && (
        <group
          position={[cargo.position.x, cargo.position.y, cargo.position.z]}
          rotation={[cargo.rotation.x, cargo.rotation.y, cargo.rotation.z]}
        >
          <lineSegments>
            <edgesGeometry
              args={[
                new THREE.BoxGeometry(
                  cmToM(cargo.width) + 0.02,
                  cmToM(cargo.height) + 0.02,
                  cmToM(cargo.length) + 0.02
                ),
              ]}
            />
            <lineBasicMaterial color={isValid ? '#ffff00' : '#ff0000'} linewidth={3} />
          </lineSegments>
        </group>
      )}
    </>
  )
}

export default SelectableCargo

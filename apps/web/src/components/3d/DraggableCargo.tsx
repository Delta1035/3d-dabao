import { useRef, useState, useCallback, useMemo } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { useSceneStore, type Cargo3D } from '../../stores/scene'
import { checkSingleCargoCollision, checkULDBoundary } from '../../utils/collision'
import CargoBox from './CargoBox'
import DragPreview from './DragPreview'

interface DraggableCargoProps {
  cargo: Cargo3D
}

// 将厘米转换为米
const cmToM = (cm: number) => cm / 100
const GRID_SIZE = 0.05 // 5cm 网格

export function DraggableCargo({ cargo }: DraggableCargoProps) {
  const { camera, gl } = useThree()
  const {
    currentULD,
    selectedCargoId,
    hoveredCargoId,
    updateCargoPosition,
    selectCargo,
    hoverCargo,
    saveToHistory,
  } = useSceneStore()

  const [isDragging, setIsDragging] = useState(false)
  const [dragPosition, setDragPosition] = useState(cargo.position)
  const [isValid, setIsValid] = useState(true)
  const [collisionInfo, setCollisionInfo] = useState<string[]>([])

  const dragPlane = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0))
  const dragOffset = useRef(new THREE.Vector3())
  const raycaster = useRef(new THREE.Raycaster())
  const pointer = useRef(new THREE.Vector2())

  const isHovered = hoveredCargoId === cargo.id
  const isSelected = selectedCargoId === cargo.id

  // 网格吸附
  const snapToGrid = useCallback((value: number): number => {
    return Math.round(value / GRID_SIZE) * GRID_SIZE
  }, [])

  // 验证位置是否有效
  const validatePosition = useCallback(
    (position: { x: number; y: number; z: number }) => {
      if (!currentULD) return { isValid: true, info: [] }

      const info: string[] = []

      // 检查ULD边界
      const boundaryCheck = checkULDBoundary(
        { ...cargo, position },
        currentULD.spec.dimensions
      )
      if (!boundaryCheck.isValid) {
        info.push(boundaryCheck.message || '超出边界')
      }

      // 检查碰撞
      const collisionCheck = checkSingleCargoCollision(
        { ...cargo, position },
        currentULD.loadedCargo
      )
      if (collisionCheck.hasCollision) {
        info.push(collisionCheck.message || '发生碰撞')
      }

      return {
        isValid: info.length === 0,
        info,
      }
    },
    [cargo, currentULD]
  )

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

  // 开始拖拽
  const handlePointerDown = useCallback(
    (event: THREE.Event<PointerEvent>) => {
      event.stopPropagation()

      const nativeEvent = event.nativeEvent as PointerEvent
      nativeEvent.preventDefault()

      // 设置拖拽平面高度
      dragPlane.current.setFromNormalAndCoplanarPoint(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(0, cargo.position.y, 0)
      )

      // 计算鼠标位置
      const rect = gl.domElement.getBoundingClientRect()
      pointer.current.x = ((nativeEvent.clientX - rect.left) / rect.width) * 2 - 1
      pointer.current.y = -((nativeEvent.clientY - rect.top) / rect.height) * 2 + 1

      raycaster.current.setFromCamera(pointer.current, camera)

      const target = new THREE.Vector3()
      raycaster.current.ray.intersectPlane(dragPlane.current, target)

      if (target) {
        dragOffset.current.copy(target).sub(
          new THREE.Vector3(cargo.position.x, cargo.position.y, cargo.position.z)
        )
        setIsDragging(true)
        setDragPosition(cargo.position)
        selectCargo(cargo.id)
        gl.domElement.style.cursor = 'grabbing'
      }
    },
    [camera, gl, cargo, selectCargo]
  )

  // 拖拽中
  const handlePointerMove = useCallback(
    (event: PointerEvent) => {
      if (!isDragging) return

      const rect = gl.domElement.getBoundingClientRect()
      pointer.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

      raycaster.current.setFromCamera(pointer.current, camera)

      const target = new THREE.Vector3()
      raycaster.current.ray.intersectPlane(dragPlane.current, target)

      if (target) {
        let newPosition = target.clone().sub(dragOffset.current)
        newPosition = clampPosition(newPosition)

        // 网格吸附
        newPosition.x = snapToGrid(newPosition.x)
        newPosition.z = snapToGrid(newPosition.z)

        const pos = { x: newPosition.x, y: newPosition.y, z: newPosition.z }
        setDragPosition(pos)

        // 验证位置
        const validation = validatePosition(pos)
        setIsValid(validation.isValid)
        setCollisionInfo(validation.info)
      }
    },
    [isDragging, camera, gl, clampPosition, snapToGrid, validatePosition]
  )

  // 结束拖拽
  const handlePointerUp = useCallback(() => {
    if (isDragging) {
      setIsDragging(false)
      gl.domElement.style.cursor = 'auto'

      // 如果位置有效，更新货物位置
      if (isValid) {
        updateCargoPosition(cargo.id, dragPosition)
        saveToHistory()
      }

      // 重置拖拽状态
      setDragPosition(cargo.position)
      setIsValid(true)
      setCollisionInfo([])
    }
  }, [isDragging, isValid, cargo.id, dragPosition, updateCargoPosition, saveToHistory, gl])

  // 添加全局事件监听
  useMemo(() => {
    if (isDragging) {
      gl.domElement.addEventListener('pointermove', handlePointerMove)
      gl.domElement.addEventListener('pointerup', handlePointerUp)
      gl.domElement.addEventListener('pointerleave', handlePointerUp)

      return () => {
        gl.domElement.removeEventListener('pointermove', handlePointerMove)
        gl.domElement.removeEventListener('pointerup', handlePointerUp)
        gl.domElement.removeEventListener('pointerleave', handlePointerUp)
      }
    }
  }, [isDragging, gl, handlePointerMove, handlePointerUp])

  return (
    <>
      {/* 实际货物 */}
      <CargoBox
        cargo={cargo}
        isHovered={isHovered && !isDragging}
        onClick={() => selectCargo(cargo.id)}
        onPointerEnter={() => hoverCargo(cargo.id)}
        onPointerLeave={() => hoverCargo(null)}
      />

      {/* 拖拽时的预览 */}
      {isDragging && (
        <DragPreview
          cargo={{ ...cargo, position: dragPosition }}
          isValid={isValid}
          collisionInfo={collisionInfo}
        />
      )}

      {/* 不可见的碰撞体用于接收指针事件 */}
      <mesh
        position={[cargo.position.x, cargo.position.y, cargo.position.z]}
        visible={false}
        onPointerDown={handlePointerDown}
      >
        <boxGeometry args={[cmToM(cargo.width), cmToM(cargo.height), cmToM(cargo.length)]} />
      </mesh>
    </>
  )
}

export default DraggableCargo

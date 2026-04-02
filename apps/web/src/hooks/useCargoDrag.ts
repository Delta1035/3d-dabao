import { useRef, useCallback } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useSceneStore } from '../stores/scene'

interface DragState {
  isDragging: boolean
  draggedCargoId: string | null
  draggedCargoSize: { width: number; height: number; length: number } | null
  dragOffset: THREE.Vector3
  dragPlane: THREE.Plane
}

// 网格吸附大小 (米)
const GRID_SIZE = 0.05

export function useCargoDrag() {
  const { camera, gl } = useThree()
  const { updateCargoPosition, currentULD, saveToHistory } = useSceneStore()

  const dragState = useRef<DragState>({
    isDragging: false,
    draggedCargoId: null,
    draggedCargoSize: null,
    dragOffset: new THREE.Vector3(),
    dragPlane: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
  })

  const raycaster = useRef(new THREE.Raycaster())
  const pointer = useRef(new THREE.Vector2())

  // 获取鼠标在3D空间中的位置
  const getPointerPosition = useCallback((event: PointerEvent) => {
    const rect = gl.domElement.getBoundingClientRect()
    pointer.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    pointer.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
  }, [gl])

  // 网格吸附
  const snapToGrid = useCallback((value: number): number => {
    return Math.round(value / GRID_SIZE) * GRID_SIZE
  }, [])

  // 计算受限位置（考虑货物尺寸，确保不超出ULD边界）
  const clampPosition = useCallback(
    (position: THREE.Vector3, cargoSize: { width: number; height: number; length: number }) => {
      if (!currentULD) return position

      const { spec } = currentULD
      // ULD 尺寸（米）
      const uldWidth = spec.dimensions.width / 100
      const uldLength = spec.dimensions.length / 100
      const uldHeight = spec.dimensions.height / 100

      // 货物尺寸（米）
      const cargoWidthM = cargoSize.width / 100
      const cargoLengthM = cargoSize.length / 100
      const cargoHeightM = cargoSize.height / 100

      // 计算边界（考虑货物尺寸的一半，因为货物中心点在几何中心）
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
    [currentULD]
  )

  // 开始拖拽
  const startDrag = useCallback(
    (event: PointerEvent, cargoId: string) => {
      event.stopPropagation()

      const cargo = currentULD?.loadedCargo.find((c) => c.id === cargoId)
      if (!cargo) return

      getPointerPosition(event)
      raycaster.current.setFromCamera(pointer.current, camera)

      // 创建拖拽平面（与相机平行，高度为货物当前高度）
      dragState.current.dragPlane.setFromNormalAndCoplanarPoint(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(0, cargo.position.y, 0)
      )

      // 计算交点
      const target = new THREE.Vector3()
      raycaster.current.ray.intersectPlane(dragState.current.dragPlane, target)

      if (target) {
        dragState.current.dragOffset.copy(target).sub(
          new THREE.Vector3(cargo.position.x, cargo.position.y, cargo.position.z)
        )
        dragState.current.isDragging = true
        dragState.current.draggedCargoId = cargoId
        dragState.current.draggedCargoSize = {
          width: cargo.width,
          height: cargo.height,
          length: cargo.length,
        }
        gl.domElement.style.cursor = 'grabbing'
      }
    },
    [camera, gl, currentULD, getPointerPosition]
  )

  // 处理拖拽中
  const handleDrag = useCallback(
    (event: PointerEvent) => {
      if (!dragState.current.isDragging || !dragState.current.draggedCargoId) return

      getPointerPosition(event)
      raycaster.current.setFromCamera(pointer.current, camera)

      const target = new THREE.Vector3()
      raycaster.current.ray.intersectPlane(dragState.current.dragPlane, target)

      if (target && dragState.current.draggedCargoSize) {
        // 减去偏移量，得到新的位置
        let newPosition = target.clone().sub(dragState.current.dragOffset)

        // 网格吸附
        newPosition.x = snapToGrid(newPosition.x)
        newPosition.z = snapToGrid(newPosition.z)

        // 限制在ULD范围内（考虑货物尺寸）
        newPosition = clampPosition(newPosition, dragState.current.draggedCargoSize)

        // 更新货物位置
        updateCargoPosition(dragState.current.draggedCargoId, {
          x: newPosition.x,
          y: newPosition.y,
          z: newPosition.z,
        })
      }
    },
    [camera, getPointerPosition, snapToGrid, clampPosition, updateCargoPosition]
  )

  // 结束拖拽
  const endDrag = useCallback(() => {
    if (dragState.current.isDragging) {
      dragState.current.isDragging = false
      dragState.current.draggedCargoId = null
      dragState.current.draggedCargoSize = null
      gl.domElement.style.cursor = 'auto'

      // 保存到历史记录
      saveToHistory()
    }
  }, [gl, saveToHistory])

  return {
    startDrag,
    handleDrag,
    endDrag,
    isDragging: dragState.current.isDragging,
  }
}

export default useCargoDrag

import { useRef, useCallback, useState } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useSceneStore } from '../stores/scene'

interface DragState {
  isDragging: boolean
  draggedCargoId: string | null
  dragOffset: THREE.Vector3
  dragPlane: THREE.Plane
}

export function useCargoDrag() {
  const { camera, gl, scene } = useThree()
  const { updateCargoPosition, currentULD } = useSceneStore()

  const dragState = useRef<DragState>({
    isDragging: false,
    draggedCargoId: null,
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

  // 找到点击的货物
  const findIntersectedCargo = useCallback(
    (event: PointerEvent) => {
      getPointerPosition(event)
      raycaster.current.setFromCamera(pointer.current, camera)

      // 收集所有货物mesh
      const cargoMeshes: THREE.Object3D[] = []
      scene.traverse((obj) => {
        if (obj.userData.isCargo) {
          cargoMeshes.push(obj)
        }
      })

      const intersects = raycaster.current.intersectObjects(cargoMeshes, true)
      return intersects.length > 0 ? intersects[0] : null
    },
    [camera, scene, getPointerPosition]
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
      const planeNormal = new THREE.Vector3()
      camera.getWorldDirection(planeNormal)
      planeNormal.y = 0
      planeNormal.normalize()
      dragState.current.dragPlane.setFromNormalAndCoplanarPoint(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(0, cargo.position.y, 0)
      )

      // 计算交点
      const target = new THREE.Vector3()
      raycaster.current.ray.intersectPlane(dragState.current.dragPlane, target)

      if (target) {
        dragState.current.dragOffset.copy(target).sub(new THREE.Vector3(
          cargo.position.x,
          cargo.position.y,
          cargo.position.z
        ))
        dragState.current.isDragging = true
        dragState.current.draggedCargoId = cargoId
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

      if (target) {
        // 减去偏移量，得到新的位置
        const newPosition = target.clone().sub(dragState.current.dragOffset)

        // 限制在ULD范围内（简单限制）
        const { spec } = currentULD!
        const halfWidth = spec.dimensions.width / 200 // cm to m, half
        const halfLength = spec.dimensions.length / 200

        newPosition.x = Math.max(-halfWidth, Math.min(halfWidth, newPosition.x))
        newPosition.z = Math.max(-halfLength, Math.min(halfLength, newPosition.z))

        // 更新货物位置
        updateCargoPosition(dragState.current.draggedCargoId, {
          x: newPosition.x,
          y: Math.max(0, newPosition.y), // 防止穿地
          z: newPosition.z,
        })
      }
    },
    [camera, currentULD, getPointerPosition, updateCargoPosition]
  )

  // 结束拖拽
  const endDrag = useCallback(() => {
    if (dragState.current.isDragging) {
      dragState.current.isDragging = false
      dragState.current.draggedCargoId = null
      gl.domElement.style.cursor = 'auto'
    }
  }, [gl])

  return {
    startDrag,
    handleDrag,
    endDrag,
    isDragging: dragState.current.isDragging,
  }
}

export default useCargoDrag

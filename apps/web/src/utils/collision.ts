import type { Cargo3D } from '../stores/scene'

// 轴对齐包围盒 (AABB)
export interface BoundingBox {
  minX: number
  maxX: number
  minY: number
  maxY: number
  minZ: number
  maxZ: number
}

// 从货物数据计算包围盒
export function getCargoBoundingBox(
  position: { x: number; y: number; z: number },
  size: { width: number; height: number; length: number },
  rotation?: { x: number; y: number; z: number }
): BoundingBox {
  // 简化处理：假设货物都是轴对齐的（无旋转）
  // 如果考虑旋转，需要使用旋转矩阵计算

  const halfWidth = size.width / 200 // cm to m, half
  const halfHeight = size.height / 200
  const halfLength = size.length / 200

  return {
    minX: position.x - halfWidth,
    maxX: position.x + halfWidth,
    minY: position.y - halfHeight,
    maxY: position.y + halfHeight,
    minZ: position.z - halfLength,
    maxZ: position.z + halfLength,
  }
}

// AABB 碰撞检测
export function checkAABBCollision(a: BoundingBox, b: BoundingBox): boolean {
  return (
    a.minX < b.maxX &&
    a.maxX > b.minX &&
    a.minY < b.maxY &&
    a.maxY > b.minY &&
    a.minZ < b.maxZ &&
    a.maxZ > b.minZ
  )
}

// 检查货物是否与ULD边界冲突
export function checkULDBoundary(
  cargo: Cargo3D,
  uldDimensions: { width: number; length: number; height: number }
): { isValid: boolean; message?: string } {
  const box = getCargoBoundingBox(cargo.position, cargo)

  const uldWidth = uldDimensions.width / 100
  const uldLength = uldDimensions.length / 100
  const uldHeight = uldDimensions.height / 100

  // 检查是否超出边界
  if (box.minX < -uldWidth / 2) {
    return { isValid: false, message: '货物超出ULD左边界' }
  }
  if (box.maxX > uldWidth / 2) {
    return { isValid: false, message: '货物超出ULD右边界' }
  }
  if (box.minZ < -uldLength / 2) {
    return { isValid: false, message: '货物超出ULD前边界' }
  }
  if (box.maxZ > uldLength / 2) {
    return { isValid: false, message: '货物超出ULD后边界' }
  }
  if (box.minY < 0) {
    return { isValid: false, message: '货物不能穿透地板' }
  }
  if (box.maxY > uldHeight) {
    return { isValid: false, message: '货物超出ULD高度限制' }
  }

  return { isValid: true }
}

// 检查货物之间是否碰撞
export function checkCargoCollisions(
  cargoList: Cargo3D[],
  excludeCargoId?: string
): { hasCollision: boolean; collisions: Array<{ cargoA: string; cargoB: string; message: string }> } {
  const collisions: Array<{ cargoA: string; cargoB: string; message: string }> = []

  for (let i = 0; i < cargoList.length; i++) {
    const cargoA = cargoList[i]

    // 跳过排除的货物
    if (excludeCargoId && cargoA.id === excludeCargoId) continue

    const boxA = getCargoBoundingBox(cargoA.position, cargoA, cargoA.rotation)

    for (let j = i + 1; j < cargoList.length; j++) {
      const cargoB = cargoList[j]

      // 跳过排除的货物
      if (excludeCargoId && cargoB.id === excludeCargoId) continue

      const boxB = getCargoBoundingBox(cargoB.position, cargoB, cargoB.rotation)

      if (checkAABBCollision(boxA, boxB)) {
        collisions.push({
          cargoA: cargoA.id,
          cargoB: cargoB.id,
          message: `${cargoA.name} 与 ${cargoB.name} 发生碰撞`,
        })
      }
    }
  }

  return {
    hasCollision: collisions.length > 0,
    collisions,
  }
}

// 检查单个货物是否与现有货物碰撞
export function checkSingleCargoCollision(
  newCargo: Cargo3D,
  existingCargoList: Cargo3D[]
): { hasCollision: boolean; collidesWith: string[]; message?: string } {
  const newBox = getCargoBoundingBox(newCargo.position, newCargo, newCargo.rotation)
  const collidesWith: string[] = []

  for (const cargo of existingCargoList) {
    if (cargo.id === newCargo.id) continue

    const existingBox = getCargoBoundingBox(cargo.position, cargo, cargo.rotation)

    if (checkAABBCollision(newBox, existingBox)) {
      collidesWith.push(cargo.id)
    }
  }

  return {
    hasCollision: collidesWith.length > 0,
    collidesWith,
    message: collidesWith.length > 0 ? `与 ${collidesWith.length} 个货物发生碰撞` : undefined,
  }
}

// 计算碰撞重叠量
function getOverlap(a: BoundingBox, b: BoundingBox): { x: number; y: number; z: number } {
  return {
    x: Math.min(a.maxX - b.minX, b.maxX - a.minX),
    y: Math.min(a.maxY - b.minY, b.maxY - a.minY),
    z: Math.min(a.maxZ - b.minZ, b.maxZ - a.minZ),
  }
}

// 将货物推出碰撞位置
export function resolveCollision(
  position: { x: number; y: number; z: number },
  cargo: Cargo3D,
  existingCargoList: Cargo3D[]
): { x: number; y: number; z: number } {
  const GRID_SIZE = 0.01 // 1cm 增量

  let newPos = { ...position }
  let iterations = 0
  const maxIterations = 100

  while (iterations < maxIterations) {
    const newBox = getCargoBoundingBox(newPos, cargo)
    let hasCollision = false
    let minOverlap = Infinity
    let pushDir: 'x' | 'y' | 'z' | null = null
    let pushSign = 0

    for (const other of existingCargoList) {
      if (other.id === cargo.id) continue

      const otherBox = getCargoBoundingBox(other.position, other)

      if (checkAABBCollision(newBox, otherBox)) {
        hasCollision = true
        const overlap = getOverlap(newBox, otherBox)

        // 找到最小重叠轴
        if (overlap.x < minOverlap) {
          minOverlap = overlap.x
          // 判断推正还是负方向
          pushDir = 'x'
          pushSign = newPos.x > other.position.x ? 1 : -1
        }
        if (overlap.y < minOverlap) {
          minOverlap = overlap.y
          pushDir = 'y'
          pushSign = newPos.y > other.position.y ? 1 : -1
        }
        if (overlap.z < minOverlap) {
          minOverlap = overlap.z
          pushDir = 'z'
          pushSign = newPos.z > other.position.z ? 1 : -1
        }
      }
    }

    if (!hasCollision) break

    // 沿最小重叠轴方向推出
    if (pushDir) {
      if (pushDir === 'x') newPos.x += GRID_SIZE * pushSign
      else if (pushDir === 'y') newPos.y += GRID_SIZE * pushSign
      else if (pushDir === 'z') newPos.z += GRID_SIZE * pushSign
    }

    iterations++
  }

  return newPos
}

// 计算货物的底部支撑（用于堆叠检查）
export function getSupportingCargo(
  cargo: Cargo3D,
  cargoList: Cargo3D[]
): { hasSupport: boolean; supportedBy: string[]; supportArea: number } {
  const supportedBy: string[] = []
  let supportArea = 0

  const cargoBox = getCargoBoundingBox(cargo.position, cargo, cargo.rotation)

  // 查找在货物下方的货物
  for (const other of cargoList) {
    if (other.id === cargo.id) continue

    const otherBox = getCargoBoundingBox(other.position, other, other.rotation)

    // 检查是否在正下方
    const isBelow = otherBox.maxY <= cargoBox.minY + 0.001 // 允许微小误差
    const xOverlap = cargoBox.minX < otherBox.maxX && cargoBox.maxX > otherBox.minX
    const zOverlap = cargoBox.minZ < otherBox.maxZ && cargoBox.maxZ > otherBox.minZ

    if (isBelow && xOverlap && zOverlap) {
      supportedBy.push(other.id)
      // 计算支撑面积
      const overlapX = Math.min(cargoBox.maxX, otherBox.maxX) - Math.max(cargoBox.minX, otherBox.minX)
      const overlapZ = Math.min(cargoBox.maxZ, otherBox.maxZ) - Math.max(cargoBox.minZ, otherBox.minZ)
      supportArea += overlapX * overlapZ
    }
  }

  // 货物底面积
  const cargoBaseArea = (cargoBox.maxX - cargoBox.minX) * (cargoBox.maxZ - cargoBox.minZ)
  const supportRatio = supportArea / cargoBaseArea

  return {
    hasSupport: supportRatio > 0.1, // 至少10%的支撑
    supportedBy,
    supportArea,
  }
}

// 计算重心
export function calculateCenterOfGravity(cargoList: Cargo3D[]): {
  x: number
  y: number
  z: number
  totalWeight: number
} {
  if (cargoList.length === 0) {
    return { x: 0, y: 0, z: 0, totalWeight: 0 }
  }

  let totalWeight = 0
  let weightedX = 0
  let weightedY = 0
  let weightedZ = 0

  for (const cargo of cargoList) {
    totalWeight += cargo.weight
    weightedX += cargo.position.x * cargo.weight
    weightedY += cargo.position.y * cargo.weight
    weightedZ += cargo.position.z * cargo.weight
  }

  return {
    x: weightedX / totalWeight,
    y: weightedY / totalWeight,
    z: weightedZ / totalWeight,
    totalWeight,
  }
}

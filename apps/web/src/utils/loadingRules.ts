import type { Cargo3D } from '../stores/scene'
import type { ULDSpec } from '../lib/uld-data'
import { checkCargoCollisions, checkULDBoundary, calculateCenterOfGravity, getSupportingCargo } from './collision'

export interface LoadingValidationResult {
  isValid: boolean
  errors: string[]
  warnings: string[]
  stats: {
    totalWeight: number
    volumeUtilization: number
    centerOfGravity: { x: number; y: number; z: number }
    cargoCount: number
  }
}

// 货物类型限制规则
const CARGO_TYPE_RULES: Record<string, { stackable: boolean; maxStackHeight?: number; incompatibleWith?: string[] }> = {
  dangerous: {
    stackable: false,
    incompatibleWith: ['live_animal', 'pharma', 'perishable'],
  },
  live_animal: {
    stackable: false,
    incompatibleWith: ['dangerous'],
  },
  perishable: {
    stackable: true,
    maxStackHeight: 150, // cm
    incompatibleWith: ['dangerous'],
  },
  pharma: {
    stackable: true,
    maxStackHeight: 200,
    incompatibleWith: ['dangerous'],
  },
  fragile: {
    stackable: false,
  },
  valuable: {
    stackable: true,
    maxStackHeight: 100,
  },
}

export function validateLoading(
  cargoList: Cargo3D[],
  uldSpec: ULDSpec
): LoadingValidationResult {
  const errors: string[] = []
  const warnings: string[] = []

  // 1. 检查重量限制
  const totalWeight = cargoList.reduce((sum, c) => sum + c.weight, 0)
  const grossWeight = totalWeight + uldSpec.weight.tare

  if (grossWeight > uldSpec.weight.maxGross) {
    errors.push(`总重量 ${grossWeight.toFixed(1)}kg 超过 ULD 最大限重 ${uldSpec.weight.maxGross}kg`)
  } else if (grossWeight > uldSpec.weight.maxGross * 0.95) {
    warnings.push(`总重量接近限重 (${((grossWeight / uldSpec.weight.maxGross) * 100).toFixed(1)}%)`)
  }

  // 2. 检查碰撞
  const collisionResult = checkCargoCollisions(cargoList)
  if (collisionResult.hasCollision) {
    errors.push(...collisionResult.collisions.map((c) => c.message))
  }

  // 3. 检查ULD边界
  for (const cargo of cargoList) {
    const boundaryCheck = checkULDBoundary(cargo, uldSpec.dimensions)
    if (!boundaryCheck.isValid) {
      errors.push(`${cargo.name}: ${boundaryCheck.message}`)
    }
  }

  // 4. 检查堆叠规则
  for (const cargo of cargoList) {
    const rules = CARGO_TYPE_RULES[cargo.type]
    if (!rules) continue

    // 检查是否可堆叠
    if (!rules.stackable) {
      const support = getSupportingCargo(cargo, cargoList)
      if (support.hasSupport) {
        warnings.push(`${cargo.name} (${cargo.type}) 不应堆叠在其他货物上`)
      }
    }

    // 检查最大堆叠高度
    if (rules.maxStackHeight) {
      const support = getSupportingCargo(cargo, cargoList)
      if (support.hasSupport) {
        // 计算当前堆叠高度
        let currentHeight = cargo.height
        for (const supporterId of support.supportedBy) {
          const supporter = cargoList.find((c) => c.id === supporterId)
          if (supporter) {
            currentHeight += supporter.height
          }
        }
        if (currentHeight > rules.maxStackHeight) {
          errors.push(`${cargo.name} 堆叠高度 ${currentHeight}cm 超过类型限制 ${rules.maxStackHeight}cm`)
        }
      }
    }

    // 检查不兼容货物
    if (rules.incompatibleWith) {
      for (const other of cargoList) {
        if (other.id === cargo.id) continue
        if (rules.incompatibleWith.includes(other.type)) {
          // 计算距离
          const distance = Math.sqrt(
            Math.pow(cargo.position.x - other.position.x, 2) +
            Math.pow(cargo.position.z - other.position.z, 2)
          )
          if (distance < 0.5) { // 50cm 内
            warnings.push(`${cargo.name} (${cargo.type}) 与 ${other.name} (${other.type}) 距离过近`)
          }
        }
      }
    }
  }

  // 5. 重心检查
  const cog = calculateCenterOfGravity(cargoList)
  const uldWidthM = uldSpec.dimensions.width / 100
  const uldLengthM = uldSpec.dimensions.length / 100

  // 重心应位于ULD中心±20%范围内
  const cogLimitX = uldWidthM * 0.2
  const cogLimitZ = uldLengthM * 0.2

  if (Math.abs(cog.x) > cogLimitX) {
    warnings.push(`重心 X 轴偏移过大 (${cog.x.toFixed(3)}m)，建议调整货物分布`)
  }
  if (Math.abs(cog.z) > cogLimitZ) {
    warnings.push(`重心 Z 轴偏移过大 (${cog.z.toFixed(3)}m)，建议调整货物分布`)
  }

  // 6. 计算体积利用率
  const cargoVolume = cargoList.reduce((sum, c) => sum + (c.length * c.width * c.height) / 1000000, 0)
  const uldVolume = uldSpec.dimensions.volume / 1000000
  const volumeUtilization = (cargoVolume / uldVolume) * 100

  return {
    isValid: errors.length === 0,
    errors,
    warnings,
    stats: {
      totalWeight: grossWeight,
      volumeUtilization,
      centerOfGravity: cog,
      cargoCount: cargoList.length,
    },
  }
}

export default validateLoading

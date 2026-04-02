// 体积计算 (立方厘米)
export function calculateVolume(length: number, width: number, height: number): number {
  return length * width * height
}

// 体积利用率计算
export function calculateVolumeUtilization(
  cargoVolume: number,
  uldVolume: number
): number {
  if (uldVolume === 0) return 0
  return Math.round((cargoVolume / uldVolume) * 100 * 100) / 100
}

// 检查货物是否超过ULD尺寸限制
export function checkSizeConstraints(
  cargo: { length: number; width: number; height: number },
  uld: { length: number; width: number; height: number }
): { valid: boolean; message?: string } {
  if (cargo.length > uld.length || cargo.width > uld.width || cargo.height > uld.height) {
    return {
      valid: false,
      message: '货物尺寸超过ULD限制',
    }
  }
  return { valid: true }
}

// 检查重量限制
export function checkWeightConstraints(
  totalWeight: number,
  maxWeight: number
): { valid: boolean; message?: string } {
  if (totalWeight > maxWeight) {
    return {
      valid: false,
      message: `总重量 ${totalWeight}kg 超过最大限制 ${maxWeight}kg`,
    }
  }
  return { valid: true }
}

// 格式化尺寸显示
export function formatDimensions(length: number, width: number, height: number): string {
  return `${length} × ${width} × ${height} cm`
}

// 格式化重量显示
export function formatWeight(weight: number): string {
  return `${weight} kg`
}

// ULD (Unit Load Device) 集装器数据定义
// 数据来源：IATA标准ULD规格

export interface ULDDimension {
  length: number // cm
  width: number // cm
  height: number // cm
  volume: number // cubic cm
}

export interface ULDWeight {
  maxGross: number // kg 最大毛重
  tare: number // kg 自重
  maxPayload: number // kg 最大载重
}

export interface ULDSpec {
  code: string // IATA代码，如 PMC, AKE
  name: string // 中文名称
  type: 'pallet' | 'container' // 集装板 vs 集装箱
  category: 'lower' | 'main' | 'both' // 下货舱/主货舱/通用
  dimensions: ULDDimension
  weight: ULDWeight
  compatibleAircraft: string[] // 适用机型
  features: string[] // 特性描述
}

// 标准ULD规格数据
export const ULD_SPECS: Record<string, ULDSpec> = {
  PMC: {
    code: 'PMC',
    name: 'PMC 集装板 (P6P)',
    type: 'pallet',
    category: 'both',
    dimensions: {
      length: 318,
      width: 244,
      height: 163,
      volume: 12_600_000, // cm³
    },
    weight: {
      maxGross: 6800,
      tare: 120,
      maxPayload: 6680,
    },
    compatibleAircraft: ['B747', 'B777', 'A330', 'A340', 'A350'],
    features: ['最常用宽体客机货舱', '可与其他PMC/PAJ拼接'],
  },
  PAG: {
    code: 'PAG',
    name: 'PAG 集装板 (P1P)',
    type: 'pallet',
    category: 'main',
    dimensions: {
      length: 406,
      width: 244,
      height: 163,
      volume: 16_100_000,
    },
    weight: {
      maxGross: 11300,
      tare: 230,
      maxPayload: 11070,
    },
    compatibleAircraft: ['B747', 'B777F'],
    features: ['B747主货舱专用', '最大集装板'],
  },
  AKE: {
    code: 'AKE',
    name: 'AKE 集装箱 (LD3)',
    type: 'container',
    category: 'lower',
    dimensions: {
      length: 156,
      width: 153,
      height: 162,
      volume: 3_870_000,
    },
    weight: {
      maxGross: 1588,
      tare: 70,
      maxPayload: 1518,
    },
    compatibleAircraft: ['B747', 'B777', 'A330', 'A340', 'A350', 'B767'],
    features: ['下货舱标准箱', '可并排2个于B747下舱'],
  },
  AKN: {
    code: 'AKN',
    name: 'AKN 集装箱 (LD3V)',
    type: 'container',
    category: 'lower',
    dimensions: {
      length: 156,
      width: 153,
      height: 162,
      volume: 4_300_000,
    },
    weight: {
      maxGross: 1588,
      tare: 75,
      maxPayload: 1513,
    },
    compatibleAircraft: ['B747', 'B777', 'A330'],
    features: ['AKE变体', '略大容积'],
  },
  PAJ: {
    code: 'PAJ',
    name: 'PAJ 集装板 (PQP)',
    type: 'pallet',
    category: 'lower',
    dimensions: {
      length: 244,
      width: 244,
      height: 163,
      volume: 9_700_000,
    },
    weight: {
      maxGross: 6800,
      tare: 100,
      maxPayload: 6700,
    },
    compatibleAircraft: ['B747', 'B777', 'A330'],
    features: ['正方形集装板', '可与PMC拼接'],
  },
  FLA: {
    code: 'FLA',
    name: 'FLA 集装箱',
    type: 'container',
    category: 'lower',
    dimensions: {
      length: 318,
      width: 244,
      height: 163,
      volume: 12_600_000,
    },
    weight: {
      maxGross: 6800,
      tare: 350,
      maxPayload: 6450,
    },
    compatibleAircraft: ['B747', 'B777F'],
    features: ['主货舱集装箱', '带顶盖'],
  },
}

// 获取ULD列表（用于下拉选择）
export function getULDList(): { code: string; name: string }[] {
  return Object.values(ULD_SPECS).map((spec) => ({
    code: spec.code,
    name: `${spec.name} - ${spec.dimensions.length}×${spec.dimensions.width}×${spec.dimensions.height}cm`,
  }))
}

// 根据代码获取ULD规格
export function getULDSpec(code: string): ULDSpec | undefined {
  return ULD_SPECS[code]
}

// 将厘米转换为米（用于Three.js）
export function cmToM(cm: number): number {
  return cm / 100
}

// 获取ULD的Three.js尺寸
export function getULDThreeJSSize(code: string): { width: number; length: number; height: number } {
  const spec = getULDSpec(code)
  if (!spec) return { width: 3.18, length: 2.44, height: 1.63 }

  return {
    width: cmToM(spec.dimensions.width),
    length: cmToM(spec.dimensions.length),
    height: cmToM(spec.dimensions.height),
  }
}

// 货物类型定义
export const CARGO_TYPES = [
  { value: 'general', label: '普通货物', color: '#4ecdc4' },
  { value: 'dangerous', label: '危险品', color: '#ff6b6b' },
  { value: 'perishable', label: '鲜活易腐', color: '#ffeaa7' },
  { value: 'valuable', label: '贵重物品', color: '#fd79a8' },
  { value: 'live_animal', label: '活体动物', color: '#a29bfe' },
  { value: 'pharma', label: '医药制品', color: '#74b9ff' },
  { value: 'fragile', label: '易碎品', color: '#fab1a0' },
] as const

export type CargoType = (typeof CARGO_TYPES)[number]['value']

export function getCargoTypeColor(type: string): string {
  return CARGO_TYPES.find((t) => t.value === type)?.color || '#dfe6e9'
}

export function getCargoTypeLabel(type: string): string {
  return CARGO_TYPES.find((t) => t.value === type)?.label || '未知类型'
}

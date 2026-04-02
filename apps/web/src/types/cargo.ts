export interface Cargo {
  id: string
  name: string
  length: number
  width: number
  height: number
  weight: number
  type: string
  description?: string
  createdAt: string
  updatedAt?: string
}

export interface ULD {
  id: string
  type: string
  code: string
  length: number
  width: number
  height: number
  maxWeight: number
  tareWeight: number
  volume: number
}

export interface CargoPosition {
  cargoId: string
  x: number
  y: number
  z: number
  rotation: number
}

export interface LoadingPlan {
  id: string
  name: string
  uldId: string
  uldType: string
  positions: CargoPosition[]
  totalWeight: number
  volumeUtilization: number
  createdAt: string
  updatedAt?: string
}

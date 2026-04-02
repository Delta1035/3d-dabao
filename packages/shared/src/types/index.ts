// 货物相关类型
export interface Cargo {
  id: string
  name: string
  description?: string
  length: number // cm
  width: number // cm
  height: number // cm
  weight: number // kg
  type: string
  isActive: boolean
  createdAt: Date
  updatedAt?: Date
}

// ULD（集装器）类型
export interface ULD {
  id: string
  code: string // PMC, AKE, etc.
  name: string
  length: number // cm
  width: number // cm
  height: number // cm
  maxWeight: number // kg
  tareWeight: number // kg
  volume: number // cubic cm
  description?: string
}

// 货物在ULD中的位置
export interface CargoPosition {
  id: string
  cargoId: string
  planId: string
  x: number // cm from origin
  y: number // cm from origin
  z: number // cm from origin
  rotation: number // degrees
}

// 装载方案
export interface LoadingPlan {
  id: string
  name: string
  uldId: string
  uld?: ULD
  creatorId: string
  totalWeight: number
  volumeUtilization: number
  status: 'draft' | 'completed' | 'archived'
  positions: CargoPosition[]
  createdAt: Date
  updatedAt?: Date
}

// 用户类型
export interface User {
  id: string
  email: string
  name?: string
  role: 'USER' | 'ADMIN' | 'MANAGER'
  createdAt: Date
  updatedAt?: Date
}

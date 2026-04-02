// API 客户端
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api'

interface ApiResponse<T> {
  success: boolean
  data?: T
  message?: string
  error?: string
  pagination?: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${API_BASE_URL}${endpoint}`

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw new Error(error.message || `HTTP ${response.status}`)
  }

  return response.json()
}

// ULD API
export const uldApi = {
  getAll: () => fetchApi<ULDDb[]>('/uld'),
  getByCode: (code: string) => fetchApi<ULDDb>(`/uld/${code}`),
}

// 货物 API
export const cargoApi = {
  getAll: (params?: { page?: number; pageSize?: number; search?: string }) => {
    const query = new URLSearchParams()
    if (params?.page) query.set('page', String(params.page))
    if (params?.pageSize) query.set('pageSize', String(params.pageSize))
    if (params?.search) query.set('search', params.search)
    return fetchApi<{ items: CargoDb[]; pagination: any }>(`/cargo?${query}`)
  },
  getById: (id: string) => fetchApi<CargoDb>(`/cargo/${id}`),
  create: (data: CreateCargoInput) =>
    fetchApi<CargoDb>('/cargo', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<CreateCargoInput>) =>
    fetchApi<CargoDb>(`/cargo/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    fetchApi<void>(`/cargo/${id}`, {
      method: 'DELETE',
    }),
  import: (cargoList: CreateCargoInput[]) =>
    fetchApi<CargoDb[]>('/cargo/import', {
      method: 'POST',
      body: JSON.stringify({ cargoList }),
    }),
}

// 类型定义
export interface ULDDb {
  id: string
  code: string
  name: string
  length: number
  width: number
  height: number
  maxWeight: number
  tareWeight: number
  volume: number
  description?: string
}

export interface CargoDb {
  id: string
  name: string
  description?: string
  length: number
  width: number
  height: number
  weight: number
  type: string
  isActive: boolean
  createdAt: string
  updatedAt?: string
}

export interface CreateCargoInput {
  name: string
  description?: string
  length: number
  width: number
  height: number
  weight: number
  type?: string
}

// 装载方案 API
export const planApi = {
  getAll: () => fetchApi<LoadingPlanDb[]>('/plan'),
  getById: (id: string) => fetchApi<LoadingPlanDb>(`/plan/${id}`),
  create: (data: CreatePlanInput) =>
    fetchApi<LoadingPlanDb>('/plan', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  update: (id: string, data: Partial<CreatePlanInput>) =>
    fetchApi<LoadingPlanDb>(`/plan/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    fetchApi<void>(`/plan/${id}`, {
      method: 'DELETE',
    }),
  autoLoad: (id: string, algorithm?: string) =>
    fetchApi<LoadingPlanDb>(`/plan/${id}/auto-load`, {
      method: 'POST',
      body: JSON.stringify({ algorithm }),
    }),
}

export interface LoadingPlanDb {
  id: string
  name: string
  uldId: string
  creatorId: string
  totalWeight: number
  volumeUtilization: number
  status: 'draft' | 'completed' | 'archived'
  createdAt: string
  updatedAt?: string
}

export interface CreatePlanInput {
  name: string
  uldId: string
  positions?: CargoPosition[]
}

export interface CargoPosition {
  cargoId: string
  x: number
  y: number
  z: number
  rotation: number
}

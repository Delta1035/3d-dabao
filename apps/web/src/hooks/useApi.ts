import { useState, useCallback } from 'react'
import { cargoApi, uldApi, planApi, type CargoDb, type ULDDb } from '../lib/api'

interface UseApiState<T> {
  data: T | null
  loading: boolean
  error: string | null
}

// 获取ULD列表
export function useULDList() {
  const [state, setState] = useState<UseApiState<ULDDb[]>>({
    data: null,
    loading: false,
    error: null,
  })

  const fetchULDs = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const response = await uldApi.getAll()
      if (response.success && response.data) {
        setState({ data: response.data, loading: false, error: null })
      } else {
        setState({ data: null, loading: false, error: response.message || '获取失败' })
      }
    } catch (err) {
      setState({
        data: null,
        loading: false,
        error: err instanceof Error ? err.message : '未知错误',
      })
    }
  }, [])

  return { ...state, fetchULDs }
}

// 获取货物列表
export function useCargoList() {
  const [state, setState] = useState<UseApiState<{ items: CargoDb[]; total: number }>>({
    data: null,
    loading: false,
    error: null,
  })

  const fetchCargo = useCallback(async (params?: { page?: number; pageSize?: number; search?: string }) => {
    setState((prev) => ({ ...prev, loading: true, error: null }))
    try {
      const response = await cargoApi.getAll(params)
      if (response.success && response.data) {
        setState({
          data: { items: response.data.items, total: response.pagination?.total || 0 },
          loading: false,
          error: null,
        })
      } else {
        setState({ data: null, loading: false, error: response.message || '获取失败' })
      }
    } catch (err) {
      setState({
        data: null,
        loading: false,
        error: err instanceof Error ? err.message : '未知错误',
      })
    }
  }, [])

  return { ...state, fetchCargo }
}

// 创建货物
export function useCreateCargo() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const create = useCallback(async (data: Parameters<typeof cargoApi.create>[0]) => {
    setLoading(true)
    setError(null)
    try {
      const response = await cargoApi.create(data)
      setLoading(false)
      if (response.success) {
        return response.data
      } else {
        setError(response.message || '创建失败')
        return null
      }
    } catch (err) {
      setLoading(false)
      setError(err instanceof Error ? err.message : '未知错误')
      return null
    }
  }, [])

  return { create, loading, error }
}

// 删除货物
export function useDeleteCargo() {
  const [loading, setLoading] = useState(false)

  const remove = useCallback(async (id: string) => {
    setLoading(true)
    try {
      await cargoApi.delete(id)
      setLoading(false)
      return true
    } catch (err) {
      setLoading(false)
      return false
    }
  }, [])

  return { remove, loading }
}

// 批量导入货物
export function useImportCargo() {
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)

  const importCargo = useCallback(async (cargoList: Parameters<typeof cargoApi.import>[0]) => {
    setLoading(true)
    setProgress(0)
    try {
      const response = await cargoApi.import(cargoList)
      setLoading(false)
      setProgress(100)
      return response.success ? response.data : null
    } catch (err) {
      setLoading(false)
      return null
    }
  }, [])

  return { importCargo, loading, progress }
}

// 自动打板
export function useAutoLoad() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const autoLoad = useCallback(async (planId: string, algorithm?: string) => {
    setLoading(true)
    setError(null)
    try {
      const response = await planApi.autoLoad(planId, algorithm)
      setLoading(false)
      if (response.success) {
        return response.data
      } else {
        setError(response.message || '自动打板失败')
        return null
      }
    } catch (err) {
      setLoading(false)
      setError(err instanceof Error ? err.message : '未知错误')
      return null
    }
  }, [])

  return { autoLoad, loading, error }
}

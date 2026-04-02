import { create } from 'zustand'
import type { ULDSpec } from '../lib/uld-data'

// 货物在3D场景中的状态
export interface Cargo3D {
  id: string
  name: string
  length: number // cm
  width: number // cm
  height: number // cm
  weight: number // kg
  type: string
  color: string
  position: { x: number; y: number; z: number } // meters in Three.js
  rotation: { x: number; y: number; z: number } // radians
  isSelected: boolean
}

// ULD在场景中的状态
export interface ULDScene {
  id: string
  spec: ULDSpec
  loadedCargo: Cargo3D[]
  totalWeight: number
  volumeUtilization: number
}

interface SceneState {
  // 当前场景状态
  currentULD: ULDScene | null
  selectedCargoId: string | null
  hoveredCargoId: string | null

  // 相机状态
  cameraPosition: { x: number; y: number; z: number }
  cameraTarget: { x: number; y: number; z: number }

  // 操作模式
  mode: 'view' | 'select' | 'drag' | 'measure'
  toolMode: 'hand' | 'translate' | 'rotate' | 'scale' // 3D变换工具模式
  isEditing: boolean // 是否正在编辑（用于控制OrbitControls）
  showGrid: boolean
  showAxes: boolean
  showMeasurements: boolean

  // 编辑历史（用于撤销/重做）
  history: ULDScene[]
  historyIndex: number

  // Actions
  setCurrentULD: (uld: ULDScene | null) => void
  addCargo: (cargo: Cargo3D) => void
  updateCargoPosition: (cargoId: string, position: { x: number; y: number; z: number }) => void
  updateCargoRotation: (cargoId: string, rotation: { x: number; y: number; z: number }) => void
  removeCargo: (cargoId: string) => void
  selectCargo: (cargoId: string | null) => void
  hoverCargo: (cargoId: string | null) => void
  setMode: (mode: SceneState['mode']) => void
  setToolMode: (mode: SceneState['toolMode']) => void
  setIsEditing: (editing: boolean) => void
  toggleGrid: () => void
  toggleAxes: () => void
  toggleMeasurements: () => void
  setCameraPosition: (position: { x: number; y: number; z: number }) => void
  resetCamera: () => void

  // 历史操作
  saveToHistory: () => void
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
}

export const useSceneStore = create<SceneState>((set, get) => ({
  // 初始状态
  currentULD: null,
  selectedCargoId: null,
  hoveredCargoId: null,
  cameraPosition: { x: 5, y: 5, z: 5 },
  cameraTarget: { x: 0, y: 0, z: 0 },
  mode: 'view',
  toolMode: 'hand',
  isEditing: false,
  showGrid: true,
  showAxes: true,
  showMeasurements: false,
  history: [],
  historyIndex: -1,

  // Actions
  setCurrentULD: (uld) => set({ currentULD: uld }),

  addCargo: (cargo) => {
    const { currentULD } = get()
    if (!currentULD) return

    set({
      currentULD: {
        ...currentULD,
        loadedCargo: [...currentULD.loadedCargo, cargo],
      },
    })
    get().saveToHistory()
  },

  updateCargoPosition: (cargoId, position) => {
    const { currentULD } = get()
    if (!currentULD) return

    set({
      currentULD: {
        ...currentULD,
        loadedCargo: currentULD.loadedCargo.map((c) =>
          c.id === cargoId ? { ...c, position } : c
        ),
      },
    })
  },

  updateCargoRotation: (cargoId, rotation) => {
    const { currentULD } = get()
    if (!currentULD) return

    set({
      currentULD: {
        ...currentULD,
        loadedCargo: currentULD.loadedCargo.map((c) =>
          c.id === cargoId ? { ...c, rotation } : c
        ),
      },
    })
  },

  removeCargo: (cargoId) => {
    const { currentULD } = get()
    if (!currentULD) return

    set({
      currentULD: {
        ...currentULD,
        loadedCargo: currentULD.loadedCargo.filter((c) => c.id !== cargoId),
      },
      selectedCargoId: null,
    })
    get().saveToHistory()
  },

  selectCargo: (cargoId) => {
    const { currentULD } = get()
    if (!currentULD) return

    set({
      selectedCargoId: cargoId,
      currentULD: {
        ...currentULD,
        loadedCargo: currentULD.loadedCargo.map((c) => ({
          ...c,
          isSelected: c.id === cargoId,
        })),
      },
    })
  },

  hoverCargo: (cargoId) => set({ hoveredCargoId: cargoId }),

  setMode: (mode) => set({ mode }),
  setToolMode: (toolMode) => set({ toolMode }),
  setIsEditing: (isEditing) => set({ isEditing }),

  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
  toggleAxes: () => set((state) => ({ showAxes: !state.showAxes })),
  toggleMeasurements: () => set((state) => ({ showMeasurements: !state.showMeasurements })),

  setCameraPosition: (position) => set({ cameraPosition: position }),

  resetCamera: () =>
    set({
      cameraPosition: { x: 5, y: 5, z: 5 },
      cameraTarget: { x: 0, y: 0, z: 0 },
    }),

  // 历史操作
  saveToHistory: () => {
    const { currentULD, history, historyIndex } = get()
    if (!currentULD) return

    // 删除当前位置之后的历史
    const newHistory = history.slice(0, historyIndex + 1)
    newHistory.push(currentULD)

    // 限制历史记录长度
    if (newHistory.length > 50) {
      newHistory.shift()
    }

    set({
      history: newHistory,
      historyIndex: newHistory.length - 1,
    })
  },

  undo: () => {
    const { historyIndex, history } = get()
    if (historyIndex <= 0) return

    const newIndex = historyIndex - 1
    set({
      currentULD: history[newIndex],
      historyIndex: newIndex,
    })
  },

  redo: () => {
    const { historyIndex, history } = get()
    if (historyIndex >= history.length - 1) return

    const newIndex = historyIndex + 1
    set({
      currentULD: history[newIndex],
      historyIndex: newIndex,
    })
  },

  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,
}))

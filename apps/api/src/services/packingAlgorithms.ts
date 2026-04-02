/**
 * 三维装箱算法集合
 * 包含贪心算法、遗传算法等
 */

// 货物类型
interface Cargo {
  id: string
  width: number // cm
  height: number
  length: number
  weight: number
}

// 放置位置
interface Placement {
  cargoId: string
  x: number // cm from origin
  y: number
  z: number
  rotation: 0 | 90 | 180 | 270 // 旋转角度
}

// ULD 容器
interface Container {
  width: number
  height: number
  length: number
  maxWeight: number
}

// 装箱结果
interface PackingResult {
  placements: Placement[]
  totalWeight: number
  volumeUtilization: number
  unpackedCargo: string[] // 未装下的货物ID
}

// ==================== 贪心算法 ====================

/**
 * 贪心算法 - 按体积从大到小排序，使用角落放置策略
 */
export function greedyPacking(
  cargoList: Cargo[],
  container: Container
): PackingResult {
  // 按体积从大到小排序
  const sortedCargo = [...cargoList].sort((a, b) => {
    const volA = a.width * a.height * a.length
    const volB = b.width * b.height * b.length
    return volB - volA
  })

  const placements: Placement[] = []
  const unpackedCargo: string[] = []
  let totalWeight = 0
  let totalVolume = 0

  // 可用角落列表
  const corners: Array<{ x: number; y: number; z: number }> = [
    { x: 0, y: 0, z: 0 },
  ]

  for (const cargo of sortedCargo) {
    // 检查重量限制
    if (totalWeight + cargo.weight > container.maxWeight) {
      unpackedCargo.push(cargo.id)
      continue
    }

    let placed = false

    // 尝试所有角落
    for (const corner of corners) {
      // 尝试不同旋转
      const rotations = getRotations(cargo)

      for (const rotated of rotations) {
        if (canPlace(placements, rotated, corner, container)) {
          const placement: Placement = {
            cargoId: cargo.id,
            x: corner.x + rotated.width / 2,
            y: corner.y + rotated.height / 2,
            z: corner.z + rotated.length / 2,
            rotation: rotated.rotation,
          }

          placements.push(placement)
          totalWeight += cargo.weight
          totalVolume += cargo.width * cargo.height * cargo.length

          // 添加新角落
          addCorners(corners, corner, rotated)

          placed = true
          break
        }
      }

      if (placed) break
    }

    if (!placed) {
      unpackedCargo.push(cargo.id)
    }
  }

  const containerVolume = container.width * container.height * container.length

  return {
    placements,
    totalWeight,
    volumeUtilization: (totalVolume / containerVolume) * 100,
    unpackedCargo,
  }
}

// ==================== 遗传算法 ====================

interface Chromosome {
  gene: Array<{
    cargoId: string
    position: { x: number; y: number; z: number }
    rotation: number
  }>
  fitness: number
}

/**
 * 遗传算法 - 优化空间利用率
 */
export function geneticPacking(
  cargoList: Cargo[],
  container: Container,
  options: {
    populationSize?: number
    generations?: number
    mutationRate?: number
    crossoverRate?: number
  } = {}
): PackingResult {
  const {
    populationSize = 50,
    generations = 100,
    mutationRate = 0.1,
    crossoverRate = 0.8,
  } = options

  // 初始化种群
  let population = initializePopulation(cargoList, container, populationSize)

  // 进化
  for (let gen = 0; gen < generations; gen++) {
    // 评估适应度
    population.forEach((chromo) => {
      chromo.fitness = evaluateFitness(chromo, cargoList, container)
    })

    // 选择
    const selected = selection(population)

    // 交叉
    const offspring = crossover(selected, crossoverRate)

    // 变异
    mutate(offspring, mutationRate, container)

    // 更新种群
    population = [...selected, ...offspring].slice(0, populationSize)
  }

  // 返回最佳解
  population.forEach((chromo) => {
    chromo.fitness = evaluateFitness(chromo, cargoList, container)
  })

  const best = population.reduce((max, chromo) =>
    chromo.fitness > max.fitness ? chromo : max
  )

  return decodeChromosome(best, cargoList, container)
}

// ==================== 辅助函数 ====================

function getRotations(cargo: Cargo): Array<Cargo & { rotation: number }> {
  const rotations = []
  const dims = [cargo.width, cargo.height, cargo.length]

  // 生成所有可能的旋转（6种）
  const permutations = [
    [0, 1, 2], [0, 2, 1],
    [1, 0, 2], [1, 2, 0],
    [2, 0, 1], [2, 1, 0],
  ]

  for (const perm of permutations) {
    rotations.push({
      ...cargo,
      width: dims[perm[0]],
      height: dims[perm[1]],
      length: dims[perm[2]],
      rotation: getRotationAngle(perm),
    })
  }

  return rotations
}

function getRotationAngle(perm: number[]): number {
  // 简化：返回基本角度
  if (perm[0] === 0 && perm[1] === 1) return 0
  if (perm[0] === 2 && perm[1] === 1) return 90
  if (perm[0] === 0 && perm[1] === 2) return 0
  return 0
}

function canPlace(
  placements: Placement[],
  cargo: Cargo,
  corner: { x: number; y: number; z: number },
  container: Container
): boolean {
  // 检查边界
  if (
    corner.x + cargo.width > container.width ||
    corner.y + cargo.height > container.height ||
    corner.z + cargo.length > container.length
  ) {
    return false
  }

  // 检查碰撞
  for (const placement of placements) {
    // 简化的碰撞检测
    const pWidth = 100 // 假设货物尺寸
    const pHeight = 100
    const pLength = 100

    if (
      corner.x < placement.x + pWidth &&
      corner.x + cargo.width > placement.x &&
      corner.y < placement.y + pHeight &&
      corner.y + cargo.height > placement.y &&
      corner.z < placement.z + pLength &&
      corner.z + cargo.length > placement.z
    ) {
      return false
    }
  }

  return true
}

function addCorners(
  corners: Array<{ x: number; y: number; z: number }>,
  corner: { x: number; y: number; z: number },
  cargo: Cargo
): void {
  // 添加三个新的角落
  corners.push(
    { x: corner.x + cargo.width, y: corner.y, z: corner.z },
    { x: corner.x, y: corner.y + cargo.height, z: corner.z },
    { x: corner.x, y: corner.y, z: corner.z + cargo.length }
  )
}

// 遗传算法辅助函数
function initializePopulation(
  cargoList: Cargo[],
  container: Container,
  size: number
): Chromosome[] {
  return Array.from({ length: size }, () => ({
    gene: cargoList.map((cargo) => ({
      cargoId: cargo.id,
      position: {
        x: Math.random() * container.width,
        y: Math.random() * container.height,
        z: Math.random() * container.length,
      },
      rotation: [0, 90, 180, 270][Math.floor(Math.random() * 4)],
    })),
    fitness: 0,
  }))
}

function evaluateFitness(
  chromosome: Chromosome,
  cargoList: Cargo[],
  container: Container
): number {
  let volume = 0
  let validPlacements = 0

  for (const gene of chromosome.gene) {
    const cargo = cargoList.find((c) => c.id === gene.cargoId)
    if (!cargo) continue

    // 检查有效性
    if (
      gene.position.x + cargo.width <= container.width &&
      gene.position.y + cargo.height <= container.height &&
      gene.position.z + cargo.length <= container.length
    ) {
      volume += cargo.width * cargo.height * cargo.length
      validPlacements++
    }
  }

  return volume + validPlacements * 1000
}

function selection(population: Chromosome[]): Chromosome[] {
  // 锦标赛选择
  const selected: Chromosome[] = []
  const tournamentSize = 3

  for (let i = 0; i < population.length / 2; i++) {
    const tournament = []
    for (let j = 0; j < tournamentSize; j++) {
      tournament.push(population[Math.floor(Math.random() * population.length)])
    }

    const winner = tournament.reduce((max, chromo) =>
      chromo.fitness > max.fitness ? chromo : max
    )

    selected.push({ ...winner })
  }

  return selected
}

function crossover(parents: Chromosome[], rate: number): Chromosome[] {
  const offspring: Chromosome[] = []

  for (let i = 0; i < parents.length - 1; i += 2) {
    if (Math.random() < rate) {
      const point = Math.floor(Math.random() * parents[i].gene.length)

      offspring.push({
        gene: [
          ...parents[i].gene.slice(0, point),
          ...parents[i + 1].gene.slice(point),
        ],
        fitness: 0,
      })

      offspring.push({
        gene: [
          ...parents[i + 1].gene.slice(0, point),
          ...parents[i].gene.slice(point),
        ],
        fitness: 0,
      })
    }
  }

  return offspring
}

function mutate(population: Chromosome[], rate: number, container: Container): void {
  for (const chromo of population) {
    if (Math.random() < rate) {
      const idx = Math.floor(Math.random() * chromo.gene.length)
      chromo.gene[idx].position = {
        x: Math.random() * container.width,
        y: Math.random() * container.height,
        z: Math.random() * container.length,
      }
    }
  }
}

function decodeChromosome(
  chromosome: Chromosome,
  cargoList: Cargo[],
  container: Container
): PackingResult {
  const placements: Placement[] = []
  const unpackedCargo: string[] = []
  let totalWeight = 0
  let totalVolume = 0

  for (const gene of chromosome.gene) {
    const cargo = cargoList.find((c) => c.id === gene.cargoId)
    if (!cargo) continue

    // 验证位置有效性
    if (
      gene.position.x + cargo.width <= container.width &&
      gene.position.y + cargo.height <= container.height &&
      gene.position.z + cargo.length <= container.length
    ) {
      placements.push({
        cargoId: gene.cargoId,
        x: gene.position.x + cargo.width / 2,
        y: gene.position.y + cargo.height / 2,
        z: gene.position.z + cargo.length / 2,
        rotation: gene.rotation as 0 | 90 | 180 | 270,
      })

      totalWeight += cargo.weight
      totalVolume += cargo.width * cargo.height * cargo.length
    } else {
      unpackedCargo.push(gene.cargoId)
    }
  }

  const containerVolume = container.width * container.height * container.length

  return {
    placements,
    totalWeight,
    volumeUtilization: (totalVolume / containerVolume) * 100,
    unpackedCargo,
  }
}

export default { greedyPacking, geneticPacking }

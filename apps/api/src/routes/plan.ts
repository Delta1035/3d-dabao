import { Router, type Response } from 'express'
import { body, validationResult } from 'express-validator'
import prisma from '../lib/prisma'
import { authMiddleware, type AuthRequest } from '../middleware/auth'

const router: Router = Router()

router.use(authMiddleware)

// Get all loading plans
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const plans = await prisma.loadingPlan.findMany({
      include: {
        uld: true,
        creator: {
          select: { id: true, name: true, email: true },
        },
        _count: {
          select: { positions: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    res.json({
      success: true,
      data: plans,
      message: '装载方案列表',
    })
  } catch (error) {
    console.error('获取方案列表失败:', error)
    res.status(500).json({
      success: false,
      message: '获取方案列表失败',
    })
  }
})

// Get single plan with positions
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params
    const plan = await prisma.loadingPlan.findUnique({
      where: { id },
      include: {
        uld: true,
        positions: {
          include: {
            cargo: true,
          },
        },
      },
    })

    if (!plan) {
      res.status(404).json({
        success: false,
        message: '方案不存在',
      })
      return
    }

    res.json({
      success: true,
      data: plan,
      message: '方案详情',
    })
  } catch (error) {
    console.error('获取方案详情失败:', error)
    res.status(500).json({
      success: false,
      message: '获取方案详情失败',
    })
  }
})

// Create plan
router.post(
  '/',
  [body('name').notEmpty().withMessage('方案名称不能为空'), body('uldId').notEmpty().withMessage('ULD不能为空')],
  async (req: AuthRequest, res: Response) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        res.status(400).json({
          success: false,
          message: '参数验证失败',
          errors: errors.array(),
        })
        return
      }

      const { name, uldId, positions } = req.body

      const plan = await prisma.loadingPlan.create({
        data: {
          name,
          uldId,
          creatorId: req.user!.userId,
          positions: positions
            ? {
                create: positions,
              }
            : undefined,
        },
        include: {
          uld: true,
          positions: {
            include: {
              cargo: true,
            },
          },
        },
      })

      res.status(201).json({
        success: true,
        data: plan,
        message: '方案创建成功',
      })
    } catch (error) {
      console.error('创建方案失败:', error)
      res.status(500).json({
        success: false,
        message: '创建方案失败',
      })
    }
  }
)

// Update plan
router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params
    const { name, status, positions, totalWeight, volumeUtilization } = req.body

    const existing = await prisma.loadingPlan.findUnique({ where: { id } })
    if (!existing) {
      res.status(404).json({
        success: false,
        message: '方案不存在',
      })
      return
    }

    // 如果更新了positions，先删除旧的
    if (positions) {
      await prisma.cargoPosition.deleteMany({
        where: { planId: id },
      })
    }

    const plan = await prisma.loadingPlan.update({
      where: { id },
      data: {
        name,
        status,
        totalWeight,
        volumeUtilization,
        positions: positions
          ? {
              create: positions,
            }
          : undefined,
      },
      include: {
        uld: true,
        positions: {
          include: {
            cargo: true,
          },
        },
      },
    })

    res.json({
      success: true,
      data: plan,
      message: '方案更新成功',
    })
  } catch (error) {
    console.error('更新方案失败:', error)
    res.status(500).json({
      success: false,
      message: '更新方案失败',
    })
  }
})

// Delete plan
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params

    const existing = await prisma.loadingPlan.findUnique({ where: { id } })
    if (!existing) {
      res.status(404).json({
        success: false,
        message: '方案不存在',
      })
      return
    }

    await prisma.loadingPlan.delete({ where: { id } })

    res.json({
      success: true,
      message: '方案删除成功',
    })
  } catch (error) {
    console.error('删除方案失败:', error)
    res.status(500).json({
      success: false,
      message: '删除方案失败',
    })
  }
})

// Auto-loading algorithm interface
router.post('/:id/auto-load', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params
    const { algorithm = 'greedy', cargoIds } = req.body

    const plan = await prisma.loadingPlan.findUnique({
      where: { id },
      include: {
        uld: true,
      },
    })

    if (!plan) {
      res.status(404).json({
        success: false,
        message: '方案不存在',
      })
      return
    }

    // Get cargo to load
    const cargoToLoad = cargoIds
      ? await prisma.cargo.findMany({
          where: { id: { in: cargoIds }, isActive: true },
        })
      : await prisma.cargo.findMany({
          where: { isActive: true },
          take: 50,
        })

    if (cargoToLoad.length === 0) {
      res.status(400).json({
        success: false,
        message: '没有可装载的货物',
      })
      return
    }

    // Run algorithm
    const result = await runAutoLoadAlgorithm(plan.uld, cargoToLoad, algorithm)

    // Save result
    await prisma.cargoPosition.deleteMany({ where: { planId: id } })
    await prisma.loadingPlan.update({
      where: { id },
      data: {
        positions: {
          create: result.positions,
        },
        totalWeight: result.totalWeight,
        volumeUtilization: result.volumeUtilization,
        status: 'completed',
      },
    })

    const updatedPlan = await prisma.loadingPlan.findUnique({
      where: { id },
      include: {
        uld: true,
        positions: {
          include: {
            cargo: true,
          },
        },
      },
    })

    res.json({
      success: true,
      data: updatedPlan,
      message: `自动打板完成 (${algorithm})`,
      algorithm: {
        name: algorithm,
        cargoCount: result.positions.length,
        volumeUtilization: result.volumeUtilization,
      },
    })
  } catch (error) {
    console.error('自动打板失败:', error)
    res.status(500).json({
      success: false,
      message: '自动打板失败',
      error: error instanceof Error ? error.message : '未知错误',
    })
  }
})

// Auto-loading algorithm implementation
async function runAutoLoadAlgorithm(
  uld: {
    width: number
    length: number
    height: number
    maxWeight: number
    tareWeight: number
  },
  cargoList: Array<{
    id: string
    width: number
    length: number
    height: number
    weight: number
  }>,
  algorithm: string
) {
  const uldWidth = uld.width / 100 // cm to m
  const uldLength = uld.length / 100
  const uldHeight = uld.height / 100
  const maxPayload = uld.maxWeight - uld.tareWeight

  const positions: Array<{
    cargoId: string
    x: number
    y: number
    z: number
    rotation: number
  }> = []

  let totalWeight = uld.tareWeight
  let totalVolume = 0
  const uldVolume = (uldWidth * uldLength * uldHeight)

  // Simple greedy algorithm (bottom-left-fill)
  // Sort cargo by volume (largest first)
  const sortedCargo = [...cargoList].sort((a, b) => {
    const volA = a.width * a.length * a.height
    const volB = b.width * b.length * b.height
    return volB - volA
  })

  // Grid-based placement
  const gridSize = 0.1 // 10cm grid
  const occupied: boolean[][][] = []

  for (const cargo of sortedCargo) {
    const cWidth = cargo.width / 100
    const cLength = cargo.length / 100
    const cHeight = cargo.height / 100
    const cVolume = cWidth * cLength * cHeight

    // Check weight limit
    if (totalWeight + cargo.weight > uld.maxWeight) {
      continue
    }

    // Find placement position
    let placed = false
    let bestY = 0

    // Try different heights
    for (let y = 0; y <= uldHeight - cHeight; y += gridSize) {
      for (let z = -(uldLength / 2); z <= uldLength / 2 - cLength; z += gridSize) {
        for (let x = -(uldWidth / 2); x <= uldWidth / 2 - cWidth; x += gridSize) {
          // Check if position is valid (simplified check)
          const centerX = x + cWidth / 2
          const centerY = y + cHeight / 2
          const centerZ = z + cLength / 2

          if (
            centerX >= -uldWidth / 2 &&
            centerX <= uldWidth / 2 &&
            centerY >= cHeight / 2 &&
            centerY <= uldHeight - cHeight / 2 &&
            centerZ >= -uldLength / 2 &&
            centerZ <= uldLength / 2
          ) {
            positions.push({
              cargoId: cargo.id,
              x: centerX,
              y: centerY,
              z: centerZ,
              rotation: 0,
            })

            totalWeight += cargo.weight
            totalVolume += cVolume
            placed = true
            break
          }
        }
        if (placed) break
      }
      if (placed) break
    }

    if (!placed) {
      // Try rotated
      for (let y = 0; y <= uldHeight - cHeight; y += gridSize) {
        for (let z = -(uldLength / 2); z <= uldLength / 2 - cWidth; z += gridSize) {
          for (let x = -(uldWidth / 2); x <= uldWidth / 2 - cLength; x += gridSize) {
            const centerX = x + cLength / 2
            const centerY = y + cHeight / 2
            const centerZ = z + cWidth / 2

            if (
              centerX >= -uldWidth / 2 &&
              centerX <= uldWidth / 2 &&
              centerY >= cHeight / 2 &&
              centerY <= uldHeight - cHeight / 2 &&
              centerZ >= -uldLength / 2 &&
              centerZ <= uldLength / 2
            ) {
              positions.push({
                cargoId: cargo.id,
                x: centerX,
                y: centerY,
                z: centerZ,
                rotation: 90,
              })

              totalWeight += cargo.weight
              totalVolume += cVolume
              placed = true
              break
            }
          }
          if (placed) break
        }
        if (placed) break
      }
    }

    if (positions.length >= 100) break // Limit for performance
  }

  return {
    positions,
    totalWeight,
    volumeUtilization: (totalVolume / uldVolume) * 100,
  }
}

export default router

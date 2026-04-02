import { Router, type Request, type Response } from 'express'
import { body, validationResult } from 'express-validator'
import prisma from '../lib/prisma'
import { authMiddleware, type AuthRequest } from '../middleware/auth'

const router: Router = Router()

// Apply auth middleware to all routes
router.use(authMiddleware)

// Get all cargo with pagination
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1
    const pageSize = parseInt(req.query.pageSize as string) || 10
    const search = (req.query.search as string) || ''

    const where = search
      ? {
          OR: [
            { name: { contains: search, mode: 'insensitive' as const } },
            { description: { contains: search, mode: 'insensitive' as const } },
          ],
          isActive: true,
        }
      : { isActive: true }

    const [cargo, total] = await Promise.all([
      prisma.cargo.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.cargo.count({ where }),
    ])

    res.json({
      success: true,
      data: cargo,
      pagination: {
        page,
        pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
      message: '货物列表',
    })
  } catch (error) {
    console.error('获取货物列表失败:', error)
    res.status(500).json({
      success: false,
      message: '获取货物列表失败',
      error: error instanceof Error ? error.message : '未知错误',
    })
  }
})

// Get single cargo
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params
    const cargo = await prisma.cargo.findUnique({
      where: { id },
    })

    if (!cargo) {
      res.status(404).json({
        success: false,
        message: '货物不存在',
      })
      return
    }

    res.json({
      success: true,
      data: cargo,
      message: '货物详情',
    })
  } catch (error) {
    console.error('获取货物详情失败:', error)
    res.status(500).json({
      success: false,
      message: '获取货物详情失败',
      error: error instanceof Error ? error.message : '未知错误',
    })
  }
})

// Create cargo
router.post(
  '/',
  [
    body('name').notEmpty().withMessage('货物名称不能为空'),
    body('length').isFloat({ min: 0.1 }).withMessage('长度必须大于0'),
    body('width').isFloat({ min: 0.1 }).withMessage('宽度必须大于0'),
    body('height').isFloat({ min: 0.1 }).withMessage('高度必须大于0'),
    body('weight').isFloat({ min: 0.1 }).withMessage('重量必须大于0'),
  ],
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

      const cargo = await prisma.cargo.create({
        data: req.body,
      })

      res.status(201).json({
        success: true,
        data: cargo,
        message: '货物创建成功',
      })
    } catch (error) {
      console.error('创建货物失败:', error)
      res.status(500).json({
        success: false,
        message: '创建货物失败',
        error: error instanceof Error ? error.message : '未知错误',
      })
    }
  }
)

// Update cargo
router.put('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params

    const existing = await prisma.cargo.findUnique({ where: { id } })
    if (!existing) {
      res.status(404).json({
        success: false,
        message: '货物不存在',
      })
      return
    }

    const cargo = await prisma.cargo.update({
      where: { id },
      data: req.body,
    })

    res.json({
      success: true,
      data: cargo,
      message: '货物更新成功',
    })
  } catch (error) {
    console.error('更新货物失败:', error)
    res.status(500).json({
      success: false,
      message: '更新货物失败',
      error: error instanceof Error ? error.message : '未知错误',
    })
  }
})

// Delete cargo (soft delete)
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params

    const existing = await prisma.cargo.findUnique({ where: { id } })
    if (!existing) {
      res.status(404).json({
        success: false,
        message: '货物不存在',
      })
      return
    }

    await prisma.cargo.update({
      where: { id },
      data: { isActive: false },
    })

    res.json({
      success: true,
      message: '货物删除成功',
    })
  } catch (error) {
    console.error('删除货物失败:', error)
    res.status(500).json({
      success: false,
      message: '删除货物失败',
      error: error instanceof Error ? error.message : '未知错误',
    })
  }
})

// Batch import cargo
router.post('/import', async (req: AuthRequest, res: Response) => {
  try {
    const { cargoList } = req.body

    if (!Array.isArray(cargoList) || cargoList.length === 0) {
      res.status(400).json({
        success: false,
        message: '请提供货物列表',
      })
      return
    }

    const created = await prisma.$transaction(
      cargoList.map((cargo) =>
        prisma.cargo.create({
          data: cargo,
        })
      )
    )

    res.status(201).json({
      success: true,
      data: created,
      message: `成功导入 ${created.length} 条货物数据`,
    })
  } catch (error) {
    console.error('批量导入失败:', error)
    res.status(500).json({
      success: false,
      message: '批量导入失败',
      error: error instanceof Error ? error.message : '未知错误',
    })
  }
})

export default router

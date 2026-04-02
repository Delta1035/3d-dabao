import { Router, type Response } from 'express'
import prisma from '../lib/prisma'
import type { AuthRequest } from '../middleware/auth'

const router: Router = Router()

// Get all ULD types
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const ulds = await prisma.uLD.findMany({
      orderBy: { code: 'asc' },
    })

    res.json({
      success: true,
      data: ulds,
      message: 'ULD类型列表',
    })
  } catch (error) {
    console.error('获取ULD列表失败:', error)
    res.status(500).json({
      success: false,
      message: '获取ULD列表失败',
      error: error instanceof Error ? error.message : '未知错误',
    })
  }
})

// Get single ULD by code
router.get('/:code', async (req: AuthRequest, res: Response) => {
  try {
    const { code } = req.params
    const uld = await prisma.uLD.findUnique({
      where: { code: code.toUpperCase() },
    })

    if (!uld) {
      res.status(404).json({
        success: false,
        message: 'ULD类型不存在',
      })
      return
    }

    res.json({
      success: true,
      data: uld,
      message: 'ULD详情',
    })
  } catch (error) {
    console.error('获取ULD详情失败:', error)
    res.status(500).json({
      success: false,
      message: '获取ULD详情失败',
      error: error instanceof Error ? error.message : '未知错误',
    })
  }
})

export default router

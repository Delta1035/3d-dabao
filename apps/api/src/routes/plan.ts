import { Router } from 'express'

const router = Router()

// Get all loading plans
router.get('/', (req, res) => {
  res.json({
    success: true,
    data: [],
    message: '装载方案列表',
  })
})

// Get single plan
router.get('/:id', (req, res) => {
  res.json({
    success: true,
    data: null,
    message: '装载方案详情',
  })
})

// Create plan
router.post('/', (req, res) => {
  res.json({
    success: true,
    data: null,
    message: '创建装载方案',
  })
})

// Update plan
router.put('/:id', (req, res) => {
  res.json({
    success: true,
    data: null,
    message: '更新装载方案',
  })
})

// Delete plan
router.delete('/:id', (req, res) => {
  res.json({
    success: true,
    message: '删除装载方案',
  })
})

// Run auto-loading algorithm
router.post('/:id/auto-load', (req, res) => {
  res.json({
    success: true,
    data: null,
    message: '自动打板算法开发中',
  })
})

export default router

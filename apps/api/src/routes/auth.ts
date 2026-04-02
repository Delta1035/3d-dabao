import { Router } from 'express'

const router = Router()

router.post('/login', (req, res) => {
  res.json({
    success: true,
    message: '登录功能开发中',
    data: null,
  })
})

router.post('/register', (req, res) => {
  res.json({
    success: true,
    message: '注册功能开发中',
    data: null,
  })
})

router.post('/refresh', (req, res) => {
  res.json({
    success: true,
    message: 'Token刷新功能开发中',
    data: null,
  })
})

export default router

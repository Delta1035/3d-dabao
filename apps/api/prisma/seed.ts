import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// 标准ULD规格数据（单位：厘米、千克）
const uldData = [
  {
    code: 'PMC',
    name: 'PMC 集装板 (P6P)',
    length: 318,
    width: 244,
    height: 163,
    maxWeight: 6800,
    tareWeight: 120,
    volume: 12600000,
    description: '最常用宽体客机货舱集装板',
  },
  {
    code: 'PAG',
    name: 'PAG 集装板 (P1P)',
    length: 406,
    width: 244,
    height: 163,
    maxWeight: 11300,
    tareWeight: 230,
    volume: 16100000,
    description: 'B747主货舱专用最大集装板',
  },
  {
    code: 'AKE',
    name: 'AKE 集装箱 (LD3)',
    length: 156,
    width: 153,
    height: 162,
    maxWeight: 1588,
    tareWeight: 70,
    volume: 3870000,
    description: '下货舱标准集装箱',
  },
  {
    code: 'AKN',
    name: 'AKN 集装箱 (LD3V)',
    length: 156,
    width: 153,
    height: 162,
    maxWeight: 1588,
    tareWeight: 75,
    volume: 4300000,
    description: 'AKE变体，略大容积',
  },
  {
    code: 'PAJ',
    name: 'PAJ 集装板 (PQP)',
    length: 244,
    width: 244,
    height: 163,
    maxWeight: 6800,
    tareWeight: 100,
    volume: 9700000,
    description: '正方形集装板',
  },
  {
    code: 'FLA',
    name: 'FLA 集装箱',
    length: 318,
    width: 244,
    height: 163,
    maxWeight: 6800,
    tareWeight: 350,
    volume: 12600000,
    description: '主货舱带顶盖集装箱',
  },
]

async function main() {
  console.log('开始初始化数据库数据...')

  // 清空现有ULD数据
  await prisma.uLD.deleteMany()
  console.log('已清空现有ULD数据')

  // 插入ULD数据
  for (const uld of uldData) {
    await prisma.uLD.create({
      data: uld,
    })
    console.log(`已创建ULD: ${uld.code} - ${uld.name}`)
  }

  // 创建测试用户
  const testUser = await prisma.user.upsert({
    where: { email: 'test@aircargo.com' },
    update: {},
    create: {
      email: 'test@aircargo.com',
      name: '测试用户',
      password: '$2a$10$YourHashedPasswordHere', // 实际使用时需要正确哈希
      role: 'ADMIN',
    },
  })
  console.log(`已创建测试用户: ${testUser.email}`)

  // 创建示例货物
  const sampleCargo = await prisma.cargo.create({
    data: {
      name: '示例货物-001',
      description: '这是一个示例货物记录',
      length: 100,
      width: 80,
      height: 60,
      weight: 25,
      type: 'general',
    },
  })
  console.log(`已创建示例货物: ${sampleCargo.name}`)

  console.log('数据库初始化完成！')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })

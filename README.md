# AirCargo 3D Planner - 航空3D打板系统

Web版3D航空打板工具，用于可视化ULD（集装器）装载规划。

## 技术栈

- **前端**: React 18 + TypeScript + Three.js + React Three Fiber + Ant Design
- **后端**: Node.js + Express + Prisma + SQLite
- **算法服务**: Python + FastAPI (待实现)

## 快速开始

### 环境要求

- Node.js >= 20.0.0
- pnpm >= 8.0.0

### 安装依赖

```bash
# 安装 pnpm (如果尚未安装)
npm install -g pnpm

# 安装项目依赖
pnpm install
```

### 启动开发环境

```bash
# 1. 初始化数据库
pnpm db:generate
pnpm db:migrate
pnpm db:seed

# 2. 启动开发服务器
pnpm dev
```

开发服务器启动后：
- 前端: http://localhost:3000
- 后端: http://localhost:4000
- Prisma Studio: http://localhost:5555

### 常用命令

```bash
# 开发模式
pnpm dev              # 启动所有服务
pnpm --filter web dev # 只启动前端
pnpm --filter api dev # 只启动后端

# 数据库操作
pnpm db:generate      # 生成 Prisma Client
pnpm db:migrate       # 运行数据库迁移
pnpm db:seed          # 填充初始数据
pnpm db:studio        # 打开 Prisma Studio

# 代码检查
pnpm lint             # 运行 ESLint
pnpm typecheck        # 运行 TypeScript 类型检查

# 构建
pnpm build            # 构建所有项目
```

## 项目结构

```
.
├── apps/
│   ├── web/           # React 前端应用
│   └── api/           # Express 后端 API
├── packages/
│   ├── shared/        # 共享类型和工具
│   └── ui/            # 共享 UI 组件
└── package.json       # 根目录配置
```

## 开发计划

详见 [DEVELOPMENT_PLAN.md](./DEVELOPMENT_PLAN.md)

## 许可证

MIT

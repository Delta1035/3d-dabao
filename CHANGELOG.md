# Changelog

## [0.1.0] - 2026-04-02

### Features

#### 3D Visualization
- Three.js + React Three Fiber 3D scene rendering
- Support 6 ULD types (PMC, AKE, PAG, AKN, PAJ, FLA)
- Interactive camera controls (orbit, zoom, pan)
- Grid and axes helpers

#### Cargo Management
- Add/remove cargo in 3D scene
- Drag and drop with real-time preview
- Collision detection with visual feedback
- Grid snap (5cm precision)
- Selection and hover effects

#### Auto-loading Algorithm
- Greedy algorithm (fast placement)
- Genetic algorithm (optimization)
- Backend API for algorithm execution
- Volume utilization calculation

#### Import/Export
- Excel import with preview
- PDF report generation
- Excel export
- 3D scene screenshot

#### Data Management
- ULD specifications database
- Cargo CRUD operations
- Loading plan save/load
- SQLite database with Prisma

### Tech Stack
- Frontend: React 18 + TypeScript + Three.js + Ant Design
- Backend: Node.js + Express + Prisma + SQLite
- Testing: Playwright E2E
- Deployment: Docker + Docker Compose

## Roadmap

### [0.2.0] - Planned
- User authentication and authorization
- Multi-user collaboration
- Advanced algorithm (simulated annealing)
- Mobile responsive design
- Cloud deployment (AWS/Azure)

### [0.3.0] - Planned
- AI-powered loading optimization
- Real-time websocket updates
- Analytics dashboard
- API rate limiting and caching

## Commit History

- `135fea9` - Week 4: Drag visualization, algorithms, and export
- `0ef1504` - fix: 3D Canvas visibility
- `e76ea22` - chore: update gitignore for playwright
- `9e768be` - Week 3: 3D editor enhancements and auto-loading
- `319fb3b` - Initial commit

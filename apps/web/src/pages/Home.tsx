import { Card, Row, Col, Statistic, Button } from 'antd'
import { Link } from 'react-router-dom'
import {
  ContainerOutlined,
  AppstoreOutlined,
  FileExcelOutlined,
} from '@ant-design/icons'

function HomePage() {
  return (
    <div>
      <h1 style={{ marginBottom: 24 }}>航空3D打板系统</h1>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={8}>
          <Card>
            <Statistic title="货物总数" value={1234} />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic title="装载方案" value={56} />
          </Card>
        </Col>
        <Col span={8}>
          <Card>
            <Statistic title="本月打板" value={128} />
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={8}>
          <Card
            title="货物管理"
            extra={<ContainerOutlined />}
            actions={[
              <Link to="/cargo"><Button type="link">进入管理</Button></Link>
            ]}
          >
            <p>管理货物数据，支持Excel批量导入导出</p>
          </Card>
        </Col>
        <Col span={8}>
          <Card
            title="3D编辑器"
            extra={<AppstoreOutlined />}
            actions={[
              <Link to="/editor"><Button type="primary">开始打板</Button></Link>
            ]}
          >
            <p>可视化3D装载规划，拖拽操作，智能算法辅助</p>
          </Card>
        </Col>
        <Col span={8}>
          <Card
            title="快速导入"
            extra={<FileExcelOutlined />}
            actions={[
              <Button type="link">下载模板</Button>
            ]}
          >
            <p>使用标准Excel模板快速导入货物数据</p>
          </Card>
        </Col>
      </Row>
    </div>
  )
}

export default HomePage

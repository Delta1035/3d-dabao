import { Layout, Menu, Button } from 'antd'
import { Link, useLocation } from 'react-router-dom'
import {
  HomeOutlined,
  AppstoreOutlined,
  ContainerOutlined,
} from '@ant-design/icons'
import type { ReactNode } from 'react'

const { Header } = Layout

interface MainLayoutProps {
  children: ReactNode
}

const menuItems = [
  {
    key: '/',
    icon: <HomeOutlined />,
    label: <Link to="/">首页</Link>,
  },
  {
    key: '/editor',
    icon: <AppstoreOutlined />,
    label: <Link to="/editor">3D编辑器</Link>,
  },
  {
    key: '/cargo',
    icon: <ContainerOutlined />,
    label: <Link to="/cargo">货物管理</Link>,
  },
]

function MainLayout({ children }: MainLayoutProps) {
  const location = useLocation()

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', padding: '0 24px' }}>
        <div style={{ color: 'white', fontSize: '18px', fontWeight: 'bold', marginRight: '48px' }}>
          AirCargo 3D
        </div>
        <Menu
          theme="dark"
          mode="horizontal"
          selectedKeys={[location.pathname]}
          items={menuItems}
          style={{ flex: 1, minWidth: 0 }}
        />
        <Button type="primary">登录</Button>
      </Header>
      {children}
    </Layout>
  )
}

export default MainLayout

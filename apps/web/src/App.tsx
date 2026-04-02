import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Layout } from 'antd'
import MainLayout from './components/Layout/MainLayout'
import HomePage from './pages/Home'
import EditorPage from './pages/Editor'
import CargoPage from './pages/Cargo'

const { Content } = Layout

function App() {
  return (
    <Router>
      <MainLayout>
        <Content style={{ padding: 24, minHeight: 'calc(100vh - 64px)' }}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/editor" element={<EditorPage />} />
            <Route path="/cargo" element={<CargoPage />} />
          </Routes>
        </Content>
      </MainLayout>
    </Router>
  )
}

export default App

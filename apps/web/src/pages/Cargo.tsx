import { useState } from 'react'
import {
  Table,
  Button,
  Space,
  Input,
  Card,
  Upload,
  message,
} from 'antd'
import { UploadOutlined, PlusOutlined } from '@ant-design/icons'
import type { Cargo } from '../types/cargo'

const mockData: Cargo[] = [
  {
    id: '1',
    name: '货物A001',
    length: 100,
    width: 80,
    height: 60,
    weight: 25,
    type: 'general',
    createdAt: '2024-01-01',
  },
  {
    id: '2',
    name: '货物A002',
    length: 120,
    width: 100,
    height: 80,
    weight: 45,
    type: 'general',
    createdAt: '2024-01-02',
  },
]

function CargoPage() {
  const [searchText, setSearchText] = useState('')
  const [data] = useState<Cargo[]>(mockData)

  const columns = [
    {
      title: '货物编号',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: '尺寸 (L×W×H)',
      key: 'dimensions',
      render: (_: unknown, record: Cargo) =>
        `${record.length}×${record.width}×${record.height} cm`,
    },
    {
      title: '重量',
      dataIndex: 'weight',
      key: 'weight',
      render: (weight: number) => `${weight} kg`,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      key: 'createdAt',
    },
    {
      title: '操作',
      key: 'action',
      render: () => (
        <Space size="middle">
          <Button type="link">编辑</Button>
          <Button type="link" danger>删除</Button>
        </Space>
      ),
    },
  ]

  const handleUpload = () => {
    message.success('Excel导入功能开发中')
  }

  const filteredData = data.filter(item =>
    item.name.toLowerCase().includes(searchText.toLowerCase())
  )

  return (
    <div>
      <Card
        title="货物管理"
        extra={
          <Space>
            <Input.Search
              placeholder="搜索货物"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              style={{ width: 200 }}
            />
            <Upload accept=".xlsx,.xls" showUploadList={false}>
              <Button icon={<UploadOutlined />} onClick={handleUpload}>
                Excel导入
              </Button>
            </Upload>
            <Button type="primary" icon={<PlusOutlined />}>
              新增货物
            </Button>
          </Space>
        }
      >
        <Table
          columns={columns}
          dataSource={filteredData}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  )
}

export default CargoPage

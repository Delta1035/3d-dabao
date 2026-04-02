import { useState, useCallback } from 'react'
import {
  Modal,
  Upload,
  Button,
  Table,
  Space,
  message,
  Progress,
  Alert,
} from 'antd'
import { UploadOutlined, FileExcelOutlined } from '@ant-design/icons'
import * as XLSX from 'xlsx'

interface ExcelImportModalProps {
  open: boolean
  onClose: () => void
  onImport: (data: any[]) => Promise<void>
}

interface PreviewData {
  name: string
  length: number
  width: number
  height: number
  weight: number
  type: string
  description?: string
}

const CARGO_TYPE_MAP: Record<string, string> = {
  '普通货物': 'general',
  '危险品': 'dangerous',
  '鲜活': 'perishable',
  '活体': 'live_animal',
  '医药': 'pharma',
  '易碎': 'fragile',
  '贵重': 'valuable',
}

export function ExcelImportModal({ open, onClose, onImport }: ExcelImportModalProps) {
  const [previewData, setPreviewData] = useState<PreviewData[]>([])
  const [loading, setLoading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [errors, setErrors] = useState<string[]>([])

  const handleFileUpload = useCallback(
    (file: File) => {
      setLoading(true)
      setErrors([])

      const reader = new FileReader()

      reader.onprogress = (e) => {
        if (e.lengthComputable) {
          setUploadProgress((e.loaded / e.total) * 100)
        }
      }

      reader.onload = (e) => {
        try {
          const data = e.target?.result
          const workbook = XLSX.read(data, { type: 'binary' })
          const sheetName = workbook.SheetNames[0]
          const worksheet = workbook.Sheets[sheetName]
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][]

          // 解析数据（假设第一行是表头）
          const headers = jsonData[0]
          const rows = jsonData.slice(1)

          const parsed: PreviewData[] = []
          const parseErrors: string[] = []

          rows.forEach((row, index) => {
            if (row.length < 5) {
              parseErrors.push(`第 ${index + 2} 行数据不完整`)
              return
            }

            const name = String(row[0] || '').trim()
            const length = parseFloat(row[1])
            const width = parseFloat(row[2])
            const height = parseFloat(row[3])
            const weight = parseFloat(row[4])
            const typeName = String(row[5] || '普通货物').trim()

            if (!name) {
              parseErrors.push(`第 ${index + 2} 行货物名称为空`)
              return
            }

            if (isNaN(length) || isNaN(width) || isNaN(height) || isNaN(weight)) {
              parseErrors.push(`第 ${index + 2} 行尺寸或重量数据无效`)
              return
            }

            parsed.push({
              name,
              length,
              width,
              height,
              weight,
              type: CARGO_TYPE_MAP[typeName] || 'general',
              description: row[6] ? String(row[6]) : undefined,
            })
          })

          setPreviewData(parsed)
          setErrors(parseErrors)
          setLoading(false)
          setUploadProgress(100)

          message.success(`成功解析 ${parsed.length} 条数据`)
        } catch (err) {
          message.error('Excel 解析失败')
          setLoading(false)
        }
      }

      reader.readAsBinaryString(file)
      return false
    },
    []
  )

  const handleImport = useCallback(async () => {
    if (previewData.length === 0) {
      message.warning('没有可导入的数据')
      return
    }

    setLoading(true)
    try {
      await onImport(previewData)
      message.success('导入成功')
      setPreviewData([])
      onClose()
    } catch (err) {
      message.error('导入失败')
    } finally {
      setLoading(false)
    }
  }, [previewData, onImport, onClose])

  const downloadTemplate = () => {
    const template = [
      ['货物名称', '长度(cm)', '宽度(cm)', '高度(cm)', '重量(kg)', '类型', '描述'],
      ['示例货物1', '100', '80', '60', '25', '普通货物', '这是一个示例'],
      ['示例货物2', '120', '100', '80', '45', '易碎', '需要小心搬运'],
    ]

    const ws = XLSX.utils.aoa_to_sheet(template)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, '货物模板')
    XLSX.writeFile(wb, '货物导入模板.xlsx')
  }

  const columns = [
    { title: '名称', dataIndex: 'name', key: 'name' },
    { title: '长度(cm)', dataIndex: 'length', key: 'length' },
    { title: '宽度(cm)', dataIndex: 'width', key: 'width' },
    { title: '高度(cm)', dataIndex: 'height', key: 'height' },
    { title: '重量(kg)', dataIndex: 'weight', key: 'weight' },
    { title: '类型', dataIndex: 'type', key: 'type' },
  ]

  return (
    <Modal
      title="Excel 导入货物"
      open={open}
      onCancel={onClose}
      width={800}
      footer={null}
    >
      <Space direction="vertical" style={{ width: '100%' }}>
        <Alert
          message="导入说明"
          description="支持 .xlsx 和 .xls 格式，请使用模板格式导入"
          type="info"
          showIcon
        />

        <Space>
          <Button icon={<FileExcelOutlined />} onClick={downloadTemplate}>
            下载模板
          </Button>

          <Upload
            accept=".xlsx,.xls"
            beforeUpload={handleFileUpload}
            showUploadList={false}
            disabled={loading}
          >
            <Button icon={<UploadOutlined />} loading={loading}>
              选择文件
            </Button>
          </Upload>
        </Space>

        {uploadProgress > 0 && uploadProgress < 100 && (
          <Progress percent={Math.round(uploadProgress)} />
        )}

        {errors.length > 0 && (
          <Alert
            message="解析警告"
            description={errors.join('\n')}
            type="warning"
            showIcon
          />
        )}

        {previewData.length > 0 && (
          <>
            <Table
              dataSource={previewData}
              columns={columns}
              pagination={{ pageSize: 5 }}
              size="small"
              rowKey={(record, index) => `${record.name}-${index}`}
            />

            <Space>
              <Button onClick={() => setPreviewData([])}>清除</Button>
              <Button type="primary" loading={loading} onClick={handleImport}>
                确认导入 ({previewData.length} 条)
              </Button>
            </Space>
          </>
        )}
      </Space>
    </Modal>
  )
}

export default ExcelImportModal

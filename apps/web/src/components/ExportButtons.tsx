import { useState, useCallback, useRef } from 'react'
import { Button, Space, Dropdown, message } from 'antd'
import {
  ExportOutlined,
  FilePdfOutlined,
  FileExcelOutlined,
  CameraOutlined,
} from '@ant-design/icons'
import { useSceneStore } from '../stores/scene'
import { generateLoadingReport, exportToExcel, exportSceneScreenshot } from '../utils/pdfExport'

interface ExportButtonsProps {
  canvasRef?: React.RefObject<HTMLCanvasElement>
}

export function ExportButtons({ canvasRef }: ExportButtonsProps) {
  const { currentULD } = useSceneStore()
  const [loading, setLoading] = useState(false)

  const handleExportPDF = useCallback(async () => {
    if (!currentULD) {
      message.warning('没有可导出的装载方案')
      return
    }

    setLoading(true)
    try {
      await generateLoadingReport({
        uldSpec: currentULD.spec,
        cargoList: currentULD.loadedCargo,
        totalWeight: currentULD.totalWeight,
        volumeUtilization: currentULD.volumeUtilization,
        createdAt: new Date().toLocaleString('zh-CN'),
        planName: '方案_' + new Date().toISOString().split('T')[0],
      })
      message.success('PDF导出成功')
    } catch (err) {
      message.error('PDF导出失败')
    } finally {
      setLoading(false)
    }
  }, [currentULD])

  const handleExportExcel = useCallback(() => {
    if (!currentULD) {
      message.warning('没有可导出的装载方案')
      return
    }

    exportToExcel({
      uldSpec: currentULD.spec,
      cargoList: currentULD.loadedCargo,
      totalWeight: currentULD.totalWeight,
      volumeUtilization: currentULD.volumeUtilization,
      createdAt: new Date().toLocaleString('zh-CN'),
      planName: '方案_' + new Date().toISOString().split('T')[0],
    })
    message.success('Excel导出成功')
  }, [currentULD])

  const handleExportScreenshot = useCallback(() => {
    const canvas = document.querySelector('canvas')
    if (!canvas) {
      message.warning('找不到3D场景')
      return
    }

    exportSceneScreenshot(canvas as HTMLCanvasElement, `3D场景_${Date.now()}.png`)
    message.success('截图保存成功')
  }, [])

  const items = [
    {
      key: 'pdf',
      icon: <FilePdfOutlined />,
      label: '导出PDF报告',
      onClick: handleExportPDF,
    },
    {
      key: 'excel',
      icon: <FileExcelOutlined />,
      label: '导出Excel清单',
      onClick: handleExportExcel,
    },
    {
      key: 'screenshot',
      icon: <CameraOutlined />,
      label: '保存3D截图',
      onClick: handleExportScreenshot,
    },
  ]

  return (
    <Dropdown menu={{ items }} placement="bottom">
      <Button icon={<ExportOutlined />} loading={loading}>
        导出
      </Button>
    </Dropdown>
  )
}

export default ExportButtons

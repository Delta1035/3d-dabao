import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import type { Cargo3D } from '../stores/scene'
import type { ULDSpec } from '../lib/uld-data'

interface ExportData {
  uldSpec: ULDSpec
  cargoList: Cargo3D[]
  totalWeight: number
  volumeUtilization: number
  createdAt: string
  planName: string
}

/**
 * 生成装载方案 PDF 报告
 */
export async function generateLoadingReport(data: ExportData): Promise<void> {
  const { uldSpec, cargoList, totalWeight, volumeUtilization, createdAt, planName } = data

  const pdf = new jsPDF('p', 'mm', 'a4')
  const pageWidth = pdf.internal.pageSize.getWidth()
  const margin = 15

  // 标题
  pdf.setFontSize(20)
  pdf.setTextColor(24, 144, 255)
  pdf.text('航空装载方案报告', pageWidth / 2, 20, { align: 'center' })

  // 基本信息
  pdf.setFontSize(12)
  pdf.setTextColor(0, 0, 0)
  let y = 35

  pdf.text(`方案名称: ${planName}`, margin, y)
  y += 8
  pdf.text(`生成时间: ${createdAt}`, margin, y)
  y += 8
  pdf.text(`ULD类型: ${uldSpec.name}`, margin, y)
  y += 8
  pdf.text(`ULD尺寸: ${uldSpec.dimensions.length}×${uldSpec.dimensions.width}×${uldSpec.dimensions.height} cm`, margin, y)
  y += 8
  pdf.text(`最大载重: ${uldSpec.weight.maxPayload} kg`, margin, y)
  y += 15

  // 统计信息
  pdf.setFontSize(14)
  pdf.setTextColor(24, 144, 255)
  pdf.text('装载统计', margin, y)
  y += 10

  pdf.setFontSize(11)
  pdf.setTextColor(0, 0, 0)
  pdf.text(`货物数量: ${cargoList.length} 件`, margin, y)
  y += 7
  pdf.text(`总重量: ${totalWeight.toFixed(1)} kg / ${uldSpec.weight.maxGross} kg`, margin, y)
  y += 7
  pdf.text(`体积利用率: ${volumeUtilization.toFixed(1)}%`, margin, y)
  y += 7
  pdf.text(`重心位置: 计算中...`, margin, y)
  y += 15

  // 货物清单
  pdf.setFontSize(14)
  pdf.setTextColor(24, 144, 255)
  pdf.text('货物清单', margin, y)
  y += 10

  // 表格表头
  pdf.setFillColor(240, 240, 240)
  pdf.rect(margin, y - 5, pageWidth - 2 * margin, 8, 'F')
  pdf.setFontSize(9)
  pdf.setTextColor(0, 0, 0)
  pdf.text('序号', margin + 2, y)
  pdf.text('名称', margin + 15, y)
  pdf.text('尺寸(cm)', margin + 50, y)
  pdf.text('重量(kg)', margin + 85, y)
  pdf.text('位置(cm)', margin + 110, y)
  y += 8

  // 表格内容
  cargoList.forEach((cargo, index) => {
    if (y > 270) {
      pdf.addPage()
      y = 20
    }

    pdf.setFontSize(8)
    pdf.text(String(index + 1), margin + 2, y)
    pdf.text(cargo.name.substring(0, 15), margin + 15, y)
    pdf.text(`${cargo.length}×${cargo.width}×${cargo.height}`, margin + 50, y)
    pdf.text(String(cargo.weight), margin + 85, y)
    pdf.text(
      `${(cargo.position.x * 100).toFixed(0)}, ${(cargo.position.y * 100).toFixed(0)}, ${(cargo.position.z * 100).toFixed(0)}`,
      margin + 110,
      y
    )
    y += 6
  })

  // 保存PDF
  pdf.save(`装载方案_${planName}_${new Date().toISOString().split('T')[0]}.pdf`)
}

/**
 * 导出3D场景截图
 */
export async function exportSceneScreenshot(canvas: HTMLCanvasElement, filename: string): Promise<void> {
  const link = document.createElement('a')
  link.download = filename
  link.href = canvas.toDataURL('image/png')
  link.click()
}

/**
 * 导出装载方案为Excel
 */
export function exportToExcel(data: ExportData): void {
  // 动态导入xlsx
  import('xlsx').then((XLSX) => {
    const { uldSpec, cargoList, totalWeight, volumeUtilization } = data

    // 方案信息
    const infoSheet = [
      ['装载方案报告'],
      [],
      ['ULD类型', uldSpec.name],
      ['ULD尺寸', `${uldSpec.dimensions.length}×${uldSpec.dimensions.width}×${uldSpec.dimensions.height} cm`],
      ['最大载重', `${uldSpec.weight.maxGross} kg`],
      ['货物数量', cargoList.length],
      ['总重量', `${totalWeight.toFixed(1)} kg`],
      ['体积利用率', `${volumeUtilization.toFixed(1)}%`],
    ]

    // 货物清单
    const cargoSheet = [
      ['序号', '名称', '长度(cm)', '宽度(cm)', '高度(cm)', '重量(kg)', '类型', '位置X(cm)', '位置Y(cm)', '位置Z(cm)'],
      ...cargoList.map((cargo, index) => [
        index + 1,
        cargo.name,
        cargo.length,
        cargo.width,
        cargo.height,
        cargo.weight,
        cargo.type,
        (cargo.position.x * 100).toFixed(1),
        (cargo.position.y * 100).toFixed(1),
        (cargo.position.z * 100).toFixed(1),
      ]),
    ]

    const wb = XLSX.utils.book_new()
    const ws1 = XLSX.utils.aoa_to_sheet(infoSheet)
    const ws2 = XLSX.utils.aoa_to_sheet(cargoSheet)

    XLSX.utils.book_append_sheet(wb, ws1, '方案信息')
    XLSX.utils.book_append_sheet(wb, ws2, '货物清单')

    XLSX.writeFile(wb, `装载方案_${data.planName}_${new Date().toISOString().split('T')[0]}.xlsx`)
  })
}

export default { generateLoadingReport, exportSceneScreenshot, exportToExcel }

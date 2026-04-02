import { useRef, useMemo } from 'react'
import * as THREE from 'three'
import { Text } from '@react-three/drei'
import { getULDSpec } from '../../lib/uld-data'

interface ULDContainerProps {
  uldCode: string
  isTransparent?: boolean
}

// 将厘米转换为米
const cmToM = (cm: number) => cm / 100

export function ULDContainer({ uldCode, isTransparent = false }: ULDContainerProps) {
  const groupRef = useRef<THREE.Group>(null)
  const spec = getULDSpec(uldCode)

  if (!spec) return null

  const width = cmToM(spec.dimensions.width)
  const length = cmToM(spec.dimensions.length)
  const height = cmToM(spec.dimensions.height)

  // 边框颜色
  const frameColor = spec.type === 'container' ? '#52c41a' : '#1890ff'

  // 生成刻度线
  const tickMarks = useMemo(() => {
    const marks: Array<{ position: [number, number, number]; rotation: [number, number, number]; label: string; isMajor: boolean }> = []

    // 宽度刻度 (X轴) - 底边前
    const xStep = width > 3 ? 0.5 : 0.25 // 每50cm或25cm一个刻度
    for (let x = 0; x <= width; x += xStep) {
      const isMajor = Math.abs(x % 1) < 0.001
      marks.push({
        position: [x, 0.005, 0],
        rotation: [-Math.PI / 2, 0, 0],
        label: `${Math.round(x * 100)}`,
        isMajor,
      })
    }

    // 长度刻度 (Z轴) - 底边左
    const zStep = length > 3 ? 0.5 : 0.25
    for (let z = 0; z <= length; z += zStep) {
      const isMajor = Math.abs(z % 1) < 0.001
      marks.push({
        position: [0, 0.005, z],
        rotation: [-Math.PI / 2, Math.PI / 2, 0],
        label: `${Math.round(z * 100)}`,
        isMajor,
      })
    }

    // 高度刻度 (Y轴) - 左后边
    const yStep = height > 2 ? 0.5 : 0.25
    for (let y = 0; y <= height; y += yStep) {
      const isMajor = Math.abs(y % 1) < 0.001
      marks.push({
        position: [0, y, 0],
        rotation: [0, 0, 0],
        label: `${Math.round(y * 100)}`,
        isMajor,
      })
    }

    return marks
  }, [width, length, height])

  return (
    <group ref={groupRef}>
      {/* 半透明外壳 */}
      <mesh position={[width / 2, height / 2, length / 2]}>
        <boxGeometry args={[width, height, length]} />
        <meshStandardMaterial
          color={frameColor}
          transparent
          opacity={isTransparent ? 0.05 : 0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>

      {/* 边框线条 */}
      <lineSegments position={[width / 2, height / 2, length / 2]}>
        <edgesGeometry args={[new THREE.BoxGeometry(width, height, length)]} />
        <lineBasicMaterial color={frameColor} linewidth={2} />
      </lineSegments>

      {/* 底面 - 稍微透明的地板 */}
      <mesh
        position={[width / 2, 0.002, length / 2]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[width - 0.02, length - 0.02]} />
        <meshStandardMaterial
          color="#e8e8e8"
          transparent
          opacity={0.5}
        />
      </mesh>

      {/* 尺子刻度线 - 底部前边 (X轴) */}
      {tickMarks.filter(m => m.position[2] === 0 && m.position[1] === 0.005).map((mark, i) => (
        <group key={`x-tick-${i}`} position={mark.position} rotation={mark.rotation}>
          <mesh>
            <planeGeometry args={[mark.isMajor ? 0.08 : 0.04, 0.003]} />
            <meshBasicMaterial color="#333" />
          </mesh>
          {mark.isMajor && (
            <Text
              position={[0, 0.02, 0]}
              fontSize={0.06}
              color="#333"
              anchorX="center"
              anchorY="bottom"
              rotation={[0, 0, 0]}
            >
              {mark.label}
            </Text>
          )}
        </group>
      ))}

      {/* 尺子刻度线 - 底部左边 (Z轴) */}
      {tickMarks.filter(m => m.position[0] === 0 && m.position[1] === 0.005).map((mark, i) => (
        <group key={`z-tick-${i}`} position={mark.position} rotation={mark.rotation}>
          <mesh>
            <planeGeometry args={[mark.isMajor ? 0.08 : 0.04, 0.003]} />
            <meshBasicMaterial color="#333" />
          </mesh>
          {mark.isMajor && (
            <Text
              position={[-0.02, 0.02, 0]}
              fontSize={0.06}
              color="#333"
              anchorX="right"
              anchorY="bottom"
              rotation={[0, 0, 0]}
            >
              {mark.label}
            </Text>
          )}
        </group>
      ))}

      {/* 尺子刻度线 - 左后边 (Y轴高度) */}
      {tickMarks.filter(m => m.position[0] === 0 && m.position[2] === 0).map((mark, i) => (
        mark.position[1] > 0.005 && (
          <group key={`y-tick-${i}`} position={mark.position}>
            <mesh position={[-0.02, 0, 0]}>
              <planeGeometry args={[0.003, mark.isMajor ? 0.08 : 0.04]} />
              <meshBasicMaterial color="#333" />
            </mesh>
            {mark.isMajor && (
              <Text
                position={[-0.06, 0, 0]}
                fontSize={0.06}
                color="#333"
                anchorX="right"
                anchorY="middle"
                rotation={[0, 0, Math.PI / 2]}
              >
                {mark.label}
              </Text>
            )}
          </group>
        )
      ))}

      {/* 尺寸标签 - 宽度 */}
      <Text
        position={[width / 2, -0.15, 0]}
        fontSize={0.12}
        color="#666"
        anchorX="center"
        anchorY="top"
      >
        {`${spec.dimensions.width} cm`}
      </Text>

      {/* 尺寸标签 - 长度 */}
      <Text
        position={[-0.15, -0.15, length / 2]}
        fontSize={0.12}
        color="#666"
        anchorX="center"
        anchorY="top"
        rotation={[0, Math.PI / 2, 0]}
      >
        {`${spec.dimensions.length} cm`}
      </Text>

      {/* 尺寸标签 - 高度 */}
      <Text
        position={[-0.15, height / 2, 0]}
        fontSize={0.12}
        color="#666"
        anchorX="center"
        anchorY="middle"
        rotation={[0, Math.PI / 2, 0]}
      >
        {`${spec.dimensions.height} cm`}
      </Text>

      {/* ULD代码标签 */}
      <mesh position={[width / 2, height + 0.1, length / 2]}>
        <planeGeometry args={[0.8, 0.3]} />
        <meshBasicMaterial color="white" />
      </mesh>
      <Text
        position={[width / 2, height + 0.1, length / 2 + 0.01]}
        fontSize={0.15}
        color="#333"
        anchorX="center"
        anchorY="middle"
      >
        {uldCode}
      </Text>
    </group>
  )
}

export default ULDContainer

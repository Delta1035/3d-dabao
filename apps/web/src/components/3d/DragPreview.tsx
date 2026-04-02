import { useMemo } from 'react'
import * as THREE from 'three'
import type { Cargo3D } from '../../stores/scene'

interface DragPreviewProps {
  cargo: Cargo3D
  isValid: boolean
  collisionInfo?: string[]
}

// 将厘米转换为米
const cmToM = (cm: number) => cm / 100

export function DragPreview({ cargo, isValid, collisionInfo }: DragPreviewProps) {
  const size: [number, number, number] = useMemo(
    () => [cmToM(cargo.width), cmToM(cargo.height), cmToM(cargo.length)],
    [cargo.width, cargo.height, cargo.length]
  )

  // 预览颜色：绿色=有效，红色=碰撞
  const previewColor = isValid ? '#52c41a' : '#ff4d4f'
  const opacity = isValid ? 0.3 : 0.5

  return (
    <group
      position={[cargo.position.x, cargo.position.y, cargo.position.z]}
      rotation={[cargo.rotation.x, cargo.rotation.y, cargo.rotation.z]}
    >
      {/* 预览主体 - 半透明 */}
      <mesh>
        <boxGeometry args={size} />
        <meshBasicMaterial
          color={previewColor}
          transparent
          opacity={opacity}
          depthWrite={false}
        />
      </mesh>

      {/* 边框 - 高亮 */}
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(...size)]} />
        <lineBasicMaterial color={previewColor} linewidth={3} />
      </lineSegments>

      {/* 碰撞警告指示器 */}
      {!isValid && (
        <>
          {/* X 标记 */}
          <lineSegments>
            <bufferGeometry>
              <bufferAttribute
                attach="attributes-position"
                count={4}
                array={new Float32Array([
                  -size[0] / 2, size[1] / 2 + 0.1, 0,
                  size[0] / 2, size[1] / 2 + 0.1, 0,
                  0, size[1] / 2 + 0.1, -size[2] / 2,
                  0, size[1] / 2 + 0.1, size[2] / 2,
                ])}
                itemSize={3}
              />
            </bufferGeometry>
            <lineBasicMaterial color="#ff4d4f" linewidth={2} />
          </lineSegments>

          {/* 碰撞信息标签 */}
          {collisionInfo && collisionInfo.length > 0 && (
            <group position={[0, size[1] / 2 + 0.2, 0]}>
              <mesh position={[0, 0.05, 0]}>
                <planeGeometry args={[1.5, 0.15]} />
                <meshBasicMaterial color="#fff2f0" transparent opacity={0.9} />
              </mesh>
              <lineSegments>
                <edgesGeometry args={[new THREE.PlaneGeometry(1.5, 0.15)]} />
                <lineBasicMaterial color="#ff4d4f" />
              </lineSegments>
            </group>
          )}
        </>
      )}

      {/* 有效放置指示器 */}
      {isValid && (
        <mesh position={[0, -size[1] / 2 - 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[size[0] * 0.8, size[2] * 0.8]} />
          <meshBasicMaterial color="#52c41a" transparent opacity={0.2} />
        </mesh>
      )}
    </group>
  )
}

export default DragPreview

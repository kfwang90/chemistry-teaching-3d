import { useState, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stage, OrbitControls, Html, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

import {
  znsIons,
  ZNS_LATTICE_CONSTANT,
  IONIC_RADII,
  ION_COLORS,
  generateSupercell,
  getBonds,
} from '../data/znsCrystal';

// 离子球体组件
function Ion({ position, element, index, onHover, onClick, hovered, selected }) {
  const radius = IONIC_RADII[element];
  const color = ION_COLORS[element];
  const meshRef = useRef();

  useFrame((state) => {
    if (meshRef.current && meshRef.current.material) {
      const scale = 1 + (selected ? 0.1 * Math.sin(state.clock.elapsedTime * 4) : 0);
      meshRef.current.scale.setScalar(scale);

      if (selected) {
        meshRef.current.material.emissiveIntensity = 0.5 + Math.sin(state.clock.elapsedTime * 4) * 0.3;
      } else if (meshRef.current.material.emissiveIntensity) {
        meshRef.current.material.emissiveIntensity = 1;
      }
    }
  });

  return (
    <group
      ref={meshRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        onHover?.(element, index);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(element, index);
      }}
    >
      <mesh
        geometry={new THREE.SphereGeometry(radius, 32, 32)}
        material={new THREE.MeshStandardMaterial({
          color,
          metalness: 0.1,
          roughness: 0.3,
          transparent: true,
          opacity: hovered || selected ? 0.9 : 1,
          emissive: color,
          emissiveIntensity: 1,
        })}
        castShadow
        receiveShadow
      />
      {hovered && (
        <Html position={[0, radius + 0.5, 0]} fullscreen>
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            color: '#111827',
            border: '1px solid #e5e7eb',
            padding: '6px 10px',
            borderRadius: '6px',
            fontSize: '12px',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            transform: 'translate(-50%, -100%)',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            backdropFilter: 'blur(4px)',
          }}>
            {element}<sup>{element === 'Zn' ? '+2' : '-2'}</sup>
          </div>
        </Html>
      )}
    </group>
  );
}

// 化学键组件
function Bond({ start, end, color = '#888888' }) {
  const midPoint = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
  const length = start.distanceTo(end);
  const direction = new THREE.Vector3().subVectors(end, start).normalize();

  const up = new THREE.Vector3(0, 1, 0);
  const quaternion = new THREE.Quaternion().setFromUnitVectors(up, direction);

  return (
    <mesh
      position={midPoint.toArray()}
      rotation={new THREE.Euler().setFromQuaternion(quaternion).toArray()}
      scale={[0.15, length, 0.15]}
    >
      <cylinderGeometry args={[0.12, 0.12, 1, 8]} />
      <meshBasicMaterial color={color} transparent opacity={0.7} />
    </mesh>
  );
}

// 主晶体场景组件
function CrystalScene({ supercellSize = 1, showBonds = true, onIonInfo }) {
  const ions = supercellSize > 1 ? generateSupercell(supercellSize) : znsIons;
  const bonds = showBonds ? getBonds(ions) : [];
  const latticeConstant = ZNS_LATTICE_CONSTANT;

  // 转换分数坐标为笛卡尔坐标
  const ionPositions = useMemo(() => ions.map(ion => [
    ion.x * latticeConstant,
    ion.y * latticeConstant,
    ion.z * latticeConstant,
  ]), [ions, latticeConstant]);

  const bondLines = useMemo(() => bonds.map(bond => ({
    start: new THREE.Vector3(...ionPositions[bond.from]),
    end: new THREE.Vector3(...ionPositions[bond.to]),
  })), [bonds, ionPositions]);

  const handleIonHover = (element, index) => {
    onIonInfo?.({ element, ion: ions[index], type: 'hover' });
  };

  const handleIonClick = (element, index) => {
    onIonInfo?.({ element, ion: ions[index], type: 'click' });
  };

  return (
    <group>
      {showBonds && bondLines.map((bond, i) => (
        <Bond key={i} start={bond.start} end={bond.end} color="#888888" />
      ))}

      {ions.map((ion, index) => (
        <Ion
          key={index}
          position={ionPositions[index]}
          element={ion.element}
          index={index}
          onHover={handleIonHover}
          onClick={handleIonClick}
        />
      ))}

      <ContactShadows
        position={[0, -0.5, 0]}
        opacity={0.1}
        scale={latticeConstant * 1.5}
        blur={2}
      />
    </group>
  );
}

// 相机控制器
function CameraControls({ autoRotate = false }) {
  const { camera } = useThree();
  const controlsRef = useRef();

  useFrame(() => {
    if (!controlsRef.current) return;
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      autoRotate={autoRotate}
      autoRotateSpeed={2.0}
      minZoom={0.5}
      maxZoom={50}
      minPolarAngle={0}
      maxPolarAngle={Math.PI}
    />
  );
}

import { useEffect } from 'react';

// 主组件
export default function ZnsVisualization() {
  const [supercellSize, setSupercellSize] = useState(1);
  const [showBonds, setShowBonds] = useState(true);
  const [animationEnabled, setAnimationEnabled] = useState(true);
  const [selectedIon, setSelectedIon] = useState(null);

  const handleIonInfo = (info) => {
    if (info.type === 'click') {
      setSelectedIon(info);
    }
  };

  const ionCounts = {
    Zn: znsIons.filter(i => i.element === 'Zn').length * supercellSize ** 3,
    S: znsIons.filter(i => i.element === 'S').length * supercellSize ** 3,
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-50 text-gray-700">
      {/* 左侧控制面板 */}
      <aside className="w-80 min-w-[300px] max-w-[400px] bg-white border-r border-gray-200 flex flex-col overflow-y-auto">
        {/* 面板头部 */}
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-xl font-bold text-gray-900 mb-2">ZnS 晶胞可视化</h1>
          <p className="text-sm text-gray-500">硫化锌六方纤维晶体结构教学演示</p>
        </div>

        {/* 统计信息 */}
        <div className="p-6 border-b border-gray-100">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gray-50 rounded-lg border border-gray-100 p-4">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">晶格常数</p>
              <p className="text-xl font-semibold text-gray-800 mt-1">{ZNS_LATTICE_CONSTANT} Å</p>
            </div>
            <div className="bg-gray-50 rounded-lg border border-gray-100 p-4">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Zn<sup>+2</sup> 离子</p>
              <p className="text-xl font-semibold text-green-600 mt-1">{ionCounts.Zn}</p>
            </div>
            <div className="bg-gray-50 rounded-lg border border-gray-100 p-4">
              <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">S<sup>-2</sup> 离子</p>
              <p className="text-xl font-semibold text-sky-600 mt-1">{ionCounts.S}</p>
            </div>
          </div>
        </div>

        {/* 控制区域 */}
        <div className="p-6 border-b border-gray-100 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">超胞大小</label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="1"
                max="3"
                value={supercellSize}
                onChange={(e) => setSupercellSize(Number(e.target.value))}
                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              />
              <span className="text-sm font-medium text-gray-600 w-24 text-right">
                {supercellSize}×{supercellSize}×{supercellSize}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showBonds}
                onChange={(e) => setShowBonds(e.target.checked)}
                className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              />
              <span className="text-sm text-gray-700">显示化学键</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={animationEnabled}
                onChange={(e) => setAnimationEnabled(e.target.checked)}
                className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              />
              <span className="text-sm text-gray-700">自动旋转</span>
            </label>
          </div>

          <button
            onClick={() => {
              setSupercellSize(1);
              setShowBonds(true);
              setSelectedIon(null);
            }}
            className="w-full px-4 py-2.5 bg-gray-100 text-gray-700 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-200 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
          >
            重置视角
          </button>
        </div>

        {/* 选中离子信息卡片 */}
        {selectedIon && (
          <div className="mx-6 mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
            <h3 className="font-semibold text-green-800 mb-3">离子详情</h3>
            <div className="space-y-2 text-sm text-gray-700">
              <p><strong>元素:</strong> {selectedIon.element}</p>
              <p><strong>电荷:</strong> {selectedIon.ion.charge > 0 ? '+' : ''}{selectedIon.ion.charge}</p>
              <p><strong>位置:</strong> ({selectedIon.ion.x.toFixed(2)}, {selectedIon.ion.y.toFixed(2)}, {selectedIon.ion.z.toFixed(2)})</p>
            </div>
            <button
              onClick={() => setSelectedIon(null)}
              className="mt-3 px-3 py-1.5 text-sm text-green-700 bg-green-100 border border-green-200 rounded-lg hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 transition-colors"
            >
              关闭
            </button>
          </div>
        )}

        {/* 图例 */}
        <div className="px-6 pb-4 border-b border-gray-100">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-green-600 shadow-sm" />
              <span className="text-sm text-gray-700">Zn<sup>+2</sup> (锌离子)</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 rounded-full bg-sky-600 shadow-sm" />
              <span className="text-sm text-gray-700">S<sup>-2</sup> (硫离子)</span>
            </div>
          </div>
        </div>

        {/* 操作说明 */}
        <div className="p-6 bg-amber-50 border-t border-amber-100">
          <h4 className="text-xs font-medium text-amber-800 uppercase tracking-wider mb-3">操作说明</h4>
          <ul className="text-sm text-gray-600 space-y-2">
            <li className="flex items-center gap-2">
              <span className="text-amber-600">🖱️</span>
              <span>左键拖拽 - 旋转视角</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-amber-600">🖱️</span>
              <span>右键拖拽 - 平移视角</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-amber-600">🖱️</span>
              <span>滚轮 - 缩放</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-amber-600">🖱️</span>
              <span>点击离子 - 查看详情</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="text-amber-600">🖱️</span>
              <span>悬停离子 - 显示标签</span>
            </li>
          </ul>
        </div>
      </aside>

      {/* 右侧 3D 画布 */}
      <main className="flex-1 relative canvas-container">
        <Canvas
          camera={{ position: [15, 15, 15], fov: 45 }}
          style={{ width: '100%', height: '100%' }}
          gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
        >
          <color attach="background" args={['#f9fafb']} />

          <Stage
            environment={null}
            intensity={1.5}
            contactShadow={{ opacity: 0.15, scale: 20, blur: 2 }}
          >
            <CrystalScene
              supercellSize={supercellSize}
              showBonds={showBonds}
              onIonInfo={handleIonInfo}
            />
            <CameraControls autoRotate={animationEnabled} />
          </Stage>
        </Canvas>
      </main>
    </div>
  );
}
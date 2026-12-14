import { useRef, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import {
  OrbitControls,
  Html,
  ContactShadows,
  Environment,
} from '@react-three/drei';
import * as THREE from 'three';
import { naclIons, IONIC_RADII, ION_COLORS, NACL_LATTICE_CONSTANT, generateSupercell, getBonds } from '../data/naclCrystal';

// 离子球体组件
function Ion({ position, element, index, onHover, onClick }) {
  const radius = IONIC_RADII[element];
  const color = ION_COLORS[element];
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const [selected, setSelected] = useState(false);

  useFrame((state) => {
    if (meshRef.current && meshRef.current.material) {
      // 简单的呼吸动画
      const scale = 1 + Math.sin(state.clock.elapsedTime * 2 + index) * 0.05;
      meshRef.current.scale.setScalar(scale);

      // 选中时的脉冲效果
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
      onPointerOver={() => { setHovered(true); onHover?.(element, index); }}
      onPointerOut={() => setHovered(false)}
      onClick={() => { setSelected(!selected); onClick?.(element, index); }}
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
            {element}<sup>{element === 'Na' ? '+' : '-'}</sup>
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
      <cylinderGeometry args={[1, 1, 1, 8]} />
      <meshBasicMaterial color={color} transparent opacity={0.6} />
    </mesh>
  );
}

// 主晶体场景
export function CrystalScene({ supercellSize = 1, showBonds = true, onIonInfo }) {
  const ions = supercellSize > 1 ? generateSupercell(supercellSize) : naclIons;
  const bonds = showBonds ? getBonds(ions) : [];
  const latticeConstant = NACL_LATTICE_CONSTANT;

  // 转换分数坐标为笛卡尔坐标
  const ionPositions = ions.map(ion => [
    ion.x * latticeConstant,
    ion.y * latticeConstant,
    ion.z * latticeConstant,
  ]);

  const bondLines = bonds.map(bond => ({
    start: new THREE.Vector3(...ionPositions[bond.from]),
    end: new THREE.Vector3(...ionPositions[bond.to]),
  }));

  return (
    <group>
      {/* 环境光照 - 浅色预设适配浅色背景 */}
      <Environment preset="studio" background={false} />

      {/* 化学键 */}
      {showBonds && bondLines.map((bond, i) => (
        <Bond key={i} start={bond.start} end={bond.end} />
      ))}

      {/* 离子 */}
      {ions.map((ion, index) => (
        <Ion
          key={index}
          position={ionPositions[index]}
          element={ion.element}
          index={index}
          onHover={(el, idx) => onIonInfo?.({ element: el, ion: ions[idx], type: 'hover' })}
          onClick={(el, idx) => onIonInfo?.({ element: el, ion: ions[idx], type: 'click' })}
        />
      ))}

      {/* 接触阴影 - 浅色背景下降低不透明度 */}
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
export function CameraControls({ autoRotate = false }) {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(15, 15, 15);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  return (
    <OrbitControls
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

// 动画控制器 - 晶格振动效果
export function LatticeAnimation({ ions, amplitude = 0.1, frequency = 1 }) {
  const meshRefs = useRef([]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    ions.forEach((ion, index) => {
      if (meshRefs.current[index]) {
        const phase = (ion.x + ion.y + ion.z) * Math.PI * 2;
        const offset = Math.sin(time * frequency + phase) * amplitude;
        meshRefs.current[index].position.y = ion.y * NACL_LATTICE_CONSTANT + offset;
      }
    });
  });

  return null;
}
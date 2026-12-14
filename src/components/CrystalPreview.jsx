import { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const CAMERA_FOV = 38;
const CAMERA_DIRECTION = new THREE.Vector3(0.68, 0.52, 0.68).normalize();
const RADIUS_SCALE = 0.8;

function PreviewBond({ start, end, radius }) {
  const bond = useMemo(() => {
    const startVector = new THREE.Vector3(...start);
    const endVector = new THREE.Vector3(...end);
    const direction = endVector.clone().sub(startVector);
    const midpoint = startVector.clone().add(endVector).multiplyScalar(0.5);
    const quaternion = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.clone().normalize()
    );

    return {
      position: midpoint.toArray(),
      quaternion,
      length: direction.length(),
    };
  }, [start, end]);

  return (
    <mesh position={bond.position} quaternion={bond.quaternion}>
      <cylinderGeometry args={[radius, radius, bond.length, 10]} />
      <meshStandardMaterial color="#94a3b8" roughness={0.7} transparent opacity={0.5} />
    </mesh>
  );
}

function CrystalModel({ ions, bonds, radii, colors, cellCenter, cellSize, spin }) {
  const groupRef = useRef(null);

  useFrame((_, delta) => {
    if (!spin || !groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.45;
  });

  return (
    <group ref={groupRef}>
      <lineSegments position={cellCenter}>
        <edgesGeometry args={[new THREE.BoxGeometry(cellSize, cellSize, cellSize)]} />
        <lineBasicMaterial color="#cbd5e1" transparent opacity={0.7} />
      </lineSegments>

      {bonds.map((bond, index) => (
        <PreviewBond
          key={`bond-${index}`}
          start={bond.start}
          end={bond.end}
          radius={bond.radius}
        />
      ))}

      {ions.map((ion, index) => (
        <mesh key={`ion-${index}`} position={ion.position}>
          <sphereGeometry args={[radii[ion.element], 28, 28]} />
          <meshStandardMaterial
            color={colors[ion.element]}
            roughness={0.32}
            metalness={0.1}
          />
        </mesh>
      ))}
    </group>
  );
}

export default function CrystalPreview({
  ions,
  latticeConstant,
  radii,
  colors,
  getBonds,
  spin = true,
}) {
  const model = useMemo(() => {
    const displayRadii = Object.fromEntries(
      Object.entries(radii).map(([element, radius]) => [element, radius * RADIUS_SCALE])
    );
    const maxRadius = Math.max(...Object.values(displayRadii));
    const points = ions.map(
      (ion) =>
        new THREE.Vector3(
          ion.x * latticeConstant,
          ion.y * latticeConstant,
          ion.z * latticeConstant
        )
    );

    const bounds = new THREE.Box3().setFromPoints(points);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const extent = Math.max(size.x, size.y, size.z) + maxRadius * 2;

    const centeredIons = ions.map((ion, index) => ({
      element: ion.element,
      position: points[index].clone().sub(center).toArray(),
    }));

    const bondRadius = Math.max(0.03, latticeConstant * 0.012);
    const bonds = getBonds(ions).map((bond) => ({
      start: centeredIons[bond.from].position,
      end: centeredIons[bond.to].position,
      radius: bondRadius,
    }));

    const cellCenter = new THREE.Vector3(
      latticeConstant / 2,
      latticeConstant / 2,
      latticeConstant / 2
    )
      .sub(center)
      .toArray();

    return {
      ions: centeredIons,
      bonds,
      extent,
      cellCenter,
      cellSize: latticeConstant,
      displayRadii,
    };
  }, [ions, latticeConstant, radii, getBonds]);

  const cameraPosition = useMemo(
    () => CAMERA_DIRECTION.clone().multiplyScalar(model.extent * 2.4).toArray(),
    [model.extent]
  );

  return (
    <Canvas
      className="home-preview-canvas"
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: cameraPosition, fov: CAMERA_FOV, near: 0.1, far: 1000 }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
      style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
    >
      <ambientLight intensity={0.9} />
      <hemisphereLight intensity={0.6} color="#ffffff" groundColor="#e2e8f0" />
      <directionalLight position={[6, 8, 6]} intensity={2.1} />
      <directionalLight position={[-6, -3, -5]} intensity={0.7} />
      <CrystalModel
        ions={model.ions}
        bonds={model.bonds}
        radii={model.displayRadii}
        colors={colors}
        cellCenter={model.cellCenter}
        cellSize={model.cellSize}
        spin={spin}
      />
    </Canvas>
  );
}

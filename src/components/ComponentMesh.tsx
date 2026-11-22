import { useMemo, useRef } from 'react';
import type { ThreeEvent } from '@react-three/fiber';
import type { Mesh } from 'three';
import type { AssemblyDef, EngineComponentDef, ShapeType, Vec3 } from '../types/engine';
import { useEngineStore } from '../state/engineStore';

function ShapeGeometry({ shape }: { shape: ShapeType }) {
  switch (shape.kind) {
    case 'box':
      return <boxGeometry args={shape.size} />;
    case 'cylinder':
      return (
        <cylinderGeometry
          args={[shape.radiusTop, shape.radiusBottom, shape.height, shape.radialSegments ?? 16]}
        />
      );
    case 'sphere':
      return <sphereGeometry args={[shape.radius, 20, 16]} />;
    case 'torus':
      return <torusGeometry args={[shape.radius, shape.tube, 12, 24]} />;
    default:
      return null;
  }
}

interface ComponentMeshProps {
  def: EngineComponentDef;
  assembly: AssemblyDef;
  explosionLevel: number;
}

export function ComponentMesh({ def, assembly, explosionLevel }: ComponentMeshProps) {
  const selectedId = useEngineStore((s) => s.selectedId);
  const isolatedAssembly = useEngineStore((s) => s.isolatedAssembly);
  const select = useEngineStore((s) => s.select);
  const hoverRef = useRef<Mesh>(null);

  const isSelected = selectedId === def.id;
  const isDimmed = isolatedAssembly !== null && isolatedAssembly !== def.assembly;

  const explodedPosition = useMemo<Vec3>(() => {
    const [x, y, z] = def.position;
    const [dx, dy, dz] = assembly.explodeDirection;
    const d = assembly.explodeDistance * explosionLevel;
    return [x + dx * d, y + dy * d, z + dz * d];
  }, [def.position, assembly, explosionLevel]);

  const baseOpacity = def.opacity ?? 1;
  const opacity = isDimmed ? Math.min(baseOpacity, 0.06) : baseOpacity;
  const color = isSelected ? '#facc15' : def.color;

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    select(def.id);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    document.body.style.cursor = 'default';
  };

  const offsets: Vec3[] = [[0, 0, 0], ...(def.repeatOffsets ?? [])];

  return (
    <group
      position={explodedPosition}
      rotation={def.rotation ?? [0, 0, 0]}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {offsets.map((offset, i) => (
        <mesh key={i} ref={i === 0 ? hoverRef : undefined} position={offset}>
          <ShapeGeometry shape={def.shape} />
          <meshStandardMaterial
            key={`${color}-${opacity}`}
            color={color}
            transparent={opacity < 1}
            opacity={opacity}
            emissive={isSelected ? '#facc15' : '#000000'}
            emissiveIntensity={isSelected ? 0.5 : 0}
            depthWrite={opacity > 0.4}
          />
        </mesh>
      ))}
    </group>
  );
}

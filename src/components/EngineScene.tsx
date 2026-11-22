import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, GizmoHelper, GizmoViewport } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { EngineDef } from '../types/engine';
import { ComponentMesh } from './ComponentMesh';
import { useEngineStore } from '../state/engineStore';

interface EngineSceneProps {
  engine: EngineDef;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}

export function EngineScene({ engine, controlsRef }: EngineSceneProps) {
  const explosionLevel = useEngineStore((s) => s.explosionLevel);
  const select = useEngineStore((s) => s.select);
  const assemblyById = Object.fromEntries(engine.assemblies.map((a) => [a.id, a]));

  return (
    <Canvas
      camera={{ position: [95, 60, 95], fov: 45, near: 0.5, far: 500 }}
      onPointerMissed={() => select(null)}
    >
      <color attach="background" args={['#0b0e14']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[60, 80, 40]} intensity={1.1} castShadow={false} />
      <directionalLight position={[-60, 30, -40]} intensity={0.4} />
      <Suspense fallback={null}>
        <Environment preset="city" />
      </Suspense>

      {engine.components.map((def) => (
        <ComponentMesh
          key={def.id}
          def={def}
          assembly={assemblyById[def.assembly]}
          explosionLevel={explosionLevel}
        />
      ))}

      <gridHelper args={[160, 16, '#1f2937', '#161b22']} position={[0, -20, 0]} />

      <OrbitControls ref={controlsRef} makeDefault minDistance={20} maxDistance={260} />
      <GizmoHelper alignment="bottom-right" margin={[70, 70]}>
        <GizmoViewport axisColors={['#f87171', '#4ade80', '#60a5fa']} labelColor="black" />
      </GizmoHelper>
    </Canvas>
  );
}

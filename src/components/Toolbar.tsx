import type { RefObject } from 'react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { EngineDef } from '../types/engine';
import { useEngineStore } from '../state/engineStore';

interface ToolbarProps {
  engine: EngineDef;
  controlsRef: RefObject<OrbitControlsImpl | null>;
}

export function Toolbar({ engine, controlsRef }: ToolbarProps) {
  const explosionLevel = useEngineStore((s) => s.explosionLevel);
  const setExplosionLevel = useEngineStore((s) => s.setExplosionLevel);
  const isolatedAssembly = useEngineStore((s) => s.isolatedAssembly);
  const setIsolatedAssembly = useEngineStore((s) => s.setIsolatedAssembly);
  const reset = useEngineStore((s) => s.reset);

  const handleResetView = () => {
    reset();
    controlsRef.current?.reset();
  };

  const populatedAssemblies = engine.assemblies.filter(
    (a) => engine.components.some((c) => c.assembly === a.id),
  );
  const catalogueOnlyAssemblies = engine.assemblies.filter(
    (a) => !engine.components.some((c) => c.assembly === a.id),
  );

  return (
    <div className="toolbar">
      <div className="toolbar-row">
        <label htmlFor="explode">Exploded view</label>
        <input
          id="explode"
          type="range"
          min={0}
          max={100}
          value={Math.round(explosionLevel * 100)}
          onChange={(e) => setExplosionLevel(Number(e.target.value) / 100)}
        />
        <span className="toolbar-value">{Math.round(explosionLevel * 100)}%</span>
      </div>

      <div className="toolbar-row">
        <label htmlFor="isolate">Isolate assembly</label>
        <select
          id="isolate"
          value={isolatedAssembly ?? ''}
          onChange={(e) => setIsolatedAssembly(e.target.value || null)}
        >
          <option value="">All assemblies</option>
          {populatedAssemblies.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      <div className="toolbar-row toolbar-buttons">
        <button onClick={() => controlsRef.current?.reset()}>Reset camera</button>
        <button onClick={handleResetView}>Reset view</button>
      </div>

      <div className="toolbar-legend">
        <span><i style={{ background: '#3b82f6' }} /> Intake / cool</span>
        <span><i style={{ background: '#ef4444' }} /> Exhaust / hot</span>
        <span><i style={{ background: '#facc15' }} /> Selected</span>
      </div>

      {catalogueOnlyAssemblies.length > 0 && (
        <div className="toolbar-note">
          Catalogued but not yet modelled: {catalogueOnlyAssemblies.map((a) => a.name).join(', ')}
        </div>
      )}
    </div>
  );
}

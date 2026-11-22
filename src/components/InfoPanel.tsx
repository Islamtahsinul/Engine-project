import type { EngineDef } from '../types/engine';
import { useEngineStore } from '../state/engineStore';
import { MODEL_STATUS_LABEL, MODEL_STATUS_COLOR, confidenceDot } from '../data/modelStatusMeta';

interface InfoPanelProps {
  engine: EngineDef;
}

export function InfoPanel({ engine }: InfoPanelProps) {
  const selectedId = useEngineStore((s) => s.selectedId);
  const select = useEngineStore((s) => s.select);
  const component = engine.components.find((c) => c.id === selectedId);

  if (!component) {
    return (
      <aside className="info-panel info-panel-empty">
        <h2>{engine.name}</h2>
        <p className="disclaimer">{engine.disclaimer}</p>
        <p>Click any part of the engine to learn what it is and how it works.</p>
      </aside>
    );
  }

  const assembly = engine.assemblies.find((a) => a.id === component.assembly);
  const related = (component.relatedIds ?? [])
    .map((id) => engine.components.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  return (
    <aside className="info-panel">
      <span className="info-assembly">{assembly?.name}</span>
      <h2>{component.name}</h2>

      <div className="model-status-badge" style={{ borderColor: MODEL_STATUS_COLOR[component.modelStatus] }}>
        <span className="model-status-dot" style={{ background: MODEL_STATUS_COLOR[component.modelStatus] }} />
        {MODEL_STATUS_LABEL[component.modelStatus]}
      </div>

      <section className="provenance">
        <h3>Model provenance</h3>
        <p>{component.modelSource.geometryNote}</p>
        <p className="confidence-row">
          {confidenceDot(component.modelSource.scaleConfidence)} Scale confidence: {component.modelSource.scaleConfidence}
          {'  '}
          {confidenceDot(component.modelSource.shapeConfidence)} Shape confidence: {component.modelSource.shapeConfidence}
        </p>
        {component.modelSource.references && component.modelSource.references.length > 0 && (
          <ul className="reference-list">
            {component.modelSource.references.map((ref, i) => (
              <li key={i}>{ref}</li>
            ))}
          </ul>
        )}
        {(component.partNumber || component.quantity || component.tier) && (
          <p className="meta-row">
            {component.partNumber && <span>BMW part: {component.partNumber}</span>}
            {component.quantity && <span>Qty: {component.quantity}</span>}
            {component.tier && <span>Tier {component.tier}</span>}
          </p>
        )}
      </section>

      <section>
        <h3>Function</h3>
        <p>{component.info.function}</p>
      </section>

      <section>
        <h3>Location</h3>
        <p>{component.info.location}</p>
      </section>

      <section>
        <h3>Interaction</h3>
        <p>{component.info.interaction}</p>
      </section>

      {component.info.howItWorks && (
        <section>
          <h3>How it works</h3>
          <p>{component.info.howItWorks}</p>
        </section>
      )}

      {component.info.commonProblems && (
        <section>
          <h3>Common problems</h3>
          <p>{component.info.commonProblems}</p>
        </section>
      )}

      {component.info.importance && (
        <section>
          <h3>Why it matters</h3>
          <p>{component.info.importance}</p>
        </section>
      )}

      {related.length > 0 && (
        <section>
          <h3>Related components</h3>
          <div className="related-chips">
            {related.map((r) => (
              <button key={r.id} onClick={() => select(r.id)}>
                {r.name}
              </button>
            ))}
          </div>
        </section>
      )}
    </aside>
  );
}

# BMW N53B30 Engine — Accuracy-Tracked Digital Teardown

An interactive 3D learning tool for exploring how a BMW N53B30 inline-6 engine is built and how it works, built in the browser with React + Three.js. The long-term goal is a dimensionally accurate digital twin, built up component by component with tracked provenance — not a one-shot 3D model.

## Current engine: BMW N53B30 (confirmed)

3.0L naturally-aspirated inline-6 with direct injection ("High Precision Injection"), double VANOS, **no Valvetronic** (removed vs. the related N52 due to space taken by the direct-injection hardware in the head). See the project's research report (delivered in conversation) for full specs, sourcing, and the corrections made from an earlier, incorrect N52B25 assumption.

## This is an accuracy-tracked prototype, not a finished digital twin

Every component in [`src/data/engines/n53b30.ts`](src/data/engines/n53b30.ts) carries a **`modelStatus`** and **`modelSource`** — visible in the app's info panel as a status badge and a "Model provenance" section. Today, every component is `placeholder`: primitive boxes/cylinders, proportionally reasonable but not measured or CAD-derived. The schema (`src/types/engine.ts`) supports the full status ladder (`placeholder` → `reference_model` → `visually_reconstructed` → `dimensionally_reconstructed` → `verified_multi_reference` → `exact_cad_scan`), BMW part numbers, dimensions, mass, material, tier priority, and parent/child hierarchy — ready to be filled in as real geometry replaces placeholders, one component at a time. **Never read a component as more accurate than its badge says.**

## Tech stack

- **Vite + React + TypeScript**
- **Three.js** via `@react-three/fiber` and `@react-three/drei` (orbit camera controls, view gizmo)
- **Zustand** for selection / isolation / exploded-view state
- All current geometry is generated procedurally from the data-driven component schema — no external 3D model files yet

## Running locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (typically `http://localhost:5173`). Type-check with `npx tsc --noEmit -p tsconfig.app.json` (the bare `tsc --noEmit` at the repo root checks zero files, because the root `tsconfig.json` only holds project references — always point at `tsconfig.app.json` directly).

## Architecture

- `src/types/engine.ts` — the shared schema, including the provenance/parts-catalogue metadata (`modelStatus`, `modelSource`, `partNumber`, `dimensions`, `tier`, `parentId`/`childIds`, `removalOrder`/`installationOrder`, etc.)
- `src/data/engines/n53b30.ts` — the N53B30 component data and educational text
- `src/data/modelStatusMeta.ts` — display labels/colors for the model-status badge
- `src/geometry/kinematics.ts` — engine-agnostic slider-crank math (takes bore/stroke/rod-length as config, so any future engine's data file supplies its own)
- `src/state/engineStore.ts` — Zustand store for selected component, isolated assembly, and exploded-view level
- `src/components/EngineScene.tsx`, `ComponentMesh.tsx` — the R3F canvas and generic per-component renderer (selection highlight / isolation fade / exploded-view offset) — **unchanged from the original prototype**, since interaction architecture and engine data are deliberately decoupled
- `src/components/Toolbar.tsx`, `InfoPanel.tsx` — UI overlay, now including the model-status badge and provenance panel

Because the scene, info panel, and future quiz/lesson content all read from the same `EngineDef`, replacing a placeholder with real geometry means updating that one component's entry (shape + modelStatus + modelSource), not touching the interaction layer.

## Assembly hierarchy

Matches a parts-catalogue structure rather than a flat list:

```
N53B30
├── Short Block        (engine block, crankshaft, main bearings, 6 pistons, 6 rods)
├── Cylinder Head       (head casting, camshafts, valves, springs, valve cover)
├── Timing System        (chain/sprockets/tensioner — currently one bundled placeholder)
├── Fuel Injection System (direct injectors, HPFP, fuel rail — new vs. the old N52-based prototype)
├── Air Intake System     (manifold, throttle body — now correctly the primary airflow control, since there's no Valvetronic)
├── Exhaust System
├── Lubrication System    (catalogued, not yet modelled)
├── Cooling System        (catalogued, not yet modelled)
└── Electrical / Ignition (catalogued, not yet modelled)
```

## Known limitations / not yet built

- All geometry is `placeholder` status — see the in-app provenance panel per component for exactly what's approximate about each one
- No BMW CAD/scan data has been sourced yet; see the project's feasibility report for the investigation and recommended first real component
- Timing system is one bundled placeholder standing in for the chain, both sprockets, guides and tensioner (these should become separate Tier-1 components)
- Lubrication, cooling, and electrical/ignition systems are catalogued in the assembly hierarchy but have no components yet
- No animation, multi-level explosion, cutaway mode, disassembly sequencing UI, guided lessons, assembly mode, or quiz mode yet — the data schema (`removalOrder`/`installationOrder`/`childIds`) is structured to support a future teardown sequence, but no UI consumes it yet

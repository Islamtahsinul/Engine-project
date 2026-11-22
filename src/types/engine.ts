// Core data model. Every 3D component and every piece of educational text
// flows from this schema — the scene, info panel, and (later) quiz/lesson
// modes all read the same EngineDef rather than duplicating data.

export type Vec3 = [number, number, number];

export type ShapeType =
  | { kind: 'box'; size: Vec3 }
  | { kind: 'cylinder'; radiusTop: number; radiusBottom: number; height: number; radialSegments?: number }
  | { kind: 'sphere'; radius: number }
  | { kind: 'torus'; radius: number; tube: number };

export interface ComponentInfo {
  function: string;
  location: string;
  interaction: string;
  howItWorks?: string;
  commonProblems?: string;
  importance?: string;
}

/**
 * How this component's 3D geometry was produced, ordered roughly from least
 * to most trustworthy. This is surfaced in the UI — see ModelSource below —
 * so "looks detailed" is never mistaken for "is accurate". Never upgrade a
 * component's status without the evidence the label claims.
 */
export type ModelStatus =
  | 'placeholder' // generic primitive (box/cylinder), position/proportions only approximately representative
  | 'reference_model' // a real (often non-BMW-specific) CAD/mesh used as a stand-in shape
  | 'visually_reconstructed' // shape rebuilt from photos/reference imagery, dimensions not verified
  | 'dimensionally_reconstructed' // shape built from real measurements, technical drawings or multiple physical references
  | 'verified_multi_reference' // cross-checked against several independent reliable sources
  | 'exact_cad_scan'; // manufacturer CAD, accurate 3D scan, or complete engineering measurement set

export interface ModelSource {
  /** Plain-language note on where the geometry actually came from */
  geometryNote: string;
  scaleConfidence: 'low' | 'medium' | 'high';
  shapeConfidence: 'low' | 'medium' | 'high';
  /** Citations / reference material used, if any */
  references?: string[];
}

export interface Dimensions {
  /** millimetres, matching how BMW technical data is normally published */
  lengthMm?: number;
  widthMm?: number;
  heightMm?: number;
  diameterMm?: number;
}

export interface EngineComponentDef {
  id: string;
  name: string;
  /** Which major assembly this belongs to, e.g. 'short_block', 'cylinder_head' */
  assembly: string;
  /** Base position in the assembled engine (engine-local units — see SCALE_NOTE in the engine data file) */
  position: Vec3;
  rotation?: Vec3;
  shape: ShapeType;
  /** Extra copies of the same shape at these local offsets, sharing one id/selection (e.g. 6 valves) */
  repeatOffsets?: Vec3[];
  color: string;
  opacity?: number;
  info: ComponentInfo;
  relatedIds?: string[];

  // --- Parts-catalogue / provenance metadata (Phase: N53B30 accuracy program) ---
  /** BMW part number, where known/recorded. Absence does not imply the part is fictional — just not yet catalogued. */
  partNumber?: string;
  parentId?: string | null;
  childIds?: string[];
  quantity?: number;
  modelStatus: ModelStatus;
  modelSource: ModelSource;
  dimensions?: Dimensions;
  massGrams?: number;
  material?: string;
  /** Position in a future teardown sequence; lower removes first. Data-only for now — no disassembly UI yet. */
  removalOrder?: number;
  installationOrder?: number;
  fasteners?: string[];
  /** Modelling priority tier: 1 = core mechanical, 2 = N53-specific systems, 3 = supporting systems, 4 = detail */
  tier?: 1 | 2 | 3 | 4;
  /** Other N53/N52 engine variants this exact part is shared with, where known */
  compatibleVariants?: string[];
}

export interface AssemblyDef {
  id: string;
  name: string;
  /** Direction major assemblies move apart in the exploded view */
  explodeDirection: Vec3;
  explodeDistance: number;
}

export interface EngineDef {
  id: string;
  name: string;
  /** Provisional / confirmed — surfaced in the UI so accuracy claims stay honest */
  verificationStatus: 'provisional' | 'confirmed';
  disclaimer: string;
  assemblies: AssemblyDef[];
  components: EngineComponentDef[];
}

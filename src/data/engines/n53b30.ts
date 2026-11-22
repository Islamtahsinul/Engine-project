import type { EngineDef, EngineComponentDef, ModelSource, Vec3 } from '../../types/engine';
import { computeCrankPose, cylinderX } from '../../geometry/kinematics';

// ---------------------------------------------------------------------------
// SCALE NOTE: this prototype still uses the original interaction-demo scale
// (1 unit ~= 1cm, proportional but not yet a verified 1:1 SI reconstruction).
// The project's long-term target is a true 1:1 engineering scale (1 unit = 1m,
// or another explicit consistent unit) once real component geometry replaces
// these placeholders — see the accuracy roadmap in the project report for why
// that migration happens alongside geometry, not before it.
// ---------------------------------------------------------------------------

// Global crank angle frozen at a non-zero value so the six pistons sit at
// visually distinct heights, illustrating the 120-degree throw spacing.
const GLOBAL_ANGLE_DEG = 30;

// N53B30 bore/stroke (Wikipedia/enginecode.uk aggregated specs; treat as
// "reference-grade" rather than "manufacturer-exact" — see report).
const BORE = 8.5; // 85mm
const STROKE = 8.8; // 88mm
const CRANK_RADIUS = STROKE / 2; // 4.4
// Rod length is NOT independently verified for the N53 — this is a
// proportionally reasonable placeholder (~1.7x stroke), not a measurement.
const ROD_LENGTH = 15;
const CYL_SPACING = 9.1; // representative bore spacing, not a verified figure
const CRANK_CENTER_Y = -8;

const crankConfig = { crankRadius: CRANK_RADIUS, rodLength: ROD_LENGTH, crankCenterY: CRANK_CENTER_Y, cylSpacing: CYL_SPACING };

const BLOCK_LENGTH = 62;
const DECK_Y = 10; // top of block, where the head sits
const BLOCK_BOTTOM_Y = -14;
const BLOCK_DEPTH = 22;
const HEAD_HEIGHT = 10;
const REAR_X = BLOCK_LENGTH / 2 + 4; // timing chain end (this BMW inline-6 family puts it here, not the front)

const cylIndices = [0, 1, 2, 3, 4, 5];

// --- Standard provenance stamps, reused across components of similar status ---

const PLACEHOLDER_SOURCE = (note: string): ModelSource => ({
  geometryNote: note,
  scaleConfidence: 'low',
  shapeConfidence: 'low',
  references: [],
});

const PLACEHOLDER_SOURCE_PROPORTIONAL = (note: string): ModelSource => ({
  geometryNote: note,
  scaleConfidence: 'medium',
  shapeConfidence: 'low',
  references: [
    'BMW N53B30 bore/stroke/compression from aggregated public engine-spec databases (enginecode.uk, Wikipedia) — not manufacturer CAD or drawings.',
  ],
});

function pistonComponents(): EngineComponentDef[] {
  return cylIndices.map((i) => {
    const pose = computeCrankPose(i, GLOBAL_ANGLE_DEG, crankConfig);
    return {
      id: `piston_${i + 1}`,
      name: `Piston ${i + 1}`,
      assembly: 'short_block',
      parentId: 'engine_block',
      tier: 1,
      quantity: 1,
      position: [cylinderX(i, CYL_SPACING), pose.pistonY, 0] as Vec3,
      shape: { kind: 'cylinder', radiusTop: BORE / 2, radiusBottom: BORE / 2, height: 5.5, radialSegments: 24 },
      color: '#d1d5db',
      modelStatus: 'placeholder',
      modelSource: PLACEHOLDER_SOURCE_PROPORTIONAL(
        'Flat-topped placeholder cylinder sized to the real 85mm bore. This is a known inaccuracy: N53 pistons almost certainly have a shaped (bowl/dish) crown to direct the fuel spray plume for stratified-charge direct injection at part load — a real GDI-family feature this placeholder does not yet represent.',
      ),
      dimensions: { diameterMm: 85 },
      material: 'Cast aluminium alloy (typical for this engine family; not confirmed against N53-specific technical data)',
      info: {
        function: 'Converts the pressure of combustion into a linear (up-down) force inside the cylinder bore.',
        location: `Cylinder ${i + 1} of 6, sliding inside the bore machined into the engine block.`,
        interaction: `Connected to Connecting Rod ${i + 1} via a piston pin (gudgeon pin); the rod transmits its motion to the crankshaft.`,
        howItWorks: 'Piston rings seal against the cylinder wall so combustion pressure above the piston pushes it down rather than leaking past. On a direct-injection engine like the N53, the crown shape also has to manage the fuel spray pattern at light load, not just seal and transmit force.',
        commonProblems: 'Direct-injection engines in general are more prone to piston-crown/ring-land carbon buildup than port-injected engines, since fuel no longer washes the intake valves and upper cylinder the way it does with port injection.',
        importance: 'Without a sealing piston with the correct crown geometry, the cylinder cannot build compression or manage the injected fuel spray correctly.',
      },
      relatedIds: [`connecting_rod_${i + 1}`, 'crankshaft', 'engine_block', 'direct_injectors'],
    };
  });
}

function rodComponents(): EngineComponentDef[] {
  return cylIndices.map((i) => {
    const pose = computeCrankPose(i, GLOBAL_ANGLE_DEG, crankConfig);
    return {
      id: `connecting_rod_${i + 1}`,
      name: `Connecting Rod ${i + 1}`,
      assembly: 'short_block',
      parentId: 'crankshaft',
      tier: 1,
      quantity: 1,
      position: [cylinderX(i, CYL_SPACING), pose.rodMidY, pose.rodMidZ] as Vec3,
      rotation: [pose.rodTiltRad, 0, 0] as Vec3,
      shape: { kind: 'box', size: [1.6, pose.rodLength, 1.6] },
      color: '#60a5fa',
      modelStatus: 'placeholder',
      modelSource: PLACEHOLDER_SOURCE('Simple box standing in for a forged/trapezoidal rod shape. Length is a proportional estimate, not a verified BMW dimension.'),
      material: 'Forged steel (typical for this engine family; not confirmed against N53-specific technical data)',
      info: {
        function: 'Transmits force from the piston to the crankshaft, converting the piston\'s linear motion into the crankshaft\'s rotary motion.',
        location: `Inside cylinder ${i + 1}, connecting Piston ${i + 1} (top, via a pin) to a crank pin on the crankshaft (bottom).`,
        interaction: `Pivots at both ends — at the piston pin above, and at the crankshaft's rotating crank pin below — which is why it tilts slightly as the crank turns.`,
        howItWorks: 'As the crank pin sweeps around in a circle, the rod\'s small angular swing lets a purely vertical piston motion drive a purely rotary crank motion.',
        commonProblems: 'Rod bearing wear (from oil starvation or age) causes a knocking sound under load; a catastrophically failed rod bearing can let a rod break through the block ("thrown rod").',
        importance: 'This is the mechanical link between "the explosion happened" and "the crankshaft turns" — without it there is no way to extract rotational power from combustion.',
      },
      relatedIds: [`piston_${i + 1}`, 'crankshaft'],
    };
  });
}

const engineBlock: EngineComponentDef = {
  id: 'engine_block',
  name: 'Engine Block',
  assembly: 'short_block',
  parentId: null,
  childIds: ['crankshaft', 'main_bearings', ...cylIndices.map((i) => `piston_${i + 1}`)],
  tier: 1,
  quantity: 1,
  position: [0, (DECK_Y + BLOCK_BOTTOM_Y) / 2, 0],
  shape: { kind: 'box', size: [BLOCK_LENGTH, DECK_Y - BLOCK_BOTTOM_Y, BLOCK_DEPTH] },
  color: '#6b7280',
  opacity: 0.35,
  modelStatus: 'placeholder',
  modelSource: PLACEHOLDER_SOURCE_PROPORTIONAL(
    'Plain box sized to a proportionally reasonable 6-cylinder block envelope using the real 85mm bore / 91mm-class bore spacing. Real N53 block casting shape (water jackets, mounting bosses, sump rail, bellhousing face) is not represented.',
  ),
  info: {
    function: 'The structural foundation of the engine: houses the six cylinder bores, holds the crankshaft, and carries coolant and oil passages.',
    location: 'The lower/central structure of the engine — everything else bolts to it directly or indirectly.',
    interaction: 'Holds the crankshaft via the main bearings, the pistons via the cylinder bores, and the cylinder head via the head bolts along its top deck.',
    howItWorks: 'This engine family (N52/N53/N54/N55) is notable for a magnesium-outer/aluminium-inner composite construction — magnesium saves weight, while an aluminium insert (with a wear-resistant bore coating) handles the heat and friction of the cylinder walls directly. This is carried over from the N52 with reasonable confidence, but has not been independently verified specifically for the N53B30 block casting.',
    commonProblems: 'Generally very durable; the composite construction means it cannot be conventionally bored oversize for a rebuild.',
    importance: 'It is the one part every other assembly depends on — if the block is compromised, nothing else can be mounted or sealed correctly.',
  },
  relatedIds: ['crankshaft', 'cylinder_head', 'main_bearings'],
};

const crankshaft: EngineComponentDef = {
  id: 'crankshaft',
  name: 'Crankshaft',
  assembly: 'short_block',
  parentId: 'engine_block',
  childIds: cylIndices.map((i) => `connecting_rod_${i + 1}`),
  tier: 1,
  quantity: 1,
  position: [0, CRANK_CENTER_Y, 0],
  rotation: [0, 0, Math.PI / 2],
  shape: { kind: 'cylinder', radiusTop: 2.3, radiusBottom: 2.3, height: BLOCK_LENGTH - 6, radialSegments: 20 },
  color: '#3f3f46',
  modelStatus: 'placeholder',
  modelSource: PLACEHOLDER_SOURCE_PROPORTIONAL('Plain cylinder standing in for a real forged crankshaft with 6 offset throws, counterweights and oil drillings. Overall length is proportional to the real 91mm-class bore spacing; throw radius is derived from the real 88mm stroke.'),
  dimensions: { lengthMm: (BLOCK_LENGTH - 6) * 10 },
  material: 'Forged steel (typical for this engine family; not confirmed against N53-specific technical data)',
  info: {
    function: 'Converts the reciprocating (up-down) motion of the six pistons, via their connecting rods, into the rotational motion that ultimately drives the wheels.',
    location: 'Runs the full length of the engine block, along its bottom, supported by 7 main bearings.',
    interaction: 'Driven by all 6 connecting rods; drives the timing chain (to the camshafts, and to the high-pressure fuel pump) at the rear, and the flywheel/clutch or torque converter at the transmission end.',
    howItWorks: 'It has 6 offset "crank pins" (throws) — on an inline-6, cylinder pairs 1&6, 2&5 and 3&4 share a throw angle, spaced 120 degrees apart, which is what gives an inline-6 its smooth, evenly spaced power delivery (a power stroke every 120 degrees of rotation).',
    commonProblems: 'Rare on this engine family itself; more commonly the rod/main bearings that support it wear over very high mileage or with poor oil maintenance.',
    importance: 'This is the single component that turns combustion into usable rotary power — every other reciprocating part exists to serve the crankshaft.',
  },
  relatedIds: ['engine_block', 'main_bearings', 'timing_chain'],
};

const mainBearings: EngineComponentDef = {
  id: 'main_bearings',
  name: 'Main Bearings',
  assembly: 'short_block',
  parentId: 'engine_block',
  tier: 1,
  quantity: 7,
  position: [0, CRANK_CENTER_Y, 0],
  shape: { kind: 'cylinder', radiusTop: 2.6, radiusBottom: 2.6, height: 1.1, radialSegments: 20 },
  repeatOffsets: [0, 1, 2, 3, 4, 5, 6].map((i) => [((i - 3) * BLOCK_LENGTH) / 7, 0, 0] as Vec3),
  color: '#a1a1aa',
  modelStatus: 'placeholder',
  modelSource: PLACEHOLDER_SOURCE('Generic collar shapes at evenly spaced positions; real BMW main bearing shell geometry, count-specific spacing and oil groove detail not modelled.'),
  info: {
    function: 'Thin shells of soft bearing material that let the crankshaft spin freely inside the block while carrying enormous combustion loads.',
    location: '7 positions along the block, between and around the crankshaft\'s main journals.',
    interaction: 'Sit between the crankshaft and the block\'s bearing saddles/caps; fed continuously by pressurised oil from the lubrication system.',
    howItWorks: 'A microscopically thin film of pressurised oil keeps the bearing surface and the crank journal from ever touching directly — this "hydrodynamic" oil film is what prevents metal-on-metal wear.',
    commonProblems: 'Oil starvation (low oil level, failed oil pump, or infrequent oil changes) is the classic cause of bearing failure, heard as a deep knocking sound.',
    importance: 'If a main bearing fails, the crankshaft can seize solid or move enough to destroy the block — one of the few failures that ends an engine\'s life outright.',
  },
  relatedIds: ['crankshaft', 'engine_block'],
};

const cylinderHead: EngineComponentDef = {
  id: 'cylinder_head',
  name: 'Cylinder Head',
  assembly: 'cylinder_head',
  parentId: 'engine_block',
  childIds: ['camshaft_intake', 'camshaft_exhaust', 'intake_valves', 'exhaust_valves', 'valve_springs', 'valve_cover', 'direct_injectors'],
  tier: 1,
  quantity: 1,
  position: [0, DECK_Y + HEAD_HEIGHT / 2, 0],
  shape: { kind: 'box', size: [BLOCK_LENGTH - 4, HEAD_HEIGHT, BLOCK_DEPTH - 2] },
  color: '#9ca3af',
  opacity: 0.35,
  modelStatus: 'placeholder',
  modelSource: PLACEHOLDER_SOURCE(
    'Plain box. This is one of the least accurate placeholders in the model: the real N53 head casting is significantly different from an N52 head — it has no Valvetronic eccentric-shaft housing, but does have extra bosses/passages for the side-mounted direct injectors and the cam-driven high-pressure fuel pump. None of that shape is represented yet.',
  ),
  info: {
    function: 'Seals the top of the cylinders and houses the valves, camshafts and VANOS units that control airflow and combustion timing in each cylinder.',
    location: 'Bolted to the top deck of the engine block.',
    interaction: 'Forms the combustion chamber roof together with the block and piston; carries the intake valves (fed by the intake manifold) and exhaust valves (feeding the exhaust manifold), plus the direct fuel injectors that spray straight into each cylinder.',
    howItWorks: 'An aluminium alloy casting with precision-machined ports and valve seats. Unlike the N52, the N53 head has no Valvetronic mechanism — BMW removed it because there was no room left in the head once the direct-injection hardware (injectors, higher-pressure fuel rail, HPFP drive) was added. Both camshafts still carry double VANOS for variable valve timing.',
    commonProblems: 'Valve cover gasket leaks are a common wear item over time; the direct-injection side of this head (injector seals, HPFP drive) is a more N53-specific wear area than anything inherited from the N52 head design.',
    importance: 'Poor sealing here means lost compression and power; getting the valve timing, injector position and combustion chamber shape right is central to how this specific engine burns fuel.',
  },
  relatedIds: ['engine_block', 'camshaft_intake', 'camshaft_exhaust', 'intake_valves', 'exhaust_valves', 'direct_injectors'],
};

const camshaftIntake: EngineComponentDef = {
  id: 'camshaft_intake',
  name: 'Intake Camshaft',
  assembly: 'cylinder_head',
  parentId: 'cylinder_head',
  tier: 1,
  quantity: 1,
  position: [0, DECK_Y + HEAD_HEIGHT - 1.5, 4.5],
  rotation: [0, 0, Math.PI / 2],
  shape: { kind: 'cylinder', radiusTop: 1.3, radiusBottom: 1.3, height: BLOCK_LENGTH - 10, radialSegments: 16 },
  color: '#14b8a6',
  modelStatus: 'placeholder',
  modelSource: PLACEHOLDER_SOURCE('Plain rod shape; real cam lobe profiles, VANOS adjuster geometry and any HPFP-drive lobes are not modelled.'),
  info: {
    function: 'A rotating shaft with lobes that push each intake valve open at the correct point in the cycle, then let it spring closed.',
    location: 'Along the top of the cylinder head, on the intake (manifold) side.',
    interaction: 'Driven by the timing chain at a fixed 2:1 ratio to the crankshaft (camshafts turn once per two crank revolutions); its phase relative to the crank is adjusted by the intake VANOS unit.',
    howItWorks: 'Each lobe\'s shape dictates how far and for how long its valve opens — on the N53 this profile is fixed (there is no Valvetronic to vary lift). Double-VANOS can still rotate this camshaft a few degrees relative to the crank in real time, letting the ECU advance or retard intake valve timing for the current engine speed and load; cylinder filling itself is controlled mainly by the throttle body, not the camshaft.',
    commonProblems: 'Cam position sensors and VANOS solenoids are more common failure points than the camshaft itself.',
    importance: 'Its lobe profile and VANOS-adjusted timing directly shape how much air the engine breathes at any given RPM — central to both power and efficiency.',
  },
  relatedIds: ['cylinder_head', 'intake_valves', 'timing_chain'],
};

const camshaftExhaust: EngineComponentDef = {
  ...camshaftIntake,
  id: 'camshaft_exhaust',
  name: 'Exhaust Camshaft',
  position: [0, DECK_Y + HEAD_HEIGHT - 1.5, -4.5],
  color: '#2dd4bf',
  modelSource: PLACEHOLDER_SOURCE(
    'Plain rod shape. This engine family typically drives the high-pressure fuel pump off a dedicated lobe on one of the camshafts (commonly the exhaust cam on related N5x direct-injection engines) — treat that as a plausible but unconfirmed detail for the N53B30 specifically, and it is not modelled here.',
  ),
  info: {
    ...camshaftIntake.info,
    function: 'A rotating shaft with lobes that push each exhaust valve open to release spent combustion gases.',
    location: 'Along the top of the cylinder head, on the exhaust (manifold) side.',
    interaction: 'Driven by the same timing chain as the intake camshaft; its own VANOS unit adjusts exhaust valve timing independently of the intake side. May also carry the drive lobes for the high-pressure fuel pump (unconfirmed for this specific engine — see model source).',
  },
  relatedIds: ['cylinder_head', 'exhaust_valves', 'timing_chain', 'high_pressure_fuel_pump'],
};

const intakeValves: EngineComponentDef = {
  id: 'intake_valves',
  name: 'Intake Valves',
  assembly: 'cylinder_head',
  parentId: 'cylinder_head',
  tier: 1,
  quantity: 12,
  position: [cylinderX(0, CYL_SPACING), DECK_Y + HEAD_HEIGHT / 2, 3],
  shape: { kind: 'cylinder', radiusTop: 0.7, radiusBottom: 0.7, height: 8, radialSegments: 12 },
  repeatOffsets: cylIndices.slice(1).map((i) => [cylinderX(i, CYL_SPACING) - cylinderX(0, CYL_SPACING), 0, 0] as Vec3),
  color: '#3b82f6',
  modelStatus: 'placeholder',
  modelSource: PLACEHOLDER_SOURCE('Plain rods; real valve head/stem profile and valvetrain actuation hardware (bucket tappet or roller finger follower — not yet confirmed which, for this specific engine) not modelled.'),
  info: {
    function: 'Open to admit the air charge into the cylinder, then seal the combustion chamber shut for compression and combustion.',
    location: '2 per cylinder (12 total) on the intake side of the cylinder head.',
    interaction: 'Pushed open by the intake camshaft lobes against valve spring pressure.',
    howItWorks: 'Unlike the N52, the N53 has no Valvetronic — these valves always open to the camshaft\'s fixed lift profile. The amount of air entering the cylinder is instead controlled mainly by the throttle body butterfly, with VANOS adjusting valve timing (not lift) to fine-tune cylinder filling at different engine speeds.',
    commonProblems: 'Because fuel is injected directly into the cylinder rather than sprayed over these valves (as with port injection), there is no fuel wash to keep carbon from building up on the back of the valve — direct-injection engines are generally more prone to intake valve carbon deposits than port-injected ones like the N52.',
    importance: 'A valve that seals poorly causes a compression leak in that cylinder — a common cause of a rough-running or misfiring cylinder.',
  },
  relatedIds: ['camshaft_intake', 'valve_springs', 'cylinder_head', 'direct_injectors'],
};

const exhaustValves: EngineComponentDef = {
  id: 'exhaust_valves',
  name: 'Exhaust Valves',
  assembly: 'cylinder_head',
  parentId: 'cylinder_head',
  tier: 1,
  quantity: 12,
  position: [cylinderX(0, CYL_SPACING), DECK_Y + HEAD_HEIGHT / 2, -3],
  shape: { kind: 'cylinder', radiusTop: 0.65, radiusBottom: 0.65, height: 8, radialSegments: 12 },
  repeatOffsets: cylIndices.slice(1).map((i) => [cylinderX(i, CYL_SPACING) - cylinderX(0, CYL_SPACING), 0, 0] as Vec3),
  color: '#ef4444',
  modelStatus: 'placeholder',
  modelSource: PLACEHOLDER_SOURCE('Plain rods standing in for the real valve/seat geometry.'),
  info: {
    function: 'Open to let burnt combustion gases escape into the exhaust manifold, then seal shut again for the next cycle.',
    location: '2 per cylinder (12 total) on the exhaust side of the cylinder head.',
    interaction: 'Pushed open by the exhaust camshaft lobes; their timing is set by the exhaust-side VANOS unit.',
    howItWorks: 'These run hotter than intake valves (exposed to combustion gas as it exits), so they and their seats are made from more heat-resistant alloys.',
    commonProblems: 'Exhaust valve seat recession or burnt valves are uncommon on a well-maintained example but can occur with running issues (e.g. a persistently lean mixture).',
    importance: 'If an exhaust valve cannot seal, compression bleeds out through the exhaust port during compression/combustion — a classic cause of a dead cylinder.',
  },
  relatedIds: ['camshaft_exhaust', 'valve_springs', 'cylinder_head'],
};

const valveSprings: EngineComponentDef = {
  id: 'valve_springs',
  name: 'Valve Springs',
  assembly: 'cylinder_head',
  parentId: 'cylinder_head',
  tier: 1,
  quantity: 24,
  position: [cylinderX(0, CYL_SPACING), DECK_Y + HEAD_HEIGHT - 1, 3],
  shape: { kind: 'cylinder', radiusTop: 1.1, radiusBottom: 1.1, height: 2.2, radialSegments: 12 },
  repeatOffsets: [
    ...cylIndices.slice(1).map((i) => [cylinderX(i, CYL_SPACING) - cylinderX(0, CYL_SPACING), 0, 0] as Vec3),
    ...cylIndices.map((i) => [cylinderX(i, CYL_SPACING) - cylinderX(0, CYL_SPACING), 0, -6] as Vec3),
  ],
  color: '#fbbf24',
  modelStatus: 'placeholder',
  modelSource: PLACEHOLDER_SOURCE('Generic coil-shaped stand-in.'),
  info: {
    function: 'Close each valve firmly and quickly after the camshaft lobe releases it, keeping the valve sealed against its seat until it is due to open again.',
    location: 'Coiled around each valve stem, between the cylinder head and the valve\'s retainer, under both intake and exhaust valves.',
    interaction: 'Compressed by the camshaft (via a tappet or follower) as the valve opens; their stored energy snaps the valve shut as the cam lobe rotates past.',
    howItWorks: 'The spring must be stiff enough to keep the valve following the cam lobe\'s profile even at high RPM, without letting the valve "float" (fail to close in time).',
    commonProblems: 'Springs can weaken very gradually over a long service life, though this is uncommon within a normal ownership period.',
    importance: 'Without spring force, valves would not reseal reliably, causing compression loss and eventually valve-to-piston contact risk.',
  },
  relatedIds: ['intake_valves', 'exhaust_valves'],
};

const valveCover: EngineComponentDef = {
  id: 'valve_cover',
  name: 'Valve Cover',
  assembly: 'cylinder_head',
  parentId: 'cylinder_head',
  tier: 4,
  quantity: 1,
  position: [0, DECK_Y + HEAD_HEIGHT + 2, 0],
  shape: { kind: 'box', size: [BLOCK_LENGTH - 6, 4, BLOCK_DEPTH - 4] },
  color: '#1f2937',
  modelStatus: 'placeholder',
  modelSource: PLACEHOLDER_SOURCE('Plain box; real cover has coil towers, breather ports and mounting bosses not represented.'),
  info: {
    function: 'Seals the top of the cylinder head, keeping oil in and contaminants out of the camshaft/valve area.',
    location: 'The topmost external cover of the engine, directly above the cylinder head.',
    interaction: 'Bolts to the cylinder head with a gasket in between; carries the ignition coil mounting points and oil filler cap.',
    commonProblems: 'The valve cover gasket is a very common source of minor oil seepage/leaks as it ages and hardens.',
    importance: 'A failed gasket here is a common (and usually inexpensive) oil leak source, but is not a serious mechanical problem.',
  },
  relatedIds: ['cylinder_head'],
};

const timingChain: EngineComponentDef = {
  id: 'timing_chain',
  name: 'Timing Chain',
  assembly: 'timing',
  parentId: 'crankshaft',
  tier: 1,
  quantity: 1,
  position: [REAR_X, (DECK_Y + CRANK_CENTER_Y) / 2, 0],
  shape: { kind: 'box', size: [1.2, DECK_Y - CRANK_CENTER_Y + 4, 10] },
  color: '#f59e0b',
  opacity: 0.6,
  modelStatus: 'placeholder',
  modelSource: PLACEHOLDER_SOURCE(
    'Flat schematic panel bundling the chain, both sprockets, the tensioner and the guide rails into one placeholder. These should become separate Tier-1 components (timing sprockets, timing guides, timing tensioner) in the next data pass, per the requested parts hierarchy.',
  ),
  info: {
    function: 'Keeps the camshafts turning in exact, fixed relationship to the crankshaft (at half crank speed) so valves open and close at the right point in the cycle — and, on this engine, also drives the high-pressure fuel pump indirectly via the camshaft.',
    location: 'Unusually for a BMW engine, at the transmission (rear) end rather than the front — this engine family shares that layout with the N52 — shown here schematically as a flat panel standing in for the chain, its sprockets and guide rails.',
    interaction: 'Wraps around a sprocket on the crankshaft and sprockets on both camshafts; tensioned by a hydraulic chain tensioner and steered by plastic guide rails.',
    howItWorks: 'A worn guide rail or weakening tensioner lets the chain go slack, which can cause a rattle on startup and, if far enough gone, let valve timing skip.',
    commonProblems: 'Timing chain guides and the tensioner are a well-documented wear point across this whole BMW inline-6 family (N52/N53/N54/N55), especially with extended oil-change intervals.',
    importance: 'If the chain skips a tooth or breaks, valve timing is lost and, on an interference engine, pistons and valves can collide — a severe failure.',
  },
  relatedIds: ['crankshaft', 'camshaft_intake', 'camshaft_exhaust', 'high_pressure_fuel_pump'],
};

const intakeManifold: EngineComponentDef = {
  id: 'intake_manifold',
  name: 'Intake Manifold',
  assembly: 'intake',
  parentId: null,
  tier: 2,
  quantity: 1,
  position: [-6, DECK_Y + HEAD_HEIGHT / 2 + 2, BLOCK_DEPTH / 2 + 8],
  shape: { kind: 'box', size: [BLOCK_LENGTH - 18, 7, 12] },
  color: '#38bdf8',
  opacity: 0.7,
  modelStatus: 'placeholder',
  modelSource: PLACEHOLDER_SOURCE('Plain box.'),
  info: {
    function: 'Distributes filtered air from the throttle body evenly to each of the 6 intake ports. Carries air only — no fuel, since injection happens directly in the cylinder.',
    location: 'Mounted to the intake side of the cylinder head (opposite the exhaust manifold).',
    interaction: 'Receives air from the throttle body; feeds each cylinder\'s intake port.',
    howItWorks: 'On this engine family this is typically a lightweight composite (thermoplastic) manifold rather than metal, reducing weight and helping insulate intake air from engine heat — carried over from the N52 with medium confidence, not independently verified for the N53.',
    commonProblems: 'Vacuum leaks at the manifold gaskets can cause rough idle or a check-engine light.',
    importance: 'Uneven air distribution between cylinders here would cause some cylinders to run leaner or richer than others — more consequential on a direct-injection engine that also runs stratified-lean at part load.',
  },
  relatedIds: ['throttle_body', 'cylinder_head', 'exhaust_manifold'],
};

const throttleBody: EngineComponentDef = {
  id: 'throttle_body',
  name: 'Throttle Body',
  assembly: 'intake',
  parentId: null,
  tier: 2,
  quantity: 1,
  position: [-26, DECK_Y + HEAD_HEIGHT / 2 + 2, BLOCK_DEPTH / 2 + 8],
  rotation: [Math.PI / 2, 0, 0],
  shape: { kind: 'cylinder', radiusTop: 2.6, radiusBottom: 2.6, height: 4, radialSegments: 20 },
  color: '#0ea5e9',
  modelStatus: 'placeholder',
  modelSource: PLACEHOLDER_SOURCE('Plain cylinder.'),
  info: {
    function: 'Meters how much air enters the intake system — the primary control of cylinder air charge on this engine.',
    location: 'At the inlet end of the intake manifold, fed by the air intake duct/filter housing.',
    interaction: 'Feeds the intake manifold, which distributes air to all 6 cylinders.',
    howItWorks: 'This is an important correction from the related N52 engine: the N52 mostly bypasses its throttle body using Valvetronic (variable valve lift) to control airload, so its throttle stays close to fully open in normal driving. The N53 has no Valvetronic, so this throttle body is back to being the primary, conventional airflow control device — much closer to how a traditional non-Valvetronic engine works, just paired with direct injection and VANOS.',
    importance: 'A stuck or dirty throttle body has a bigger effect on this engine\'s drivability than on a Valvetronic engine, precisely because it is the primary (not backup) load control.',
  },
  relatedIds: ['intake_manifold'],
};

const exhaustManifold: EngineComponentDef = {
  id: 'exhaust_manifold',
  name: 'Exhaust Manifold',
  assembly: 'exhaust',
  parentId: null,
  tier: 3,
  quantity: 6,
  position: [cylinderX(0, CYL_SPACING), DECK_Y - 4, -(BLOCK_DEPTH / 2 + 6)],
  shape: { kind: 'cylinder', radiusTop: 1.3, radiusBottom: 1.3, height: 7, radialSegments: 14 },
  repeatOffsets: cylIndices.slice(1).map((i) => [cylinderX(i, CYL_SPACING) - cylinderX(0, CYL_SPACING), 0, 0] as Vec3),
  color: '#f97316',
  modelStatus: 'placeholder',
  modelSource: PLACEHOLDER_SOURCE('6 individual riser stubs; real shared collector geometry not modelled.'),
  info: {
    function: 'Collects the hot exhaust gas leaving each cylinder\'s exhaust port and channels it toward the front pipe, catalytic converter and exhaust system.',
    location: 'Bolted to the exhaust side of the cylinder head, opposite the intake manifold.',
    interaction: 'Receives gas from each cylinder\'s exhaust valve; feeds the exhaust system (front pipe, catalytic converters, silencers) further downstream.',
    howItWorks: 'Shown here as 6 individual risers for clarity — on the real engine these merge into shared collector pipes (not modelled in this simplified view) before reaching a single front pipe.',
    commonProblems: 'Manifold gasket leaks can cause a ticking noise on cold start.',
    importance: 'A leak here lets hot exhaust gas and noise escape before the catalytic converter, and can also throw off oxygen sensor readings — which matter more on an engine that also runs a lean stratified mode.',
  },
  relatedIds: ['exhaust_valves', 'cylinder_head'],
};

// --- Tier 2: N53-specific direct injection fuel system (new vs. the old prototype) ---

const directInjectors: EngineComponentDef = {
  id: 'direct_injectors',
  name: 'Direct Fuel Injectors',
  assembly: 'fuel_injection',
  parentId: 'cylinder_head',
  tier: 2,
  quantity: 6,
  partNumber: '13537589048',
  compatibleVariants: ['N53', 'N43 (shared piezo injector design per aftermarket cross-reference)'],
  position: [cylinderX(0, CYL_SPACING), DECK_Y + HEAD_HEIGHT / 2 + 1, 1],
  shape: { kind: 'cylinder', radiusTop: 0.45, radiusBottom: 0.45, height: 5, radialSegments: 10 },
  repeatOffsets: cylIndices.slice(1).map((i) => [cylinderX(i, CYL_SPACING) - cylinderX(0, CYL_SPACING), 0, 0] as Vec3),
  color: '#a855f7',
  modelStatus: 'placeholder',
  modelSource: {
    geometryNote: 'Newly added to correct the previous (N52-based) prototype, which wrongly implied port injection. Shape is a rough pin standing in for a real piezoelectric injector body; position (side-mounted, angled into the chamber) is architecturally correct for direct injection but not measured.',
    scaleConfidence: 'low',
    shapeConfidence: 'low',
    references: [
      'BMW part 13537589048 — "High pressure piezo injector BMW N53/N43, Index 11" (Bosch equivalent A2C6064072777), per aftermarket parts listing (finjector.com). Independent BMW-source confirmation not yet obtained.',
    ],
  },
  info: {
    function: 'Sprays fuel directly into the combustion chamber at high pressure, precisely timed and metered by the engine control unit.',
    location: 'Mounted in the cylinder head, one per cylinder, positioned to spray directly into the combustion chamber (not into the intake port).',
    interaction: 'Fed by the fuel rail at high pressure; fires based on signals from the ECU, coordinated with ignition timing.',
    howItWorks: 'This is the single biggest architectural difference from the related N52 engine: the N53 uses piezoelectric direct injectors spraying fuel straight into the cylinder at pressures commonly cited up to roughly 200 bar (vs. low-pressure port injection on the N52, spraying into the intake port at a few bar). At light load the N53 can run a stratified, deliberately lean mixture concentrated near the spark plug rather than a uniform mixture filling the whole chamber — a distinct combustion strategy the N52 does not use.',
    commonProblems: 'Direct injectors and their high-pressure system are widely reported as a weaker point on this engine family than on the port-injected N52 — injector or seal failures and carbon-related issues are more common.',
    importance: 'Correct injector operation is fundamental to how this specific engine makes power and meets emissions — get this wrong and the whole combustion strategy is misrepresented.',
  },
  relatedIds: ['high_pressure_fuel_pump', 'fuel_rail', 'cylinder_head', 'intake_valves'],
};

const highPressureFuelPump: EngineComponentDef = {
  id: 'high_pressure_fuel_pump',
  name: 'High-Pressure Fuel Pump',
  assembly: 'fuel_injection',
  parentId: 'cylinder_head',
  tier: 2,
  quantity: 1,
  partNumber: '13517616170',
  compatibleVariants: ['N53', 'N54', 'N55 (shared part number per aftermarket cross-reference)'],
  position: [REAR_X - 6, DECK_Y + HEAD_HEIGHT + 1, 6],
  shape: { kind: 'cylinder', radiusTop: 1.4, radiusBottom: 1.4, height: 6, radialSegments: 14 },
  color: '#c026d3',
  modelStatus: 'placeholder',
  modelSource: {
    geometryNote: 'Newly added; the real HPFP has a distinctive cam-driven plunger housing shape that is not represented — this is a plain cylinder placeholder.',
    scaleConfidence: 'low',
    shapeConfidence: 'low',
    references: [
      'BMW part 13517616170 and several superseded/alternate part numbers, listed by multiple aftermarket suppliers as covering N53/N54/N55. Not yet cross-checked directly against RealOEM.',
    ],
  },
  info: {
    function: 'Mechanically raises fuel pressure from a few bar (from the tank-mounted low-pressure pump) up to the high pressure the direct injectors need.',
    location: 'Mounted on the cylinder head, mechanically driven off a camshaft.',
    interaction: 'Fed low-pressure fuel from the fuel tank pump; feeds the fuel rail and injectors at high pressure. Likely driven by a dedicated lobe on a camshaft, plausibly the exhaust camshaft based on this BMW engine family\'s related designs — not independently confirmed for the N53B30.',
    howItWorks: 'A cam lobe pushes a plunger in a cycle timed to the engine, pressurising a small volume of fuel on each stroke; a control valve regulates how much fuel is actually pressurised to match demand.',
    commonProblems: 'This component is widely reported as a significant reliability weak point across the N53/N54/N55 family — the shared part number found for this component matches known failure-prone pumps on the turbocharged N54, which is a useful (if concerning) cross-reference.',
    importance: 'This engine cannot run its direct-injection system at all without correct high-pressure fuel delivery — a failed HPFP typically means the car will not run or will run very poorly.',
  },
  relatedIds: ['direct_injectors', 'fuel_rail', 'camshaft_exhaust'],
};

const fuelRail: EngineComponentDef = {
  id: 'fuel_rail',
  name: 'High-Pressure Fuel Rail',
  assembly: 'fuel_injection',
  parentId: 'cylinder_head',
  tier: 2,
  quantity: 1,
  position: [0, DECK_Y + HEAD_HEIGHT + 1, 2],
  shape: { kind: 'cylinder', radiusTop: 0.6, radiusBottom: 0.6, height: BLOCK_LENGTH - 14, radialSegments: 10 },
  rotation: [0, 0, Math.PI / 2],
  color: '#e879f9',
  modelStatus: 'placeholder',
  modelSource: PLACEHOLDER_SOURCE('Plain rod; no BMW part number recorded yet — not researched in this pass.'),
  info: {
    function: 'Holds a reservoir of fuel at high pressure, close to the injectors, to keep pressure stable as each injector fires.',
    location: 'Along the top of the cylinder head, feeding all 6 direct injectors.',
    interaction: 'Fed by the high-pressure fuel pump; feeds each of the 6 direct injectors; typically carries a fuel pressure sensor used by the ECU to control the HPFP.',
    howItWorks: 'Because injection happens at very high pressure directly into the cylinder against compression pressure, the rail has to hold pressure far higher and steadier than a port-injection fuel rail like the N52\'s.',
    importance: 'Pressure fluctuation here would show up directly as inconsistent fuelling across cylinders.',
  },
  relatedIds: ['direct_injectors', 'high_pressure_fuel_pump'],
};

export const n53b30: EngineDef = {
  id: 'n53b30',
  name: 'BMW N53B30 (3.0L Inline-6, Direct Injection)',
  verificationStatus: 'confirmed',
  disclaimer:
    'Confirmed target engine (corrected from an earlier provisional N52B25 assumption). Geometry throughout is still a simplified, proportionally-representative reconstruction for learning purposes — every component below records its own modelling status; none should be read as factory CAD or scan-derived unless explicitly marked as such.',
  assemblies: [
    { id: 'short_block', name: 'Short Block', explodeDirection: [0, -1, 0], explodeDistance: 22 },
    { id: 'cylinder_head', name: 'Cylinder Head Assembly', explodeDirection: [0, 1, 0], explodeDistance: 22 },
    { id: 'timing', name: 'Timing System', explodeDirection: [1, 0, 0], explodeDistance: 18 },
    { id: 'fuel_injection', name: 'Fuel Injection System', explodeDirection: [0.3, 1, 0.9], explodeDistance: 24 },
    { id: 'intake', name: 'Air Intake System', explodeDirection: [0, 0, 1], explodeDistance: 20 },
    { id: 'exhaust', name: 'Exhaust System', explodeDirection: [0, 0, -1], explodeDistance: 20 },
    { id: 'lubrication', name: 'Lubrication System', explodeDirection: [0, -1, -1], explodeDistance: 20 },
    { id: 'cooling', name: 'Cooling System', explodeDirection: [-1, 0, 0], explodeDistance: 20 },
    { id: 'electrical', name: 'Electrical / Ignition', explodeDirection: [-1, 1, 0], explodeDistance: 20 },
  ],
  components: [
    engineBlock,
    crankshaft,
    mainBearings,
    ...pistonComponents(),
    ...rodComponents(),
    cylinderHead,
    camshaftIntake,
    camshaftExhaust,
    intakeValves,
    exhaustValves,
    valveSprings,
    valveCover,
    timingChain,
    intakeManifold,
    throttleBody,
    exhaustManifold,
    directInjectors,
    highPressureFuelPump,
    fuelRail,
  ],
};

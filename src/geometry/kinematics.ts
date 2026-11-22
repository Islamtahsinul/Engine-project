// Slider-crank mechanics for an inline-6. Used once at data-generation time
// to place pistons/rods in a mechanically valid (if simplified) assembled
// pose, and reusable later for Phase D animation by advancing globalAngleDeg.
//
// Engine-agnostic: each engine's data file supplies its own bore/stroke-derived
// constants so this file makes no assumptions about which N5x variant is active.

/**
 * Standard inline-6 crank throw layout: cylinder pairs 120 degrees apart
 * share a throw (1&6, 2&5, 3&4). This is the real inline-6 arrangement,
 * independent of firing order (which governs ignition timing, not the
 * physical shape of the crank). Shared across the N5x family.
 */
export const CYLINDER_PHASE_DEG = [0, 240, 120, 120, 240, 0];

const toRad = (deg: number) => (deg * Math.PI) / 180;

export interface CrankGeometryConfig {
  crankRadius: number;
  rodLength: number;
  crankCenterY: number;
  cylSpacing: number;
}

export interface CrankPose {
  pistonY: number;
  crankPinY: number;
  crankPinZ: number;
  rodMidY: number;
  rodMidZ: number;
  rodTiltRad: number;
  rodLength: number;
}

export function computeCrankPose(
  cylinderIndex: number,
  globalAngleDeg: number,
  config: CrankGeometryConfig,
): CrankPose {
  const { crankRadius, rodLength, crankCenterY } = config;
  const theta = toRad(globalAngleDeg + CYLINDER_PHASE_DEG[cylinderIndex]);
  const crankPinY = crankCenterY + crankRadius * Math.cos(theta);
  const crankPinZ = crankRadius * Math.sin(theta);

  const vertical = Math.sqrt(Math.max(rodLength ** 2 - crankPinZ ** 2, 0));
  const pistonY = crankCenterY + crankRadius * Math.cos(theta) + vertical;

  const rodMidY = (crankPinY + pistonY) / 2;
  const rodMidZ = crankPinZ / 2;
  const rodTiltRad = Math.atan2(crankPinZ - 0, pistonY - crankPinY);

  return { pistonY, crankPinY, crankPinZ, rodMidY, rodMidZ, rodTiltRad, rodLength };
}

export function cylinderX(cylinderIndex: number, cylSpacing: number): number {
  return (cylinderIndex - 2.5) * cylSpacing;
}

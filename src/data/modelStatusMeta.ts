import type { ModelStatus } from '../types/engine';

export const MODEL_STATUS_LABEL: Record<ModelStatus, string> = {
  placeholder: 'Placeholder',
  reference_model: 'Reference model',
  visually_reconstructed: 'Visually reconstructed',
  dimensionally_reconstructed: 'Dimensionally reconstructed',
  verified_multi_reference: 'Verified against multiple references',
  exact_cad_scan: 'Exact CAD / scan-derived geometry',
};

export const MODEL_STATUS_COLOR: Record<ModelStatus, string> = {
  placeholder: '#f87171',
  reference_model: '#fb923c',
  visually_reconstructed: '#fbbf24',
  dimensionally_reconstructed: '#a3e635',
  verified_multi_reference: '#4ade80',
  exact_cad_scan: '#34d399',
};

const CONFIDENCE_DOT: Record<'low' | 'medium' | 'high', string> = {
  low: '🔴',
  medium: '🟡',
  high: '🟢',
};

export function confidenceDot(level: 'low' | 'medium' | 'high'): string {
  return CONFIDENCE_DOT[level];
}

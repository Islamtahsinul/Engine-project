import { create } from 'zustand';

interface EngineStoreState {
  selectedId: string | null;
  isolatedAssembly: string | null;
  explosionLevel: number; // 0 = assembled, 1 = fully exploded
  select: (id: string | null) => void;
  setIsolatedAssembly: (assembly: string | null) => void;
  setExplosionLevel: (level: number) => void;
  reset: () => void;
}

export const useEngineStore = create<EngineStoreState>((set) => ({
  selectedId: null,
  isolatedAssembly: null,
  explosionLevel: 0,
  select: (id) => set({ selectedId: id }),
  setIsolatedAssembly: (assembly) => set({ isolatedAssembly: assembly }),
  setExplosionLevel: (level) => set({ explosionLevel: level }),
  reset: () => set({ selectedId: null, isolatedAssembly: null, explosionLevel: 0 }),
}));

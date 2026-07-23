'use client';

import { create } from 'zustand';
import {
  DEFAULT_CONTROLS,
  get_controls,
  reset_controls,
  set_controls,
  type MockControls,
} from '@/mock/controls';
import { reset_db } from '@/mock/db';
import { IDS } from '@/mock/seed';

// Presenter roster surfaced by the demo panel + account switcher.
export const DEMO_USERS = [
  { person_id: IDS.person.ahmed, name: 'Ahmed Hassan', role: 'Organization Owner · Company Manager' },
  { person_id: IDS.person.aisha, name: 'Aisha Rahman', role: 'Company Manager · MMC UAE' },
  { person_id: IDS.person.omar, name: 'Omar Khan', role: 'Branch Manager · Dubai' },
  { person_id: IDS.person.priya, name: 'Priya Sharma', role: 'Department Manager · Finance' },
  { person_id: IDS.person.daniel, name: 'Daniel Thomas', role: 'Auditor (read-only)' },
  { person_id: IDS.person.faisal, name: 'Faisal Ali', role: 'External Supplier User' },
  { person_id: IDS.person.sara, name: 'Sara Malik', role: 'Platform Administrator' },
] as const;

interface DemoState {
  controls: MockControls;
  is_panel_open: boolean;
  set_control: <K extends keyof MockControls>(key: K, value: MockControls[K]) => void;
  reset_controls: () => void;
  reset_data: () => void;
  toggle_panel: () => void;
  set_panel_open: (open: boolean) => void;
  sync: () => void;
}

export const use_demo_store = create<DemoState>((set) => ({
  controls: { ...DEFAULT_CONTROLS },
  is_panel_open: false,

  set_control: (key, value) => {
    const controls = set_controls({ [key]: value } as Partial<MockControls>);
    set({ controls: { ...controls } });
  },

  reset_controls: () => {
    set({ controls: { ...reset_controls() } });
  },

  reset_data: () => {
    reset_db();
    // Force a reload so every store re-reads the freshly seeded DB.
    if (typeof window !== 'undefined') window.location.reload();
  },

  toggle_panel: () => set((s) => ({ is_panel_open: !s.is_panel_open })),
  set_panel_open: (open) => set({ is_panel_open: open }),
  sync: () => set({ controls: { ...get_controls() } }),
}));

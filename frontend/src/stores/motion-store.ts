import { create } from 'zustand';

type MotionState = {
  /** True once the visitor paused the decorative animations of the public site (WCAG 2.2.2). */
  isPaused: boolean;
  toggle: () => void;
};

/** One pause switch for every looping decoration of the public site, so any pause button stops them all. */
export const useMotionStore = create<MotionState>()((set) => ({
  isPaused: false,
  toggle: () => {
    set((state) => ({ isPaused: !state.isPaused }));
  },
}));

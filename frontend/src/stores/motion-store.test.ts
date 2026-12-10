import { useMotionStore } from './motion-store';

describe('motion store', () => {
  afterEach(() => {
    useMotionStore.setState({ isPaused: false });
  });

  it('starts playing and flips between paused and playing', () => {
    expect(useMotionStore.getState().isPaused).toBe(false);

    useMotionStore.getState().toggle();
    expect(useMotionStore.getState().isPaused).toBe(true);

    useMotionStore.getState().toggle();
    expect(useMotionStore.getState().isPaused).toBe(false);
  });
});

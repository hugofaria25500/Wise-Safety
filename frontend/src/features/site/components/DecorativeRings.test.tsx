import { render } from '@testing-library/react';
import { useMotionStore } from '@/stores/motion-store';
import { DecorativeRings } from './DecorativeRings';

describe('DecorativeRings', () => {
  afterEach(() => {
    useMotionStore.setState({ isPaused: false });
  });

  it('is decorative and carries two groups of rings that turn', () => {
    const { container } = render(<DecorativeRings />);

    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('g.animate-orbit')).toBeInTheDocument();
    expect(container.querySelector('g.animate-orbit-reverse')).toBeInTheDocument();
  });

  it('stops turning when the visitor pauses the site animations', () => {
    useMotionStore.setState({ isPaused: true });

    const { container } = render(<DecorativeRings />);

    expect(container.querySelector('svg')).toHaveClass('**:motion-paused');
  });
});

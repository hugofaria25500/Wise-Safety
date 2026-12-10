import { render } from '@testing-library/react';
import { useMotionStore } from '@/stores/motion-store';
import { HeroFloatingIcons } from './HeroFloatingIcons';

describe('HeroFloatingIcons', () => {
  afterEach(() => {
    useMotionStore.setState({ isPaused: false });
  });

  it('is decorative and holds a dozen icons that rise', () => {
    const { container } = render(<HeroFloatingIcons />);

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('svg')).toHaveLength(12);
    expect(container.querySelector('svg')).toHaveClass('bottom-0');
  });

  it('stops rising when the visitor pauses the site animations', () => {
    useMotionStore.setState({ isPaused: true });

    const { container } = render(<HeroFloatingIcons />);

    expect(container.firstElementChild).toHaveClass('**:motion-paused');
  });
});

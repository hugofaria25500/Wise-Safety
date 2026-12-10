import { render } from '@testing-library/react';
import { HeroFloatingIcons } from './HeroFloatingIcons';

describe('HeroFloatingIcons', () => {
  it('is decorative and holds a dozen icons that rise', () => {
    const { container } = render(<HeroFloatingIcons />);

    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('svg')).toHaveLength(12);
    expect(container.querySelector('svg')).toHaveClass('bottom-0');
  });
});

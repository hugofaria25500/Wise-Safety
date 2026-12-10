import { render } from '@testing-library/react';
import { DecorativeRings } from './DecorativeRings';

describe('DecorativeRings', () => {
  it('is decorative and carries two groups of rings that turn', () => {
    const { container } = render(<DecorativeRings />);

    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('g.animate-orbit')).toBeInTheDocument();
    expect(container.querySelector('g.animate-orbit-reverse')).toBeInTheDocument();
  });
});

import { render } from '@testing-library/react';
import { BrandMark } from './BrandMark';

describe('BrandMark', () => {
  it('gives each copy its own ring gradient, so header and footer marks both render', () => {
    const { container } = render(
      <>
        <BrandMark />
        <BrandMark />
      </>,
    );

    const ids = [...container.querySelectorAll('linearGradient')].map((g) => g.id);
    const strokes = [...container.querySelectorAll('circle')].map((c) => c.getAttribute('stroke'));
    expect(new Set(ids).size).toBe(2);
    expect(strokes).toEqual(ids.map((id) => `url(#${id})`));
  });

  it('is hidden from screen readers: the brand name is always next to it', () => {
    const { container } = render(<BrandMark />);

    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});

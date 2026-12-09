import { render } from '@testing-library/react';
import { SERVICE_KEYS } from '@/features/site/services';
import { ServiceIllustration } from './ServiceIllustration';

describe('ServiceIllustration', () => {
  it.each(SERVICE_KEYS)('draws %s as a decorative SVG with lines that can redraw', (service) => {
    const { container } = render(<ServiceIllustration service={service} />);

    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('path.draw-path').length).toBeGreaterThan(0);
  });
});

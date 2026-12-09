import { render } from '@testing-library/react';
import { ServiceIllustration, type ServiceKey } from './ServiceIllustration';

const SERVICES: ServiceKey[] = [
  'internalPlans',
  'selfProtection',
  'fireProjects',
  'eventPlans',
  'audits',
  'training',
  'anpcInspection',
  'safetyRecords',
  'civilProtection',
];

describe('ServiceIllustration', () => {
  it.each(SERVICES)('draws %s as a decorative SVG with lines that can redraw', (service) => {
    const { container } = render(<ServiceIllustration service={service} />);

    const svg = container.querySelector('svg');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelectorAll('path.draw-path').length).toBeGreaterThan(0);
  });
});

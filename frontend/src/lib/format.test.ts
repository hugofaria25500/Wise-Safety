import { formatDate, formatDateTime } from './format';

describe('format', () => {
  it('formats dates for the given locale', () => {
    expect(formatDate('2026-03-05T10:00:00Z', 'en')).toBe('Mar 5, 2026');
    expect(formatDate('2026-03-05T10:00:00Z', 'pt-PT')).toMatch(/05\/03\/2026|5 de mar/);
  });

  it('formats date and time', () => {
    expect(formatDateTime('2026-03-05T10:00:00Z', 'en')).toContain('2026');
  });
});

import { formatDate, formatDateTime, formatDuration, formatFileSize } from './format';

describe('format', () => {
  it('formats dates for the given locale', () => {
    expect(formatDate('2026-03-05T10:00:00Z', 'en')).toBe('Mar 5, 2026');
    expect(formatDate('2026-03-05T10:00:00Z', 'pt-PT')).toMatch(/05\/03\/2026|5 de mar/);
  });

  it('formats date and time', () => {
    expect(formatDateTime('2026-03-05T10:00:00Z', 'en')).toContain('2026');
  });

  it('formats a duration as minutes, or hours from one hour', () => {
    expect(formatDuration(5)).toBe('0:05');
    expect(formatDuration(125)).toBe('2:05');
    expect(formatDuration(3725)).toBe('1:02:05');
  });

  it('formats a file size in MB, or GB from one gigabyte', () => {
    expect(formatFileSize(1_500_000, 'en')).toBe('1.5 MB');
    expect(formatFileSize(2_500_000_000, 'en')).toBe('2.5 GB');
  });
});

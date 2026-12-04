import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { useProjectFilters } from './useProjectFilters';

function renderFilters(url: string) {
  return renderHook(() => useProjectFilters(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <MemoryRouter initialEntries={[url]}>{children}</MemoryRouter>
    ),
  });
}

describe('useProjectFilters', () => {
  it('reads filters from the URL and ignores invalid values', () => {
    const { result } = renderFilters('/projects?q=web&status=BOGUS&page=-3');

    expect(result.current.filters).toEqual({ q: 'web', status: undefined, page: 0 });
    expect(result.current.hasActiveFilters).toBe(true);
  });

  it('resets the page when a filter changes and removes empty values', () => {
    const { result } = renderFilters('/projects?q=web&status=ACTIVE&page=2');

    act(() => {
      result.current.setFilters({ status: undefined });
    });
    expect(result.current.filters).toEqual({ q: 'web', status: undefined, page: 0 });

    act(() => {
      result.current.setFilters({ page: 3 });
    });
    expect(result.current.filters.page).toBe(3);

    act(() => {
      result.current.setFilters({ q: '' });
    });
    expect(result.current.hasActiveFilters).toBe(false);
  });
});

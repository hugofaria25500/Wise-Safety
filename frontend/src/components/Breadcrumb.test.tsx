import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/render';
import { Breadcrumb } from './Breadcrumb';

describe('Breadcrumb', () => {
  it('links every step but the last, which marks the current page', () => {
    renderWithProviders(
      <Breadcrumb
        label="You are here"
        items={[{ label: 'Overview', to: '/formacao' }, { label: 'Fire safety' }]}
      />,
    );

    expect(screen.getByRole('navigation', { name: 'You are here' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Overview' })).toHaveAttribute('href', '/formacao');
    expect(screen.queryByRole('link', { name: 'Fire safety' })).not.toBeInTheDocument();
    expect(screen.getByText('Fire safety')).toHaveAttribute('aria-current', 'page');
  });
});

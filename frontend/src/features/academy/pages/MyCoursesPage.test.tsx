import { screen } from '@testing-library/react';
import { renderApp, signIn } from '@/test/render';

describe('MyCoursesPage', () => {
  it('tells a trainee with no courses that none are assigned yet', async () => {
    signIn();

    renderApp('/academia');

    expect(
      await screen.findByRole('heading', { name: 'My courses', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'No courses yet' })).toBeInTheDocument();
  });
});

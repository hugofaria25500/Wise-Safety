import { screen, within } from '@testing-library/react';
import { renderApp, signIn } from '@/test/render';

async function open(route: string) {
  signIn();
  const view = renderApp(route);
  await screen.findByRole('heading', { level: 1 });
  return view;
}

describe('training area', () => {
  it('requires login', async () => {
    renderApp('/formacao');

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('shows the overview with every category and where to continue', async () => {
    await open('/formacao');

    expect(screen.getByRole('heading', { name: 'My courses', level: 1 })).toBeInTheDocument();
    const categories = await screen.findByRole('region', { name: 'Categories' });
    expect(within(categories).getAllByRole('listitem')).toHaveLength(4);
    expect(await screen.findByText('O triângulo do fogo')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Continue/ })).toHaveAttribute(
      'href',
      '/formacao/aulas/fire-basics-1',
    );
  });

  it('lists the categories in the sidebar', async () => {
    await open('/formacao');

    const sidebar = screen.getByRole('navigation', { name: 'Training' });
    expect(
      await within(sidebar).findByRole('link', { name: 'Primeiros socorros' }),
    ).toHaveAttribute('href', '/formacao/categorias/first-aid');
    expect(within(sidebar).getByRole('link', { name: 'In progress' })).toBeInTheDocument();
  });

  it('shows the modules of a category, including one shared with another category', async () => {
    const { user } = await open('/formacao/categorias/events');

    await user.click(await screen.findByRole('link', { name: 'Evacuação e emergência' }));
    await screen.findByRole('heading', { name: 'Evacuação e emergência', level: 1 });
    const main = within(screen.getByText('Part of:').parentElement!);
    expect(main.getByRole('link', { name: 'Segurança contra incêndio' })).toBeInTheDocument();
    expect(main.getByRole('link', { name: 'Segurança em eventos' })).toBeInTheDocument();
  });

  it('completing a lesson moves its module to in progress and updates the progress', async () => {
    const { user } = await open('/formacao/aulas/evacuation-1');

    await user.click(screen.getByRole('button', { name: 'Mark as completed' }));

    expect(await screen.findByRole('button', { name: 'Completed' })).toBeDisabled();
    await user.click(screen.getByRole('link', { name: 'In progress' }));
    const card = await screen.findByRole('link', { name: 'Evacuação e emergência' });
    expect(card).toHaveAttribute('href', '/formacao/modulos/evacuation');
    expect(screen.getByText('1 of 3 lessons')).toBeInTheDocument();
  });

  it('moves a finished module to Completed', async () => {
    const { user } = await open('/formacao/aulas/access-control-1');

    for (const lesson of ['access-control-1', 'access-control-2', 'access-control-3']) {
      await user.click(screen.getByRole('button', { name: 'Mark as completed' }));
      await screen.findByRole('button', { name: 'Completed' });
      const next = screen.queryByRole('link', { name: /Next lesson/ });
      if (next) await user.click(next);
      else expect(lesson).toBe('access-control-3');
      await screen.findByRole('heading', { level: 1 });
    }

    await user.click(screen.getByRole('link', { name: 'Completed' }));
    expect(await screen.findByRole('link', { name: 'Controlo de acessos' })).toBeInTheDocument();
  });

  it('tells the trainee when nothing is in progress yet', async () => {
    await open('/formacao/em-curso');

    expect(await screen.findByRole('heading', { name: 'Nothing in progress' })).toBeInTheDocument();
  });

  it('shows not found for an unknown module', async () => {
    signIn();
    renderApp('/formacao/modulos/nope');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});

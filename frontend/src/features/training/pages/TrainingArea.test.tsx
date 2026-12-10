import { screen, within } from '@testing-library/react';
import { http } from 'msw';
import { problem } from '@/test/msw/problem';
import { server } from '@/test/msw/server';
import { db } from '@/test/msw/db';
import { renderApp, signIn } from '@/test/render';
import { TRAINING_CATALOG } from '@/test/training-fixture';

async function open(route: string) {
  db.state.training.catalog = TRAINING_CATALOG;
  signIn();
  const view = renderApp(route);
  await screen.findByRole('heading', { level: 1 });
  return view;
}

describe('training area', () => {
  it('shows an empty catalogue to a new trainee with nothing in progress', async () => {
    signIn();
    renderApp('/formacao');

    expect(await screen.findByRole('heading', { name: 'Overview', level: 1 })).toBeInTheDocument();
    expect(await screen.findByText('No courses available yet')).toBeInTheDocument();
    expect(screen.queryByText('You have finished everything')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Continue/ })).not.toBeInTheDocument();
  });

  it('requires login', async () => {
    renderApp('/formacao');

    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('shows the overview with every course and where to continue', async () => {
    await open('/formacao');

    expect(screen.getByRole('heading', { name: 'Overview', level: 1 })).toBeInTheDocument();
    const courses = await screen.findByRole('region', { name: 'Courses' });
    expect(within(courses).getAllByRole('listitem')).toHaveLength(4);
    expect(await screen.findByText('Avaliar a situação')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Continue/ })).toHaveAttribute(
      'href',
      '/formacao/aulas/basic-life-support-1',
    );
  });

  it('lists the courses in the sidebar', async () => {
    await open('/formacao');

    const sidebar = screen.getByRole('navigation', { name: 'Training' });
    expect(
      await within(sidebar).findByRole('link', { name: /^Primeiros socorros/ }),
    ).toHaveAttribute('href', '/formacao/cursos/first-aid');
    expect(within(sidebar).getByRole('link', { name: 'In progress' })).toBeInTheDocument();
  });

  it('shows how far each course is in the sidebar', async () => {
    await open('/formacao/aulas/evacuation-1');
    const sidebar = screen.getByRole('navigation', { name: 'Training' });

    const link = await within(sidebar).findByRole('link', { name: /^Primeiros socorros/ });

    expect(link).toHaveAccessibleName(/\d+ of \d+ lessons completed/);
  });

  it('shows where the trainee is with a breadcrumb', async () => {
    await open('/formacao/aulas/access-control-1');

    const trail = screen.getByRole('navigation', { name: 'You are here' });
    expect(within(trail).getByRole('link', { name: 'Overview' })).toHaveAttribute(
      'href',
      '/formacao',
    );
    expect(within(trail).getByRole('link', { name: 'Segurança em eventos' })).toHaveAttribute(
      'href',
      '/formacao/cursos/events',
    );
    expect(within(trail).getByRole('link', { name: 'Controlo de acessos' })).toHaveAttribute(
      'href',
      '/formacao/modulos/access-control',
    );
    const title = screen.getByRole('heading', { level: 1 }).textContent;
    expect(within(trail).getByText(title)).toHaveAttribute('aria-current', 'page');
  });

  it('shows the course of a module in its breadcrumb', async () => {
    await open('/formacao/modulos/evacuation');

    const trail = screen.getByRole('navigation', { name: 'You are here' });
    expect(within(trail).getAllByRole('listitem')).toHaveLength(3);
    expect(within(trail).getByRole('link', { name: 'Segurança contra incêndio' })).toHaveAttribute(
      'href',
      '/formacao/cursos/fire-safety',
    );
    expect(within(trail).getByText('Evacuação e emergência')).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('shows the modules of a course in their order and opens one', async () => {
    const { user } = await open('/formacao/cursos/fire-safety');
    const main = screen.getByRole('main');

    const modules = within(main)
      .getAllByRole('link')
      .filter((link) => link.getAttribute('href')?.startsWith('/formacao/modulos/'));
    expect(modules.map((link) => link.textContent)).toEqual([
      'Fundamentos do fogo',
      'Meios de primeira intervenção',
      'Evacuação e emergência',
    ]);
    await user.click(within(main).getByRole('link', { name: 'Evacuação e emergência' }));

    expect(
      await screen.findByRole('heading', { name: 'Evacuação e emergência', level: 1 }),
    ).toBeInTheDocument();
  });

  it('completing a lesson moves its module to in progress and updates the progress', async () => {
    const { user } = await open('/formacao/aulas/evacuation-1');

    await user.click(screen.getByRole('button', { name: 'Mark as completed' }));

    expect(await screen.findByRole('button', { name: 'Completed' })).toBeDisabled();
    await user.click(screen.getByRole('link', { name: 'In progress' }));
    await screen.findByRole('heading', { name: 'In progress', level: 1 });
    const card = await screen.findByRole('link', { name: 'Evacuação e emergência' });
    expect(card).toHaveAttribute('href', '/formacao/modulos/evacuation');
    expect(screen.getByText('1 of 3 lessons')).toBeInTheDocument();
  });

  it('tells the trainee when the lesson cannot be marked as completed', async () => {
    const { user } = await open('/formacao/aulas/evacuation-1');
    server.use(
      http.put('*/api/v1/training/lessons/:id/completion', () => problem(404, 'lesson.notFound')),
    );

    await user.click(screen.getByRole('button', { name: 'Mark as completed' }));

    expect(await screen.findByText(/lesson no longer exists/i)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Mark as completed' })).toBeEnabled();
  });

  it('plays the video of the lesson', async () => {
    await open('/formacao/aulas/evacuation-1');

    const video = await screen.findByLabelText('Sinalética de emergência');
    expect(video).toHaveAttribute('src', 'https://storage.test/videos/evacuation-1.mp4');
  });

  it('moves a finished module to Completed', async () => {
    const { user } = await open('/formacao/aulas/access-control-1');
    const markDone = () => user.click(screen.getByRole('button', { name: 'Mark as completed' }));

    await markDone();
    await user.click(await screen.findByRole('link', { name: /Next lesson/ }));
    await screen.findByRole('heading', { name: 'Revistas e objetos proibidos', level: 1 });
    await markDone();
    await user.click(await screen.findByRole('link', { name: /Next lesson/ }));
    await screen.findByRole('heading', { name: 'Entradas e filas', level: 1 });
    await markDone();

    await user.click(await screen.findByRole('link', { name: 'Completed' }));
    // Wait for the new page: the lesson page's breadcrumb also links to the module.
    await screen.findByRole('heading', { name: 'Completed', level: 1 });
    expect(await screen.findByRole('link', { name: 'Controlo de acessos' })).toBeInTheDocument();
  });

  it('tells the trainee when nothing is in progress yet', async () => {
    await open('/formacao/em-curso');

    expect(await screen.findByRole('heading', { name: 'Nothing in progress' })).toBeInTheDocument();
  });

  it('shows not found for an unknown module', async () => {
    db.state.training.catalog = TRAINING_CATALOG;
    signIn();
    renderApp('/formacao/modulos/nope');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});

import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { db } from '@/test/msw/db';
import { server } from '@/test/msw/server';
import { renderApp, signIn } from '@/test/render';

async function openProjects(route = '/projects') {
  signIn();
  const view = renderApp(route);
  await screen.findByRole('heading', { name: 'Projects', level: 1 });
  return view;
}

function card(name: string) {
  return screen.getByRole('heading', { name, level: 3 }).closest('li')!;
}

async function openCardMenu(user: ReturnType<typeof renderApp>['user'], name: string) {
  await user.click(screen.getByRole('button', { name: `Actions for ${name}` }));
}

describe('ProjectListPage', () => {
  it('shows an empty state with a call to action', async () => {
    await openProjects();

    expect(await screen.findByText('No projects yet')).toBeInTheDocument();
  });

  it('lists projects newest first', async () => {
    db.addProjects({ name: 'Older' }, { name: 'Newer', description: 'Fresh' });
    await openProjects();

    const headings = await screen.findAllByRole('heading', { level: 3 });
    expect(headings.map((h) => h.textContent)).toEqual(['Newer', 'Older']);
    expect(within(card('Newer')).getByText('Fresh')).toBeInTheDocument();
    expect(within(card('Older')).getByText('No description')).toBeInTheDocument();
  });

  it('searches by name and can clear the filters', async () => {
    db.addProjects({ name: 'Website' }, { name: 'Mobile app' });
    const { user, router } = await openProjects();
    await screen.findByRole('heading', { name: 'Website', level: 3 });

    await user.type(screen.getByLabelText('Search projects'), 'web');

    expect(await screen.findByRole('heading', { name: 'Website', level: 3 })).toBeInTheDocument();
    await vi.waitFor(() => {
      expect(
        screen.queryByRole('heading', { name: 'Mobile app', level: 3 }),
      ).not.toBeInTheDocument();
    });
    expect(router.state.location.search).toBe('?q=web');

    await user.clear(screen.getByLabelText('Search projects'));
    await user.type(screen.getByLabelText('Search projects'), 'zzz');
    await user.click(await screen.findByRole('button', { name: 'Clear filters' }));

    expect(
      await screen.findByRole('heading', { name: 'Mobile app', level: 3 }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Search projects')).toHaveValue('');
  });

  it('creates a project, validating the form first', async () => {
    const { user } = await openProjects();
    await user.click(screen.getByRole('button', { name: 'New project' }));
    const dialog = await screen.findByRole('dialog');

    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect(await within(dialog).findByText('Enter a name.')).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText('Name'), 'Website');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Project created.')).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Website', level: 3 })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows a duplicate-name error on the name field', async () => {
    db.addProjects({ name: 'Website' });
    const { user } = await openProjects();
    await screen.findByRole('heading', { name: 'Website', level: 3 });

    await user.click(screen.getByRole('button', { name: 'New project' }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Name'), 'website');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(
      await within(dialog).findByText('You already have a project with this name.'),
    ).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true');
  });

  it('edits a project', async () => {
    db.addProjects({ name: 'Website' });
    const { user } = await openProjects();
    await screen.findByRole('heading', { name: 'Website', level: 3 });

    await openCardMenu(user, 'Website');
    await user.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    const dialog = await screen.findByRole('dialog', { name: 'Edit project' });
    const name = within(dialog).getByLabelText('Name');
    await user.clear(name);
    await user.type(name, 'Website v2');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(
      await screen.findByRole('heading', { name: 'Website v2', level: 3 }),
    ).toBeInTheDocument();
  });

  it('explains when someone else changed the project meanwhile', async () => {
    const [project] = db.addProjects({ name: 'Website' });
    const { user } = await openProjects();
    await screen.findByRole('heading', { name: 'Website', level: 3 });
    project!.version = 5; // changed in another tab

    await openCardMenu(user, 'Website');
    await user.click(await screen.findByRole('menuitem', { name: 'Edit' }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Name'), '!');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await screen.findByText(/Someone else changed this/)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('archives a project, which then can no longer be edited', async () => {
    db.addProjects({ name: 'Website' });
    const { user } = await openProjects();
    await screen.findByRole('heading', { name: 'Website', level: 3 });

    await openCardMenu(user, 'Website');
    await user.click(await screen.findByRole('menuitem', { name: 'Archive' }));

    expect(await within(card('Website')).findByText('Archived')).toBeInTheDocument();
    await openCardMenu(user, 'Website');
    expect(await screen.findByRole('menuitem', { name: 'Delete' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Edit' })).not.toBeInTheDocument();
  });

  it('deletes a project after confirmation', async () => {
    db.addProjects({ name: 'Website' });
    const { user } = await openProjects();
    await screen.findByRole('heading', { name: 'Website', level: 3 });

    await openCardMenu(user, 'Website');
    await user.click(await screen.findByRole('menuitem', { name: 'Delete' }));
    const confirm = await screen.findByRole('alertdialog', { name: 'Delete "Website"?' });
    await user.click(within(confirm).getByRole('button', { name: 'Delete project' }));

    expect(await screen.findByText('Project deleted.')).toBeInTheDocument();
    expect(await screen.findByText('No projects yet')).toBeInTheDocument();
  });

  it('pages through long lists', async () => {
    db.addProjects(...Array.from({ length: 13 }, (_, i) => ({ name: `P${String(i + 1)}` })));
    const { user } = await openProjects();

    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(await screen.findByText('Page 2 of 2')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['P1']);
  });

  it('shows an error with retry when loading fails', async () => {
    server.use(
      http.get('*/api/v1/projects', () =>
        HttpResponse.json({ status: 500, code: 'server.error' }, { status: 500 }),
      ),
    );
    const { user } = await openProjects();

    expect(await screen.findByRole('alert')).toHaveTextContent('The server had a problem');

    server.resetHandlers();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('No projects yet')).toBeInTheDocument();
  });
});

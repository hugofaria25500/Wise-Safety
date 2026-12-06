import { screen, within } from '@testing-library/react';
import { addCatalogCategory, addCatalogModule } from '@/test/msw/catalog-handlers';
import { db } from '@/test/msw/db';
import { renderApp, signIn, signInAsAdmin } from '@/test/render';

async function openCourses() {
  signInAsAdmin();
  const view = renderApp('/admin/formacoes');
  await screen.findByRole('heading', { name: 'Courses', level: 1 });
  return view;
}

function row(name: string) {
  return screen.getByRole('cell', { name }).closest('tr')!;
}

describe('TrainingAdminPage', () => {
  it('keeps trainees out', async () => {
    signIn();
    const { router } = renderApp('/admin/formacoes');

    await vi.waitFor(() => {
      expect(router.state.location.pathname).toBe('/formacao');
    });
  });

  it('shows empty states for categories and modules', async () => {
    await openCourses();

    expect(await screen.findByText('No categories yet')).toBeInTheDocument();
    expect(await screen.findByText('No modules yet')).toBeInTheDocument();
  });

  it('lists categories with their status and number of modules', async () => {
    const module = addCatalogModule({ title: 'Evacuation' });
    addCatalogCategory({ title: 'Fire safety', status: 'PUBLISHED', moduleIds: [module.id] });
    await openCourses();

    const category = await screen.findByRole('cell', { name: 'Fire safety' });
    expect(within(category.closest('tr')!).getByText('Published')).toBeInTheDocument();
    expect(within(category.closest('tr')!).getByRole('cell', { name: '1' })).toBeInTheDocument();
  });

  it('creates a module and links to its page', async () => {
    const { user } = await openCourses();
    await screen.findByText('No modules yet');

    await user.click(screen.getByRole('button', { name: 'New module' }));
    await user.type(await screen.findByLabelText('Title'), 'Evacuation');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('link', { name: 'Evacuation' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/admin\/formacoes\/modulos\//),
    );
    expect(db.state.catalog.modules).toHaveLength(1);
  });

  it('creates a category with modules in the chosen order', async () => {
    addCatalogModule({ title: 'Alarms' });
    addCatalogModule({ title: 'Evacuation' });
    const { user } = await openCourses();
    await screen.findByRole('link', { name: 'Alarms' });

    await user.click(screen.getByRole('button', { name: 'New category' }));
    await user.type(await screen.findByLabelText('Title'), 'Fire safety');
    for (const name of ['Evacuation', 'Alarms']) {
      await user.click(screen.getByRole('combobox', { name: /modules/i }));
      await user.click(await screen.findByRole('option', { name }));
    }
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('cell', { name: 'Fire safety' })).toBeInTheDocument();
    const [category] = db.state.catalog.categories;
    const titles = category?.moduleIds.map(
      (id) => db.state.catalog.modules.find((module) => module.id === id)?.title,
    );
    expect(titles).toEqual(['Evacuation', 'Alarms']);
  });

  it('asks for a title', async () => {
    const { user } = await openCourses();
    await screen.findByText('No categories yet');

    await user.click(screen.getByRole('button', { name: 'New category' }));
    await user.click(await screen.findByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Enter a title.')).toBeInTheDocument();
    expect(db.state.catalog.categories).toHaveLength(0);
  });

  it('edits a category', async () => {
    addCatalogCategory({ title: 'Fire safety' });
    const { user } = await openCourses();
    await screen.findByRole('cell', { name: 'Fire safety' });

    await user.click(screen.getByRole('button', { name: 'Edit Fire safety' }));
    const title = await screen.findByLabelText('Title');
    await user.clear(title);
    await user.type(title, 'Fire prevention');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('cell', { name: 'Fire prevention' })).toBeInTheDocument();
  });

  it('deletes a category after confirming, and keeps its modules', async () => {
    const module = addCatalogModule({ title: 'Evacuation' });
    addCatalogCategory({ title: 'Fire safety', moduleIds: [module.id] });
    const { user } = await openCourses();
    await screen.findByRole('cell', { name: 'Fire safety' });

    await user.click(screen.getByRole('button', { name: 'Delete Fire safety' }));
    await user.click(await screen.findByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('No categories yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Evacuation' })).toBeInTheDocument();
  });

  it('explains why a module in use cannot be deleted', async () => {
    const module = addCatalogModule({ title: 'Evacuation' });
    addCatalogCategory({ title: 'Fire safety', moduleIds: [module.id] });
    const { user } = await openCourses();
    await screen.findByRole('link', { name: 'Evacuation' });

    await user.click(screen.getByRole('button', { name: 'Delete Evacuation' }));
    await user.click(await screen.findByRole('button', { name: 'Delete' }));

    expect(await screen.findByText(/still includes this module/i)).toBeInTheDocument();
    expect(row('Evacuation')).toBeInTheDocument();
  });
});

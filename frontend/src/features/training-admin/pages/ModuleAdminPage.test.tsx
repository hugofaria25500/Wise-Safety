import { screen, within } from '@testing-library/react';
import { http } from 'msw';
import { addCatalogLesson, addCatalogModule } from '@/test/msw/catalog-handlers';
import { db } from '@/test/msw/db';
import { problem } from '@/test/msw/problem';
import { server } from '@/test/msw/server';
import { renderApp, signInAsAdmin } from '@/test/render';

async function openModule(moduleId: string, title: string) {
  signInAsAdmin();
  const view = renderApp(`/admin/formacoes/modulos/${moduleId}`);
  await screen.findByRole('heading', { name: title, level: 1 });
  return view;
}

function lessonTitles() {
  return screen
    .getAllByRole('listitem')
    .filter((item) => within(item).queryByRole('button', { name: /^Edit / }))
    .map((item) => within(item).getByText(/^Lesson /).textContent);
}

describe('ModuleAdminPage', () => {
  it('shows an empty state and adds the first lesson', async () => {
    const module = addCatalogModule({ title: 'Evacuation' });
    const { user } = await openModule(module.id, 'Evacuation');
    expect(await screen.findByText('No lessons yet')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'New lesson' }));
    await user.type(await screen.findByLabelText('Title'), 'Lesson A');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Lesson A')).toBeInTheDocument();
    expect(db.state.catalog.lessons).toHaveLength(1);
  });

  it('moves a lesson down', async () => {
    const module = addCatalogModule({ title: 'Evacuation' });
    addCatalogLesson(module.id, { title: 'Lesson A' });
    addCatalogLesson(module.id, { title: 'Lesson B' });
    const { user } = await openModule(module.id, 'Evacuation');
    await screen.findByText('Lesson A');

    await user.click(screen.getByRole('button', { name: 'Move Lesson A down' }));

    await vi.waitFor(() => {
      expect(lessonTitles()).toEqual(['Lesson B', 'Lesson A']);
    });
  });

  it('keeps the first lesson from moving up and the last from moving down', async () => {
    const module = addCatalogModule({ title: 'Evacuation' });
    addCatalogLesson(module.id, { title: 'Lesson A' });
    addCatalogLesson(module.id, { title: 'Lesson B' });
    await openModule(module.id, 'Evacuation');
    await screen.findByText('Lesson A');

    expect(screen.getByRole('button', { name: 'Move Lesson A up' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Move Lesson B down' })).toBeDisabled();
  });

  it('edits a lesson', async () => {
    const module = addCatalogModule({ title: 'Evacuation' });
    addCatalogLesson(module.id, { title: 'Lesson A' });
    const { user } = await openModule(module.id, 'Evacuation');
    await screen.findByText('Lesson A');

    await user.click(screen.getByRole('button', { name: 'Edit Lesson A' }));
    const title = await screen.findByLabelText('Title');
    await user.clear(title);
    await user.type(title, 'Lesson Z');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Lesson Z')).toBeInTheDocument();
  });

  it('deletes a lesson after confirming', async () => {
    const module = addCatalogModule({ title: 'Evacuation' });
    addCatalogLesson(module.id, { title: 'Lesson A' });
    const { user } = await openModule(module.id, 'Evacuation');
    await screen.findByText('Lesson A');

    await user.click(screen.getByRole('button', { name: 'Delete Lesson A' }));
    await user.click(await screen.findByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('No lessons yet')).toBeInTheDocument();
  });

  it('edits the module itself', async () => {
    const module = addCatalogModule({ title: 'Evacuation' });
    const { user } = await openModule(module.id, 'Evacuation');

    await user.click(screen.getByRole('button', { name: 'Edit module' }));
    const title = await screen.findByLabelText('Title');
    await user.clear(title);
    await user.type(title, 'Evacuation plans');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      await screen.findByRole('heading', { name: 'Evacuation plans', level: 1 }),
    ).toBeInTheDocument();
  });

  it('says so when the module does not exist', async () => {
    signInAsAdmin();
    renderApp('/admin/formacoes/modulos/unknown');

    expect(await screen.findByText('This module no longer exists.')).toBeInTheDocument();
  });
});

describe('ModuleAdminPage saving problems', () => {
  it('keeps what was typed and shows the error when a save fails', async () => {
    const module = addCatalogModule({ title: 'Evacuation' });
    const lesson = addCatalogLesson(module.id, { title: 'Lesson A' });
    server.use(http.put('*/api/v1/admin/lessons/:id', () => problem(500, 'server.error')));
    const { user } = await openModule(module.id, 'Evacuation');
    await screen.findByText('Lesson A');

    await user.click(screen.getByRole('button', { name: `Edit ${lesson.title}` }));
    const title = await screen.findByLabelText('Title');
    await user.clear(title);
    await user.type(title, 'Lesson Z');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveValue('Lesson Z');
  });

  it('reloads and explains when the lesson was changed by someone else', async () => {
    const module = addCatalogModule({ title: 'Evacuation' });
    const lesson = addCatalogLesson(module.id, { title: 'Lesson A' });
    const { user } = await openModule(module.id, 'Evacuation');
    await screen.findByText('Lesson A');
    lesson.version = 5;

    await user.click(screen.getByRole('button', { name: 'Edit Lesson A' }));
    await user.type(await screen.findByLabelText('Title'), '!');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText(/changed this in the meantime/i)).toBeInTheDocument();
    await vi.waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('reloads and explains when the order was changed by someone else', async () => {
    const module = addCatalogModule({ title: 'Evacuation' });
    addCatalogLesson(module.id, { title: 'Lesson A' });
    addCatalogLesson(module.id, { title: 'Lesson B' });
    const { user } = await openModule(module.id, 'Evacuation');
    await screen.findByText('Lesson A');
    module.version = 3;

    await user.click(screen.getByRole('button', { name: 'Move Lesson A down' }));

    expect((await screen.findAllByText(/changed this in the meantime/i)).length).toBeGreaterThan(0);
  });
});

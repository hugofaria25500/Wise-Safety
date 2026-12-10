import { screen, within } from '@testing-library/react';
import { addCatalogCourse, addCatalogLesson, addCatalogModule } from '@/test/msw/catalog-handlers';
import { db } from '@/test/msw/db';
import { renderApp, signIn, signInAsAdmin } from '@/test/render';

async function openCourses() {
  signInAsAdmin();
  const view = renderApp('/admin/cursos');
  await screen.findByRole('heading', { name: 'Courses', level: 1 });
  return view;
}

describe('CourseListPage', () => {
  it('keeps trainees out', async () => {
    signIn();
    const { router } = renderApp('/admin/cursos');

    await vi.waitFor(() => {
      expect(router.state.location.pathname).toBe('/formacao');
    });
  });

  it('shows an empty state when there are no courses', async () => {
    await openCourses();

    expect(await screen.findByText('No courses yet')).toBeInTheDocument();
  });

  it('shows each course with its status, its size and the lessons without video', async () => {
    const course = addCatalogCourse({ title: 'Fire safety', status: 'PUBLISHED' });
    const module = addCatalogModule(course.id, { title: 'Evacuation' });
    addCatalogLesson(module.id, { durationSeconds: 60, videoSizeBytes: 1_000 });
    addCatalogLesson(module.id);
    addCatalogCourse({ title: 'Events' });
    await openCourses();

    const link = await screen.findByRole('link', { name: 'Fire safety' });
    const card = within(link.closest('li')!);
    expect(link).toHaveAttribute('href', `/admin/cursos/${course.id}`);
    expect(card.getByText('Published')).toBeInTheDocument();
    expect(card.getByText('1 module · 2 lessons')).toBeInTheDocument();
    expect(card.getByText('1 lesson without video')).toBeInTheDocument();
    const other = within(screen.getByRole('link', { name: 'Events' }).closest('li')!);
    expect(other.getByText('Draft')).toBeInTheDocument();
    expect(other.queryByText(/without video/)).not.toBeInTheDocument();
  });

  it('creates a draft course with the chosen icon and opens its page', async () => {
    const { user, router } = await openCourses();
    await screen.findByText('No courses yet');

    await user.click(screen.getByRole('button', { name: 'New course' }));
    await user.type(await screen.findByLabelText('Title'), 'Fire safety');
    await user.click(screen.getByRole('radio', { name: 'Events' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      await screen.findByRole('heading', { name: 'Fire safety', level: 1 }),
    ).toBeInTheDocument();
    const [course] = db.state.catalog.courses;
    expect(course).toMatchObject({ title: 'Fire safety', icon: 'EVENTS', status: 'DRAFT' });
    expect(router.state.location.pathname).toBe(`/admin/cursos/${course!.id}`);
  });

  it('asks for a title', async () => {
    const { user } = await openCourses();
    await screen.findByText('No courses yet');

    await user.click(screen.getByRole('button', { name: 'New course' }));
    await user.click(await screen.findByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Enter a title.')).toBeInTheDocument();
    expect(db.state.catalog.courses).toHaveLength(0);
  });
});

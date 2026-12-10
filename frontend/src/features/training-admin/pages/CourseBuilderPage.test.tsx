import { fireEvent, screen, within } from '@testing-library/react';
import { HttpResponse, http } from 'msw';
import { addCatalogCourse, addCatalogLesson, addCatalogModule } from '@/test/msw/catalog-handlers';
import { type CatalogCourse, db } from '@/test/msw/db';
import { problem } from '@/test/msw/problem';
import { server } from '@/test/msw/server';
import { renderApp, signInAsAdmin } from '@/test/render';

async function openCourse(course: CatalogCourse) {
  signInAsAdmin();
  const view = renderApp(`/admin/cursos/${course.id}`);
  await screen.findByRole('heading', { name: course.title, level: 1 });
  return view;
}

function moduleTitles() {
  return screen
    .getAllByRole('article')
    .map((article) => within(article).getByRole('heading', { level: 2 }).textContent);
}

function lessonTitles(moduleTitle: string) {
  return within(screen.getByRole('article', { name: moduleTitle }))
    .getAllByRole('listitem')
    .map((item) => within(item).getByText(/^Lesson /).textContent);
}

/** A course with one module ("Evacuation") and the given lessons in it. */
function courseWithLessons(...lessons: Parameters<typeof addCatalogLesson>[1][]) {
  const course = addCatalogCourse({ title: 'Fire safety' });
  const module = addCatalogModule(course.id, { title: 'Evacuation' });
  return { course, module, lessons: lessons.map((lesson) => addCatalogLesson(module.id, lesson)) };
}

describe('CourseBuilderPage', () => {
  it('says so when the course does not exist', async () => {
    signInAsAdmin();
    renderApp('/admin/cursos/unknown');

    expect(await screen.findByText('This course no longer exists.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to courses' })).toHaveAttribute(
      'href',
      '/admin/cursos',
    );
  });

  it('invites to add the first module and adds it', async () => {
    const course = addCatalogCourse({ title: 'Fire safety' });
    const { user } = await openCourse(course);
    expect(screen.getByText('This course has no modules yet')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add module' }));
    await user.type(await screen.findByLabelText('Title'), 'Evacuation');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    const module = await screen.findByRole('article', { name: 'Evacuation' });
    expect(within(module).getByText('Module 1')).toBeInTheDocument();
    expect(within(module).getByText('No lessons in this module yet.')).toBeInTheDocument();
    expect(db.state.catalog.modules).toHaveLength(1);
  });

  it('shows the modules in order with their lessons and size', async () => {
    const course = addCatalogCourse({ title: 'Fire safety' });
    const second = addCatalogModule(course.id, { title: 'Alarms', position: 1 });
    addCatalogModule(course.id, { title: 'Evacuation', position: 0 });
    addCatalogLesson(second.id, { title: 'Lesson A', durationSeconds: 120, videoSizeBytes: 1 });
    addCatalogLesson(second.id, { title: 'Lesson B', durationSeconds: 60, videoSizeBytes: 1 });
    await openCourse(course);

    expect(moduleTitles()).toEqual(['Evacuation', 'Alarms']);
    const alarms = within(screen.getByRole('article', { name: 'Alarms' }));
    expect(alarms.getByText('Module 2')).toBeInTheDocument();
    expect(alarms.getByText('2 lessons · 3 min')).toBeInTheDocument();
    expect(screen.getByText('2 modules · 2 lessons · 3 min')).toBeInTheDocument();
  });

  it('warns about the lessons that have no video yet', async () => {
    const { course } = courseWithLessons({ title: 'Lesson A' }, { title: 'Lesson B' });
    await openCourse(course);

    expect(screen.getByText(/2 lessons have no video yet/)).toBeInTheDocument();
  });
});

describe('CourseBuilderPage course actions', () => {
  it('edits the course', async () => {
    const course = addCatalogCourse({ title: 'Fire safety' });
    const { user } = await openCourse(course);

    await user.click(screen.getByRole('button', { name: 'Edit' }));
    const title = await screen.findByLabelText('Title');
    await user.clear(title);
    await user.type(title, 'Fire prevention');
    await user.click(screen.getByRole('radio', { name: 'Buildings' }));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(
      await screen.findByRole('heading', { name: 'Fire prevention', level: 1 }),
    ).toBeInTheDocument();
    expect(db.state.catalog.courses[0]).toMatchObject({ icon: 'BUILDINGS', status: 'DRAFT' });
  });

  it('publishes the course and moves it back to draft', async () => {
    const course = addCatalogCourse({ title: 'Fire safety' });
    const { user } = await openCourse(course);
    expect(screen.getByText('Draft')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Publish' }));

    expect(await screen.findByText('Course published.')).toBeInTheDocument();
    expect(await screen.findByText('Published')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Move to draft' }));
    expect(await screen.findByText('The course is a draft again.')).toBeInTheDocument();
    expect(db.state.catalog.courses[0]?.status).toBe('DRAFT');
  });

  it('deletes the course after confirming and goes back to the list', async () => {
    const { course } = courseWithLessons({ title: 'Lesson A' });
    const { user, router } = await openCourse(course);

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = await screen.findByRole('alertdialog');
    expect(within(dialog).getByText(/modules, lessons and videos are deleted/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('No courses yet')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/admin/cursos');
    expect(db.state.catalog.modules).toHaveLength(0);
    expect(db.state.catalog.lessons).toHaveLength(0);
    // The page is usable again once the dialog is gone.
    await user.click(screen.getByRole('button', { name: 'New course' }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });
});

describe('CourseBuilderPage modules', () => {
  function twoModules() {
    const course = addCatalogCourse({ title: 'Fire safety' });
    addCatalogModule(course.id, { title: 'Alarms' });
    addCatalogModule(course.id, { title: 'Evacuation' });
    return course;
  }

  it('moves a module down', async () => {
    const { user } = await openCourse(twoModules());

    await user.click(screen.getByRole('button', { name: 'Move module Alarms down' }));

    await vi.waitFor(() => {
      expect(moduleTitles()).toEqual(['Evacuation', 'Alarms']);
    });
    expect(screen.getByRole('button', { name: 'Move module Evacuation down' })).toBeEnabled();
  });

  it('keeps the first module from moving up and the last from moving down', async () => {
    await openCourse(twoModules());

    expect(screen.getByRole('button', { name: 'Move module Alarms up' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Move module Evacuation down' })).toBeDisabled();
  });

  it('edits a module', async () => {
    const { user } = await openCourse(twoModules());

    await user.click(screen.getByRole('button', { name: 'Edit module Alarms' }));
    const title = await screen.findByLabelText('Title');
    await user.clear(title);
    await user.type(title, 'Fire alarms');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('article', { name: 'Fire alarms' })).toBeInTheDocument();
  });

  it('deletes a module after confirming and renumbers the others', async () => {
    const { user } = await openCourse(twoModules());

    await user.click(screen.getByRole('button', { name: 'Delete module Alarms' }));
    const dialog = await screen.findByRole('alertdialog');
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));

    await vi.waitFor(() => {
      expect(moduleTitles()).toEqual(['Evacuation']);
    });
    expect(
      within(screen.getByRole('article', { name: 'Evacuation' })).getByText('Module 1'),
    ).toBeInTheDocument();
  });

  it('reloads and explains when the course was changed by someone else', async () => {
    const course = twoModules();
    const { user } = await openCourse(course);
    course.version = 3;

    await user.click(screen.getByRole('button', { name: 'Move module Alarms down' }));

    expect((await screen.findAllByText(/changed this in the meantime/i)).length).toBeGreaterThan(0);
    expect(moduleTitles()).toEqual(['Alarms', 'Evacuation']);
  });
});

describe('CourseBuilderPage lessons', () => {
  it('adds a lesson to a module', async () => {
    const { course } = courseWithLessons();
    const { user } = await openCourse(course);

    await user.click(screen.getByRole('button', { name: 'Add lesson to Evacuation' }));
    await user.type(await screen.findByLabelText('Title'), 'Lesson A');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await vi.waitFor(() => {
      expect(lessonTitles('Evacuation')).toEqual(['Lesson A']);
    });
    expect(db.state.catalog.lessons).toHaveLength(1);
  });

  it('moves a lesson down', async () => {
    const { course } = courseWithLessons({ title: 'Lesson A' }, { title: 'Lesson B' });
    const { user } = await openCourse(course);

    await user.click(screen.getByRole('button', { name: 'Move lesson Lesson A down' }));

    await vi.waitFor(() => {
      expect(lessonTitles('Evacuation')).toEqual(['Lesson B', 'Lesson A']);
    });
  });

  it('keeps the first lesson from moving up and the last from moving down', async () => {
    const { course } = courseWithLessons({ title: 'Lesson A' }, { title: 'Lesson B' });
    await openCourse(course);

    expect(screen.getByRole('button', { name: 'Move lesson Lesson A up' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Move lesson Lesson B down' })).toBeDisabled();
  });

  it('edits a lesson', async () => {
    const { course } = courseWithLessons({ title: 'Lesson A' });
    const { user } = await openCourse(course);

    await user.click(screen.getByRole('button', { name: 'Edit lesson Lesson A' }));
    const title = await screen.findByLabelText('Title');
    await user.clear(title);
    await user.type(title, 'Lesson Z');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    await vi.waitFor(() => {
      expect(lessonTitles('Evacuation')).toEqual(['Lesson Z']);
    });
  });

  it('deletes a lesson after confirming', async () => {
    const { course } = courseWithLessons({ title: 'Lesson A' });
    const { user } = await openCourse(course);

    await user.click(screen.getByRole('button', { name: 'Delete lesson Lesson A' }));
    const dialog = await screen.findByRole('alertdialog');
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('No lessons in this module yet.')).toBeInTheDocument();
  });
});

describe('CourseBuilderPage saving problems', () => {
  it('keeps what was typed and shows the error when a save fails', async () => {
    const { course } = courseWithLessons({ title: 'Lesson A' });
    server.use(http.put('*/api/v1/admin/lessons/:id', () => problem(500, 'server.error')));
    const { user } = await openCourse(course);

    await user.click(screen.getByRole('button', { name: 'Edit lesson Lesson A' }));
    const title = await screen.findByLabelText('Title');
    await user.clear(title);
    await user.type(title, 'Lesson Z');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveValue('Lesson Z');
  });

  it('reloads and explains when the lesson was changed by someone else', async () => {
    const { course, lessons } = courseWithLessons({ title: 'Lesson A' });
    const { user } = await openCourse(course);
    lessons[0]!.version = 5;

    await user.click(screen.getByRole('button', { name: 'Edit lesson Lesson A' }));
    await user.type(await screen.findByLabelText('Title'), '!');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText(/changed this in the meantime/i)).toBeInTheDocument();
    await vi.waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('reloads and explains when the lessons were reordered by someone else', async () => {
    const { course, module } = courseWithLessons({ title: 'Lesson A' }, { title: 'Lesson B' });
    const { user } = await openCourse(course);
    module.version = 3;

    await user.click(screen.getByRole('button', { name: 'Move lesson Lesson A down' }));

    expect((await screen.findAllByText(/changed this in the meantime/i)).length).toBeGreaterThan(0);
  });
});

// jsdom can't read a video file, so the length comes from here.
vi.mock('../lib/video-duration', () => ({ readVideoDuration: () => Promise.resolve(125) }));

describe('CourseBuilderPage lesson videos', () => {
  async function openLesson(overrides: Parameters<typeof addCatalogLesson>[1] = {}) {
    const { course } = courseWithLessons({ title: 'Lesson A', ...overrides });
    return openCourse(course);
  }

  it('says when a lesson has no video yet', async () => {
    await openLesson();

    expect(screen.getByText('No video yet')).toBeInTheDocument();
  });

  it('uploads an MP4 and shows its length and size', async () => {
    await openLesson();
    const file = new File([new Uint8Array(1_500_000)], 'plan.mp4', { type: 'video/mp4' });

    fireEvent.change(screen.getByLabelText('Upload video for Lesson A'), {
      target: { files: [file] },
    });

    expect(await screen.findByText('2:05 · 1.5 MB')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove video of Lesson A' })).toBeInTheDocument();
    expect(screen.getByLabelText('Replace video of Lesson A')).toBeInTheDocument();
    expect(screen.queryByText(/no video yet\./)).not.toBeInTheDocument();
  });

  it('refuses a file that is not an MP4 without sending it', async () => {
    await openLesson();
    const file = new File(['video'], 'plan.mov', { type: 'video/quicktime' });

    fireEvent.change(screen.getByLabelText('Upload video for Lesson A'), {
      target: { files: [file] },
    });

    expect((await screen.findAllByText('Only MP4 videos can be uploaded.')).length).toBeGreaterThan(
      0,
    );
    expect(db.state.catalog.uploads.size).toBe(0);
    expect(screen.getByText('No video yet')).toBeInTheDocument();
  });

  it('removes a video', async () => {
    const { user } = await openLesson({ durationSeconds: 90, videoSizeBytes: 3_000_000 });
    expect(screen.getByText('1:30 · 3 MB')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove video of Lesson A' }));
    const dialog = await screen.findByRole('alertdialog');
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('No video yet')).toBeInTheDocument();
  });

  it('explains when the storage refuses the file', async () => {
    server.use(
      http.put(
        'https://storage.test/videos/*',
        () =>
          new HttpResponse(null, { status: 403, headers: { 'Access-Control-Allow-Origin': '*' } }),
      ),
    );
    await openLesson();

    fireEvent.change(screen.getByLabelText('Upload video for Lesson A'), {
      target: { files: [new File(['video'], 'plan.mp4', { type: 'video/mp4' })] },
    });

    expect((await screen.findAllByText(/upload failed/i)).length).toBeGreaterThan(0);
    expect(screen.getByText('No video yet')).toBeInTheDocument();
  });
});

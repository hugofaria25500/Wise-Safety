import { screen, within } from '@testing-library/react';
import i18n from '@/i18n';
import { server } from '@/test/msw/server';
import { renderApp } from '@/test/render';
import { meta } from './HomePage';

describe('HomePage', () => {
  it('is in Portuguese under /pt', async () => {
    renderApp('/pt');

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Planeamos a segurança para que tudo o resto aconteça',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Duas áreas, o mesmo rigor' }),
    ).toBeVisible();
  });

  it('is in English under /en', async () => {
    renderApp('/en');

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'We plan for safety so everything else can happen',
      }),
    ).toBeInTheDocument();
  });

  it('switches language and keeps the page', async () => {
    const { user, router } = renderApp('/pt');
    await screen.findByRole('heading', { level: 1 });

    const languages = screen.getAllByRole('navigation', { name: 'Idioma' })[0]!;
    await user.click(within(languages).getByRole('link', { name: 'English' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: /We plan for safety/ }),
    ).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/en');
  });

  it('links to the Academy and the company contacts', async () => {
    renderApp('/en');
    await screen.findByRole('heading', { level: 1 });

    expect(screen.getAllByRole('link', { name: 'Academy' })[0]).toHaveAttribute(
      'href',
      '/academia',
    );
    expect(screen.getByRole('link', { name: 'Send an email' })).toHaveAttribute(
      'href',
      'mailto:info@wisesafety.pt',
    );
    expect(screen.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/company/wisesafety/',
    );
  });

  it('opens and closes the mobile menu', async () => {
    const { user } = renderApp('/en');
    await screen.findByRole('heading', { level: 1 });

    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const menu = document.getElementById('site-menu')!;
    await user.click(within(menu).getByRole('link', { name: 'Services' }));

    expect(document.getElementById('site-menu')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('makes no API call: public pages never restore the session', async () => {
    const requests: string[] = [];
    server.events.on('request:start', ({ request }) => {
      requests.push(request.url);
    });

    renderApp('/pt');
    await screen.findByRole('heading', { level: 1 });

    expect(requests).toEqual([]);
  });

  it('has a title and description per language', () => {
    const titles = (['pt', 'en'] as const).map((lang) =>
      meta({ params: { lang } } as unknown as Parameters<typeof meta>[0]),
    );

    expect(titles[0]).toContainEqual({ title: 'WiseSafety | Segurança para eventos e edifícios' });
    expect(titles[1]).toContainEqual({ title: 'WiseSafety | Safety for events and buildings' });
  });
});

describe('public routes', () => {
  it('opens the Portuguese site at /', async () => {
    const { router } = renderApp('/');

    await screen.findByRole('heading', { level: 1, name: /Planeamos a segurança/ });
    expect(router.state.location.pathname).toBe('/pt');
  });

  it('shows the not-found page for an unknown language', async () => {
    renderApp('/fr');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});

describe('language preference', () => {
  it('reading a page in another language keeps the saved language', async () => {
    renderApp('/pt');
    await screen.findByRole('heading', { level: 1, name: /Planeamos a segurança/ });

    expect(i18n.language).toBe('en');
  });

  it('picking a language with the PT/EN links saves it', async () => {
    const { user } = renderApp('/en');
    await screen.findByRole('heading', { level: 1 });

    const languages = screen.getAllByRole('navigation', { name: 'Language' })[0]!;
    await user.click(within(languages).getByRole('link', { name: 'Português' }));

    expect(i18n.language).toBe('pt-PT');
  });
});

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
        name: 'Segurança para os lugares e momentos que reúnem pessoas',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Inovação em segurança para edifícios, instalações e eventos',
      }),
    ).toBeVisible();
  });

  it('is in English under /en', async () => {
    renderApp('/en');

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Safety for the places and moments that bring people together',
      }),
    ).toBeInTheDocument();
  });

  it('switches language and keeps the page', async () => {
    const { user, router } = renderApp('/pt');
    await screen.findByRole('heading', { level: 1 });

    const languages = screen.getAllByRole('navigation', { name: 'Idioma' })[0]!;
    await user.click(within(languages).getByRole('link', { name: 'English' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: /Safety for the places/ }),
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

  it('shows described, responsive photos and loads only the first one eagerly', async () => {
    renderApp('/en');
    await screen.findByRole('heading', { level: 1 });

    const hero = screen.getByRole('img', { name: /Audience at a concert/ });
    expect(hero).toHaveAttribute('loading', 'eager');
    expect(hero).toHaveAttribute(
      'srcset',
      expect.stringContaining('/brand/photos/hero-1600.webp 1600w'),
    );
    expect(hero.closest('picture')?.querySelector('source')).toHaveAttribute(
      'srcset',
      expect.stringContaining('/brand/photos/hero-narrow-640.webp 640w'),
    );
    expect(screen.getByRole('img', { name: 'Pena Palace, in Sintra' })).toHaveAttribute(
      'loading',
      'lazy',
    );
  });

  it('presents the company, its key numbers and its commitment', async () => {
    renderApp('/en');
    await screen.findByRole('heading', { level: 1 });

    expect(screen.getAllByRole('link', { name: 'About us' })[0]).toHaveAttribute(
      'href',
      '/en#about',
    );
    expect(
      screen.getByRole('heading', { level: 3, name: 'WiseSafety in numbers' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Years of team experience')).toBeInTheDocument();
    const commitment = screen.getByRole('heading', {
      level: 2,
      name: 'Questioning every action we take, every day',
    }).parentElement!;
    expect(
      within(commitment)
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(['Development strategy', 'What drives us', 'Our technical team’s responsibility']);
  });

  it('lists the nine services', async () => {
    renderApp('/pt');
    const title = await screen.findByRole('heading', {
      level: 2,
      name: 'Do planeamento à implementação, sempre com o máximo rigor',
    });

    const services = title.closest('section')!;
    expect(within(services).getAllByRole('heading', { level: 3 })).toHaveLength(9);
    expect(
      within(services).getByRole('heading', { name: 'Planos de Segurança de Eventos' }),
    ).toBeInTheDocument();
  });

  it('shows the testimonials with who said them, and the reference clients', async () => {
    renderApp('/pt');
    await screen.findByRole('heading', { level: 1 });

    expect(screen.getByText(/desde a primeira hora/)).toBeInTheDocument();
    expect(screen.getAllByRole('figure').filter((f) => f.querySelector('blockquote'))).toHaveLength(
      7,
    );
    expect(
      screen.getByText('Coordenação de Segurança · Centro Cultural de Belém'),
    ).toBeInTheDocument();
    const clients = screen
      .getByRole('heading', { level: 2, name: 'Organizações que confiam em nós' })
      .closest('section')!;
    expect(within(clients).getByText('Altice Arena')).toBeInTheDocument();
  });

  it('names the landmark events the company worked on', async () => {
    renderApp('/en');
    const title = await screen.findByRole('heading', {
      level: 2,
      name: 'Present where responsibility is greatest',
    });

    const band = title.closest('section')!;
    expect(within(band).getByText('Web Summit')).toBeInTheDocument();
    expect(within(band).getByText('60,000 attendees over 4 days')).toBeInTheDocument();
  });

  it('links to ProSafe in a new tab and says so', async () => {
    renderApp('/en');
    await screen.findByRole('heading', { level: 1 });

    const link = screen.getByRole('link', {
      // jsdom trims the space before the hidden note; browsers keep it.
      name: /^Discover ProSafe\s*\(opens in a new tab\)$/,
    });
    expect(link).toHaveAttribute('href', 'https://www.prosafe.pt/');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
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

    await screen.findByRole('heading', { level: 1, name: /Segurança para os lugares/ });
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
    await screen.findByRole('heading', { level: 1, name: /Segurança para os lugares/ });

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

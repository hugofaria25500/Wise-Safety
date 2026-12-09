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

  it('links to Training and the company contacts', async () => {
    renderApp('/en');
    await screen.findByRole('heading', { level: 1 });

    expect(screen.getAllByRole('link', { name: 'Training' })[0]).toHaveAttribute(
      'href',
      '/formacao',
    );
    expect(screen.getByRole('link', { name: 'Send an email' })).toHaveAttribute(
      'href',
      'mailto:info@wisesafety.pt',
    );
    expect(screen.getByRole('link', { name: 'LinkedIn (opens in a new tab)' })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/company/wisesafety/',
    );
  });

  it('shows the described, responsive hero photo, loaded eagerly', async () => {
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
    expect(screen.getAllByRole('img')).toHaveLength(1);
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

  it('points from the opening photo to the content below it', async () => {
    renderApp('/en');
    await screen.findByRole('heading', { level: 1 });

    expect(screen.getByRole('link', { name: 'Scroll to the content' })).toHaveAttribute(
      'href',
      '/en#about',
    );
  });

  it('shows a montage of animated safety scenes in the hero, skipped by screen readers', async () => {
    renderApp('/en');
    await screen.findByRole('heading', { level: 1 });

    const captions = [
      'Evacuation',
      'Video surveillance',
      'Fire detection',
      'Audit',
      'Emergency exit',
    ];
    for (const caption of captions) {
      expect(screen.getByText(caption).closest('[aria-hidden="true"]')).toBeInTheDocument();
    }
  });

  it('lets the visitor pause the decorative animation of the hero', async () => {
    const { user } = renderApp('/en');
    await screen.findByRole('heading', { level: 1 });
    const hero = screen.getByRole('heading', { level: 1 }).closest('section')!;

    await user.click(within(hero).getByRole('button', { name: 'Pause the decorative animation' }));

    expect(
      within(hero).getByRole('button', { name: 'Play the decorative animation' }),
    ).toBeInTheDocument();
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
    expect(within(services).queryByRole('link')).not.toBeInTheDocument();
  });

  it('leaves ProSafe off the home page while its site is offline', async () => {
    renderApp('/pt');
    await screen.findByRole('heading', { level: 1 });

    expect(screen.queryByText(/ProSafe/)).not.toBeInTheDocument();
  });

  it('shows one testimonial at a time and lets the visitor move between them', async () => {
    const { user } = renderApp('/pt');
    await screen.findByRole('heading', { level: 1 });
    const carousel = screen.getByRole('region', { name: 'A confiança de quem trabalha connosco' });

    expect(within(carousel).getByText(/desde a primeira hora/)).toBeInTheDocument();
    expect(
      within(carousel).getByText('Coordenação de Segurança · Centro Cultural de Belém'),
    ).toBeInTheDocument();
    expect(within(carousel).getByRole('group', { name: '1 de 7' })).toBeInTheDocument();

    await user.click(within(carousel).getByRole('button', { name: 'Testemunho seguinte' }));
    expect(within(carousel).getByText(/disponibilidade permanente/)).toBeInTheDocument();

    await user.click(within(carousel).getByRole('button', { name: 'Ver testemunho 7' }));
    expect(within(carousel).getByText(/Dolce Vita/)).toBeInTheDocument();
    expect(within(carousel).getByRole('button', { name: 'Ver testemunho 7' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('hides the repeated marquee copy of the reference clients from screen readers', async () => {
    renderApp('/pt');
    await screen.findByRole('heading', { level: 1 });

    const clients = screen
      .getByRole('heading', { level: 2, name: 'Organizações que confiam em nós' })
      .closest('section')!;
    // Three copies in the DOM: the still list, the moving list and its repeat (CSS shows either
    // the still list or the moving one, depending on reduced motion).
    const copies = within(clients).getAllByText('Altice Arena');
    expect(copies).toHaveLength(3);
    expect(copies.filter((copy) => copy.closest('[aria-hidden="true"]'))).toHaveLength(1);
    expect(
      within(clients).getByRole('button', { name: 'Pausar animação dos clientes' }),
    ).toBeInTheDocument();
  });

  it('shows the news highlights, linked from the menu', async () => {
    renderApp('/en');
    await screen.findByRole('heading', { level: 1 });

    expect(screen.getAllByRole('link', { name: 'News' })[0]).toHaveAttribute('href', '/en#news');
    const news = screen
      .getByRole('heading', { level: 2, name: 'Where we have been' })
      .closest('section')!;
    expect(within(news).getAllByRole('article')).toHaveLength(4);
    expect(within(news).getByRole('heading', { level: 3, name: 'Web Summit' })).toBeInTheDocument();
  });

  it('lists every way to reach the company', async () => {
    renderApp('/en');
    await screen.findByRole('heading', { level: 1 });

    const contact = screen
      .getByRole('heading', { level: 2, name: 'Talk to us' })
      .closest('section')!;
    expect(within(contact).getByRole('link', { name: '+351 219 290 199' })).toHaveAttribute(
      'href',
      'tel:+351219290199',
    );
    expect(within(contact).getByRole('link', { name: /View on map/ })).toHaveAttribute(
      'target',
      '_blank',
    );
    expect(
      within(contact).getByRole('link', { name: /View on map\s*\(opens in a new tab\)/ }),
    ).toHaveAttribute('rel', 'noopener noreferrer');
    expect(within(contact).getByRole('link', { name: 'info@wisesafety.pt' })).toHaveAttribute(
      'href',
      'mailto:info@wisesafety.pt',
    );
  });

  it('links to the official complaints book in the footer', async () => {
    renderApp('/pt');
    await screen.findByRole('heading', { level: 1 });

    expect(screen.getByRole('link', { name: /Livro de Reclamações/ })).toHaveAttribute(
      'href',
      'https://www.livroreclamacoes.pt/Inicio/',
    );
    expect(screen.getByRole('link', { name: /Livro de Reclamações/ })).toHaveAttribute(
      'rel',
      'noopener noreferrer',
    );
    expect(screen.getByRole('link', { name: /LinkedIn.*novo separador/ })).toHaveAttribute(
      'target',
      '_blank',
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

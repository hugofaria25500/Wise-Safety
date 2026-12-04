import { screen, within } from '@testing-library/react';
import { db } from '@/test/msw/db';
import { addOrganization } from '@/test/msw/organization-handlers';
import { renderApp, signInAsAdmin } from '@/test/render';

async function openOrganizations(route = '/admin/organizacoes') {
  signInAsAdmin();
  const view = renderApp(route);
  await screen.findByRole('heading', { name: 'Organizations', level: 1 });
  return view;
}

function row(name: string) {
  return screen.getByRole('cell', { name }).closest('tr')!;
}

describe('OrganizationListPage', () => {
  it('shows an empty state with a call to action', async () => {
    await openOrganizations();

    expect(await screen.findByText('No organizations yet')).toBeInTheDocument();
  });

  it('lists organizations by name with their type', async () => {
    addOrganization({ name: 'Universidade do Minho', type: 'UNIVERSITY' });
    addOrganization({ name: 'ACME', type: 'COMPANY' });
    await openOrganizations();

    await screen.findByRole('cell', { name: 'ACME' });
    const names = screen
      .getAllByRole('row')
      .slice(1)
      .map((r) => within(r).getAllByRole('cell')[0]?.textContent);
    expect(names).toEqual(['ACME', 'Universidade do Minho']);
    expect(within(row('Universidade do Minho')).getByText('University')).toBeInTheDocument();
  });

  it('searches by name and can clear the filters', async () => {
    addOrganization({ name: 'ACME' });
    addOrganization({ name: 'Globex' });
    const { user, router } = await openOrganizations();
    await screen.findByRole('cell', { name: 'ACME' });

    await user.type(screen.getByLabelText('Search organizations'), 'zzz');

    expect(await screen.findByText('No organizations found')).toBeInTheDocument();
    expect(router.state.location.search).toBe('?q=zzz');

    const searches: string[] = [];
    router.subscribe((state) => searches.push(state.location.search));
    await user.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(await screen.findByRole('cell', { name: 'Globex' })).toBeInTheDocument();
    expect(screen.getByLabelText('Search organizations')).toHaveValue('');
    expect(searches).toEqual(['']);
  });

  it('filters by type from the URL', async () => {
    addOrganization({ name: 'ACME', type: 'COMPANY' });
    addOrganization({ name: 'Universidade do Minho', type: 'UNIVERSITY' });
    await openOrganizations('/admin/organizacoes?type=UNIVERSITY');

    expect(await screen.findByRole('cell', { name: 'Universidade do Minho' })).toBeInTheDocument();
    expect(screen.queryByRole('cell', { name: 'ACME' })).not.toBeInTheDocument();
  });

  it('creates an organization', async () => {
    const { user } = await openOrganizations();
    await screen.findByText('No organizations yet');

    await user.click(screen.getAllByRole('button', { name: 'New organization' })[0]!);
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Name'), 'Initech');
    await user.click(within(dialog).getByRole('combobox', { name: 'Type' }));
    await user.click(await screen.findByRole('option', { name: 'Other' }));
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Organization created.')).toBeInTheDocument();
    expect(await screen.findByRole('cell', { name: 'Initech' })).toBeInTheDocument();
    expect(within(row('Initech')).getByText('Other')).toBeInTheDocument();
  });

  it('shows client validation errors', async () => {
    const { user } = await openOrganizations();
    await screen.findByText('No organizations yet');

    await user.click(screen.getAllByRole('button', { name: 'New organization' })[0]!);
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await within(dialog).findByText('Enter the name.')).toBeInTheDocument();
  });

  it('shows a duplicate name error on the name field', async () => {
    addOrganization({ name: 'ACME' });
    const { user } = await openOrganizations();
    await screen.findByRole('cell', { name: 'ACME' });

    await user.click(screen.getByRole('button', { name: 'New organization' }));
    const dialog = await screen.findByRole('dialog');
    await user.type(within(dialog).getByLabelText('Name'), 'acme');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(
      await within(dialog).findByText('An organization with this name already exists.'),
    ).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Name')).toHaveAttribute('aria-invalid', 'true');
  });

  it('edits an organization', async () => {
    addOrganization({ name: 'ACME' });
    const { user } = await openOrganizations();
    await screen.findByRole('cell', { name: 'ACME' });

    await user.click(screen.getByRole('button', { name: 'Edit ACME' }));
    const dialog = await screen.findByRole('dialog');
    const name = within(dialog).getByLabelText('Name');
    await user.clear(name);
    await user.type(name, 'ACME Corp');
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('cell', { name: 'ACME Corp' })).toBeInTheDocument();
  });

  it('reloads and explains when someone else changed the organization', async () => {
    const acme = addOrganization({ name: 'ACME' });
    const { user } = await openOrganizations();
    await screen.findByRole('cell', { name: 'ACME' });
    acme.name = 'ACME (renamed elsewhere)';
    acme.version = 1;

    await user.click(screen.getByRole('button', { name: 'Edit ACME' }));
    await user.click(
      within(await screen.findByRole('dialog')).getByRole('button', { name: 'Save' }),
    );

    expect(await screen.findByText(/Someone else changed this/)).toBeInTheDocument();
    expect(
      await screen.findByRole('cell', { name: 'ACME (renamed elsewhere)' }),
    ).toBeInTheDocument();
  });

  it('deletes an organization after confirmation', async () => {
    addOrganization({ name: 'ACME' });
    const { user } = await openOrganizations();
    await screen.findByRole('cell', { name: 'ACME' });

    await user.click(screen.getByRole('button', { name: 'Delete ACME' }));
    const dialog = await screen.findByRole('alertdialog');
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('Organization deleted.')).toBeInTheDocument();
    expect(await screen.findByText('No organizations yet')).toBeInTheDocument();
  });

  it('explains why an organization with users cannot be deleted', async () => {
    const acme = addOrganization({ name: 'ACME' });
    db.state.organizationsWithUsers.add(acme.id);
    const { user } = await openOrganizations();
    await screen.findByRole('cell', { name: 'ACME' });

    await user.click(screen.getByRole('button', { name: 'Delete ACME' }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Delete' }),
    );

    expect(await screen.findByText(/still has users/)).toBeInTheDocument();
    expect(screen.getByRole('cell', { name: 'ACME' })).toBeInTheDocument();
  });

  it('reloads the list when the organization was already deleted elsewhere', async () => {
    addOrganization({ name: 'ACME' });
    const { user } = await openOrganizations();
    await screen.findByRole('cell', { name: 'ACME' });
    db.state.organizations = [];

    await user.click(screen.getByRole('button', { name: 'Delete ACME' }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Delete' }),
    );

    expect(await screen.findByText('This organization no longer exists.')).toBeInTheDocument();
    expect(await screen.findByText('No organizations yet')).toBeInTheDocument();
  });

  it('goes back to the last page when the current one is past the end', async () => {
    for (let index = 1; index <= 21; index += 1) {
      addOrganization({ name: `Org ${String(index).padStart(2, '0')}` });
    }
    const { user, router } = await openOrganizations('/admin/organizacoes?page=1');
    await screen.findByRole('cell', { name: 'Org 21' });

    await user.click(screen.getByRole('button', { name: 'Delete Org 21' }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Delete' }),
    );

    expect(await screen.findByRole('cell', { name: 'Org 01' })).toBeInTheDocument();
    expect(router.state.location.search).toBe('');
    expect(screen.queryByText('No organizations yet')).not.toBeInTheDocument();
  });

  it('pages through long lists', async () => {
    for (let index = 1; index <= 21; index += 1) {
      addOrganization({ name: `Org ${String(index).padStart(2, '0')}` });
    }
    const { user } = await openOrganizations();
    await screen.findByRole('cell', { name: 'Org 01' });

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(await screen.findByRole('cell', { name: 'Org 21' })).toBeInTheDocument();
  });
});

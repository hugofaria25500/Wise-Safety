import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { RouterProvider, createMemoryRouter, useLocation } from 'react-router';
import { routes } from '@/app/router';
import { Toaster } from '@/components/ui/sonner';
import { useAuthStore } from '@/stores/auth-store';
import { DEMO_ADMIN, DEMO_USER, TEST_ADMIN_TOKEN, TEST_TOKEN } from './msw/db';

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false } },
  });
}

/** Renders the whole app (real routes, guards, layouts) starting at `route`. */
export function renderApp(route = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [route] });
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <RouterProvider router={router} />
      <Toaster />
    </QueryClientProvider>,
  );
  return { user, router };
}

/** Renders a single component with the providers it needs. */
export function renderWithProviders(ui: ReactElement, { route = '/' } = {}) {
  const router = createMemoryRouter(
    [
      { path: '/', element: ui },
      { path: '*', element: <CurrentLocation /> },
    ],
    { initialEntries: [route] },
  );
  const user = userEvent.setup();
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { user, router };
}

/** Starts the test as the logged-in demo user. */
export function signIn() {
  useAuthStore.setState({ status: 'authenticated', accessToken: TEST_TOKEN, user: DEMO_USER });
}

/** Starts the test as the logged-in demo admin (WiseSafety staff). */
export function signInAsAdmin() {
  useAuthStore.setState({
    status: 'authenticated',
    accessToken: TEST_ADMIN_TOKEN,
    user: DEMO_ADMIN,
  });
}

function CurrentLocation() {
  const location = useLocation();
  return <p data-testid="location">{location.pathname + location.search}</p>;
}

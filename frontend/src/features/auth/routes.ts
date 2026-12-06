import { type RouteConfigEntry, route } from '@react-router/dev/routes';

/** Login, register and accepting an invitation (guests only, see src/routes.ts). Each page is its own JS chunk. */
export const authRoutes: RouteConfigEntry[] = [
  route('login', 'features/auth/pages/LoginPage.tsx'),
  route('register', 'features/auth/pages/RegisterPage.tsx'),
  route('convite/:token', 'features/auth/pages/AcceptInvitationPage.tsx'),
];

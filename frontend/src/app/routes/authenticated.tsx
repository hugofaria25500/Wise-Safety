import { RequireAuth } from '../RequireAuth';
import { AppLayout } from '../layouts/AppLayout';

/** Layout route for everything behind login. */
export default function AuthenticatedRoute() {
  return (
    <RequireAuth>
      <AppLayout />
    </RequireAuth>
  );
}

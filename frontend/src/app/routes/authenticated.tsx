import { Outlet } from 'react-router';
import { RequireAuth } from '../RequireAuth';

/** Layout route for everything behind login. Each area (training, admin) brings its own shell. */
export default function AuthenticatedRoute() {
  return (
    <RequireAuth>
      <Outlet />
    </RequireAuth>
  );
}

import { RequireRole } from '../RequireRole';
import { AdminLayout } from '../layouts/AdminLayout';

/** Layout route for /admin: WiseSafety staff only. */
export default function AdminRoute() {
  return (
    <RequireRole requiredRole="ADMIN">
      <AdminLayout />
    </RequireRole>
  );
}

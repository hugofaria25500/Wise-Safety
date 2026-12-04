import { GuestOnly } from '../GuestOnly';
import { AuthLayout } from '../layouts/AuthLayout';

/** Layout route for login/register: logged-in users are sent on. */
export default function GuestRoute() {
  return (
    <GuestOnly>
      <AuthLayout />
    </GuestOnly>
  );
}

import { Navigate } from 'react-router';

/** "/" opens the Portuguese site. nginx answers this with a real redirect; this covers dev. */
export default function HomeRoute() {
  return <Navigate to="/pt" replace />;
}

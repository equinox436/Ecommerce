/**
 * Main layout — wraps page content with the shared Navbar.
 * Currently inlined in App.tsx; extract here when layout variants are needed
 * (e.g., AdminLayout, AuthLayout).
 */
import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';

export default function MainLayout() {
  return (
    <>
      <Navbar />
      <main>
        <Outlet />
      </main>
    </>
  );
}

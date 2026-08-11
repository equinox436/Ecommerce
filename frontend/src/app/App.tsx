/**
 * Application root — wires BrowserRouter, shared layout, and routes.
 */
import { BrowserRouter, useLocation } from 'react-router-dom';
import Header from '../components/Header/Header';
import Footer from '../components/Footer/Footer';
import AppRoutes from '../routes';

const isAdminPath = (pathname: string) => pathname.startsWith('/admin');

function AppShell() {
  const location = useLocation();
  const isAdmin = isAdminPath(location.pathname);

  if (isAdmin) {
    return <AppRoutes />;
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow pt-16 md:pt-20">
        <AppRoutes />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

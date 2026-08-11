import { Link, useLocation } from 'react-router-dom';
import {
  HiHome, HiViewGrid, HiShoppingBag, HiUsers, HiCollection, HiCube, HiChevronLeft, HiChevronRight, HiLogout
} from 'react-icons/hi';
import { useAuthStore } from '../../store/auth.store';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/admin', icon: <HiHome className="w-5 h-5" /> },
  { label: 'Products', path: '/admin/products', icon: <HiCube className="w-5 h-5" /> },
  { label: 'Orders', path: '/admin/orders', icon: <HiShoppingBag className="w-5 h-5" /> },
  { label: 'Categories', path: '/admin/categories', icon: <HiCollection className="w-5 h-5" /> },
  { label: 'Inventory', path: '/admin/inventory', icon: <HiViewGrid className="w-5 h-5" /> },
  { label: 'Users', path: '/admin/users', icon: <HiUsers className="w-5 h-5" /> },
];

interface AdminSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  isMobileOpen: boolean;
  onMobileClose: () => void;
}

export default function AdminSidebar({ collapsed, onToggle, isMobileOpen, onMobileClose }: AdminSidebarProps) {
  const location = useLocation();
  const { logout } = useAuthStore();

  const isActive = (path: string) => {
    if (path === '/admin') return location.pathname === '/admin';
    return location.pathname.startsWith(path);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-gray-900 text-white">
      {/* Logo */}
      <div className="flex items-center justify-between px-4 h-16 border-b border-gray-700">
        <Link to="/admin" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">E</span>
          </div>
          {!collapsed && (
            <span className="font-semibold text-lg">Admin</span>
          )}
        </Link>
        <button
          onClick={onToggle}
          className="p-1.5 rounded-lg hover:bg-gray-700 transition-colors hidden lg:block"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <HiChevronRight className="w-4 h-4" /> : <HiChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            onClick={onMobileClose}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isActive(item.path)
                ? 'bg-indigo-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-800'
            }`}
            title={collapsed ? item.label : undefined}
          >
            {item.icon}
            {!collapsed && <span>{item.label}</span>}
          </Link>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="px-2 py-4 border-t border-gray-700 space-y-1">
        <Link
          to="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          title={collapsed ? 'Back to Store' : undefined}
        >
          <HiHome className="w-5 h-5" />
          {!collapsed && <span>Back to Store</span>}
        </Link>
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:text-red-300 hover:bg-gray-800 transition-colors"
          title={collapsed ? 'Logout' : undefined}
        >
          <HiLogout className="w-5 h-5" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:block fixed top-0 left-0 h-full z-30 transition-all duration-300 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={onMobileClose} />
          <aside className="absolute top-0 left-0 h-full w-64 z-50">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
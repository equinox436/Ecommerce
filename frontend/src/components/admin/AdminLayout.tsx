import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import ToastContainer from '../common/Toast';
import { useToastStore } from '../../store/toast.store';

interface AdminLayoutProps {
  title?: string;
}

export default function AdminLayout({ title = 'Dashboard' }: AdminLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed(!collapsed)}
        isMobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      <div className={`transition-all duration-300 ${collapsed ? 'lg:ml-16' : 'lg:ml-64'}`}>
        <AdminHeader
          title={title}
          onMenuClick={() => setMobileOpen(true)}
        />

        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>

      <ToastContainer toasts={useToastStore((s) => s.toasts)} onDismiss={(id) => useToastStore.getState().dismissToast(id)} />
    </div>
  );
}
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HiCube, HiShoppingBag, HiUsers, HiCurrencyDollar, HiArrowRight } from 'react-icons/hi';
import { DashboardCard } from '../../components/admin/DashboardCard';
import { productService } from '../../services/product.service';

interface RecentOrder {
  _id: string;
  user: { name: string };
  totalAmount: number;
  status: string;
  createdAt: string;
  items: number;
}

const MOCK_STATS = {
  totalProducts: 24,
  totalOrders: 156,
  totalUsers: 892,
  totalRevenue: 2845000,
  lowStockProducts: 2,
};

const MOCK_RECENT_ORDERS: RecentOrder[] = [
  { _id: '1', user: { name: 'Ram Sharma' }, totalAmount: 549990, status: 'pending', createdAt: new Date().toISOString(), items: 3 },
  { _id: '2', user: { name: 'Sita Rai' }, totalAmount: 129900, status: 'confirmed', createdAt: new Date(Date.now() - 3600000).toISOString(), items: 1 },
  { _id: '3', user: { name: 'Hari Tamang' }, totalAmount: 899990, status: 'shipped', createdAt: new Date(Date.now() - 7200000).toISOString(), items: 2 },
  { _id: '4', user: { name: 'Gita Poudel' }, totalAmount: 459990, status: 'delivered', createdAt: new Date(Date.now() - 86400000).toISOString(), items: 4 },
  { _id: '5', user: { name: 'Krishna Thapa' }, totalAmount: 299990, status: 'delivered', createdAt: new Date(Date.now() - 172800000).toISOString(), items: 1 },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(MOCK_STATS);
  const [recentOrders] = useState<RecentOrder[]>(MOCK_RECENT_ORDERS);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const result = await productService.list({ page: 1, limit: 1 });
        setStats((prev) => ({ ...prev, totalProducts: result.pagination.total }));
      } catch {
        // Use mock data fallback
      }
    };
    fetchStats();
  }, []);

  const formatNpr = (amount: number) => {
    return 'NPR ' + amount.toLocaleString('ne-NP');
  };

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      shipped: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard
          title="Total Products"
          value={stats.totalProducts}
          icon={<HiCube className="w-6 h-6" />}
          trend={{ value: '12% this month', positive: true }}
          onClick={() => window.location.href = '/admin/products'}
        />
        <DashboardCard
          title="Total Orders"
          value={stats.totalOrders}
          icon={<HiShoppingBag className="w-6 h-6" />}
          trend={{ value: '8% this month', positive: true }}
          onClick={() => window.location.href = '/admin/orders'}
        />
        <DashboardCard
          title="Total Users"
          value={stats.totalUsers}
          icon={<HiUsers className="w-6 h-6" />}
          trend={{ value: '5% this month', positive: true }}
          onClick={() => window.location.href = '/admin/users'}
        />
        <DashboardCard
          title="Revenue"
          value={formatNpr(stats.totalRevenue)}
          icon={<HiCurrencyDollar className="w-6 h-6" />}
          trend={{ value: '15% this month', positive: true }}
        />
      </div>

      {/* Low Stock Alert */}
      {stats.lowStockProducts > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between">
          <div>
            <p className="font-semibold text-amber-800">
              {stats.lowStockProducts} product{stats.lowStockProducts > 1 ? 's are' : ' is'} running low on stock
            </p>
            <p className="text-sm text-amber-600 mt-0.5">Restock soon to avoid inventory issues</p>
          </div>
          <Link
            to="/admin/inventory"
            className="px-4 py-2 bg-amber-600 text-white rounded-lg text-sm font-medium hover:bg-amber-700"
          >
            View Inventory
          </Link>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-xl border border-gray-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900">Recent Orders</h2>
            <Link to="/admin/orders" className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1">
              View All <HiArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-50">
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Customer</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Amount</th>
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-5 py-3">
                      <p className="font-medium text-gray-900">{order.user.name}</p>
                      <p className="text-xs text-gray-500">{order.items} items</p>
                    </td>
                    <td className="px-5 py-3 text-gray-900 font-medium">
                      {formatNpr(order.totalAmount)}
                    </td>
                    <td className="px-5 py-3">{statusBadge(order.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/admin/products"
              className="p-4 bg-indigo-50 rounded-xl text-center hover:bg-indigo-100 transition-colors"
            >
              <HiCube className="w-6 h-6 mx-auto text-indigo-600 mb-1" />
              <p className="text-sm font-medium text-indigo-700">Manage Products</p>
            </Link>
            <Link
              to="/admin/orders"
              className="p-4 bg-green-50 rounded-xl text-center hover:bg-green-100 transition-colors"
            >
              <HiShoppingBag className="w-6 h-6 mx-auto text-green-600 mb-1" />
              <p className="text-sm font-medium text-green-700">View Orders</p>
            </Link>
            <Link
              to="/admin/categories"
              className="p-4 bg-purple-50 rounded-xl text-center hover:bg-purple-100 transition-colors"
            >
              <HiCube className="w-6 h-6 mx-auto text-purple-600 mb-1" />
              <p className="text-sm font-medium text-purple-700">Categories</p>
            </Link>
            <Link
              to="/admin/inventory"
              className="p-4 bg-amber-50 rounded-xl text-center hover:bg-amber-100 transition-colors"
            >
              <HiCube className="w-6 h-6 mx-auto text-amber-600 mb-1" />
              <p className="text-sm font-medium text-amber-700">Inventory</p>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
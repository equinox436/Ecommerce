
const MOCK_ORDERS = [
  { _id: 'ORD-001', customer: 'Ram Sharma', items: 3, total: 549990, status: 'pending', date: '2026-07-04' },
  { _id: 'ORD-002', customer: 'Sita Rai', items: 1, total: 129900, status: 'confirmed', date: '2026-07-04' },
  { _id: 'ORD-003', customer: 'Hari Tamang', items: 2, total: 899990, status: 'shipped', date: '2026-07-03' },
  { _id: 'ORD-004', customer: 'Gita Poudel', items: 4, total: 459990, status: 'delivered', date: '2026-07-02' },
  { _id: 'ORD-005', customer: 'Krishna Thapa', items: 1, total: 299990, status: 'delivered', date: '2026-07-01' },
];

export default function AdminOrdersPage() {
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
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Orders</h2>
        <p className="text-sm text-gray-500">{MOCK_ORDERS.length} total orders</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 font-medium text-gray-500">Order ID</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Customer</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Items</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Total</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Date</th>
                <th className="text-left px-4 py-3 font-medium text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_ORDERS.map((order) => (
                <tr key={order._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{order._id}</td>
                  <td className="px-4 py-3 text-gray-700">{order.customer}</td>
                  <td className="px-4 py-3 text-gray-700">{order.items}</td>
                  <td className="px-4 py-3 text-gray-900 font-medium">NPR {order.total.toLocaleString()}</td>
                  <td className="px-4 py-3 text-gray-500">{order.date}</td>
                  <td className="px-4 py-3">{statusBadge(order.status)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
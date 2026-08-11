import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { orderService } from '../../orders/services/order.service';
import { useCartStore } from '../../../store/cart.store';
import { formatNpr } from '../../../utils/currency';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, fetchCart } = useCartStore();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    street: '', city: '', state: '', zipCode: '', country: '',
    paymentMethod: 'card',
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await orderService.create({
        shippingAddress: {
          street: form.street, city: form.city, state: form.state,
          zipCode: form.zipCode, country: form.country,
        },
        paymentMethod: form.paymentMethod,
      });
      await fetchCart();
      navigate('/orders');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Checkout</h1>
      <p className="text-gray-600 mb-6">Total: {formatNpr(cart?.totalAmount ?? 0)}</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        {(['street', 'city', 'state', 'zipCode', 'country'] as const).map((field) => (
          <input
            key={field}
            type="text"
            placeholder={field.charAt(0).toUpperCase() + field.slice(1)}
            value={form[field]}
            onChange={(e) => setForm({ ...form, [field]: e.target.value })}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg"
          />
        ))}
        <select
          value={form.paymentMethod}
          onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg"
        >
          <option value="esewa">eSewa</option>
          <option value="khalti">Khalti</option>
          <option value="card">Credit Card</option>
        </select>
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-brand-600 text-white rounded-lg hover:bg-brand-700 disabled:opacity-50"
        >
          {loading ? 'Placing Order...' : 'Place Order'}
        </button>
      </form>
    </div>
  );
}

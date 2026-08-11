import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../../../store/cart.store';
import { formatNpr } from '../../../utils/currency';

export default function CartPage() {
  const { cart, fetchCart, removeItem } = useCartStore();

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  if (!cart) {
    return <div className="text-center py-12 text-gray-500">Loading cart...</div>;
  }

  if (cart.items.length === 0) {
    return (
      <div className="text-center py-16">
        <p className="text-gray-500 mb-4">Your cart is empty</p>
        <Link to="/products" className="text-brand-600 hover:underline">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Shopping Cart</h1>
      <div className="space-y-4">
        {cart.items.map((item) => (
          <div
            key={item.product._id}
            className="flex items-center gap-4 bg-white p-4 rounded-lg border border-gray-100"
          >
            <div className="w-16 h-16 bg-gray-100 rounded flex items-center justify-center">
              {item.product.images[0] ? (
                <img src={item.product.images[0]} alt="" className="w-full h-full object-cover rounded" />
              ) : (
                '📦'
              )}
            </div>
            <div className="flex-1">
              <h3 className="font-medium">{item.product.name}</h3>
              <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
            </div>
            <span className="font-semibold">{formatNpr(item.price * item.quantity)}</span>
            <button
              onClick={() => removeItem(item.product._id)}
              className="text-red-500 hover:text-red-700 text-sm"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
      <div className="mt-8 flex justify-between items-center border-t pt-6">
        <span className="text-xl font-bold">Total: {formatNpr(cart.totalAmount)}</span>
        <Link
          to="/checkout"
          className="px-6 py-3 bg-brand-600 text-white rounded-lg hover:bg-brand-700"
        >
          Checkout
        </Link>
      </div>
    </div>
  );
}

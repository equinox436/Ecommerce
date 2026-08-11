import { Link } from 'react-router-dom';
import { useAuthStore } from '../../store/auth.store';
import { useCartStore } from '../../store/cart.store';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const { cart } = useCartStore();
  const itemCount = cart?.items.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="text-xl font-bold text-brand-700">
            AI Shop
          </Link>
          <div className="flex items-center gap-6">
            <Link to="/products" className="text-gray-600 hover:text-brand-600">
              Products
            </Link>
            {user && (
              <>
                <Link to="/orders" className="text-gray-600 hover:text-brand-600">
                  Orders
                </Link>
                <Link to="/chat" className="text-gray-600 hover:text-brand-600">
                  AI Chat
                </Link>
                <Link to="/cart" className="relative text-gray-600 hover:text-brand-600">
                  Cart
                  {itemCount > 0 && (
                    <span className="absolute -top-2 -right-4 bg-brand-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                      {itemCount}
                    </span>
                  )}
                </Link>
              </>
            )}
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-600">{user.name}</span>
                <button
                  onClick={logout}
                  className="text-sm text-red-600 hover:text-red-700"
                >
                  Logout
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-brand-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-brand-700"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

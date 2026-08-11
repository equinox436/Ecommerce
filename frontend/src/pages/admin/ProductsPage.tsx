import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HiPlus, HiPencil, HiTrash, HiSearch, HiFilter, HiX, HiDownload, HiCheck, HiChevronLeft, HiChevronRight } from 'react-icons/hi';
import { getPrimaryImageUrl } from '../../utils/image';
import { useProducts, useDeleteProduct } from '../../hooks/products';

const PAGE_SIZES = [10, 20, 50, 100];

export default function AdminProductsPage() {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [pageSize, setPageSize] = useState(20);

  const navigate = useNavigate();

  const handleEdit = useCallback((id: string) => {
    navigate(`/admin/products/${id}/edit`);
  }, [navigate]);

  const [filters, setFilters] = useState({
    search: '',
    category: '',
    brand: '',
    isPublished: '',
    isFeatured: '',
    isTrending: '',
    inStock: '',
    sortBy: 'newest' as const,
  });

  const { products, loading, error, page, totalPages, totalRecords, setPage, refresh } = useProducts({
    limit: 20,
    search: filters.search || undefined,
    category: filters.category || undefined,
    brand: filters.brand || undefined,
    isPublished: filters.isPublished || undefined,
    isFeatured: filters.isFeatured || undefined,
    isTrending: filters.isTrending || undefined,
    inStock: filters.inStock || undefined,
    sortBy: filters.sortBy,
  });

  const { delete: deleteProduct, loading: deleteLoading } = useDeleteProduct();

  const handleSearch = useCallback(() => {
    setPage(1);
  }, [setPage]);

  const handleResetFilters = useCallback(() => {
    setFilters({
      search: '',
      category: '',
      brand: '',
      isPublished: '',
      isFeatured: '',
      isTrending: '',
      inStock: '',
      sortBy: 'newest',
    });
    setPage(1);
  }, [setPage]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback(() => {
    setSelectedIds((prev) => {
      if (prev.size === products.length) return new Set();
      return new Set(products.map((p) => p._id));
    });
  }, [products]);

  const confirmDelete = useCallback((id?: string) => {
    setDeleteTarget(id || null);
    setShowDeleteModal(true);
  }, []);

  const handleDelete = useCallback(async () => {
    const idsToDelete = deleteTarget ? [deleteTarget] : Array.from(selectedIds);
    try {
      await Promise.all(idsToDelete.map((id) => deleteProduct(id)));
      setSelectedIds(new Set());
      refresh();
    } catch {
      // Error handled by hook
    } finally {
      setShowDeleteModal(false);
      setDeleteTarget(null);
    }
  }, [deleteTarget, selectedIds, deleteProduct, refresh]);

  const hasActiveFilters = filters.search || filters.category || filters.brand || filters.isPublished || filters.isFeatured || filters.isTrending || filters.inStock;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Products</h2>
          <p className="text-sm text-gray-500">
            {totalRecords} total product{totalRecords !== 1 ? 's' : ''}
            {selectedIds.size > 0 && ` · ${selectedIds.size} selected`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">
            <HiDownload className="w-4 h-4" />
            Export
          </button>
          <Link
            to="/admin/products/new"
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
          >
            <HiPlus className="w-4 h-4" />
            Add Product
          </Link>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search */}
          <div className="flex-1 flex gap-2">
            <div className="relative flex-1">
              <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search products, brands, SKU..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={handleSearch}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
            >
              Search
            </button>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm font-medium ${
                showFilters || hasActiveFilters ? 'border-indigo-300 bg-indigo-50 text-indigo-700' : 'border-gray-300 hover:bg-gray-50'
              }`}
            >
              <HiFilter className="w-4 h-4" />
              Filters
              {hasActiveFilters && <span className="w-2 h-2 bg-indigo-600 rounded-full" />}
            </button>
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50"
              >
                <HiX className="w-4 h-4" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Category</label>
              <input
                type="text"
                value={filters.category}
                onChange={(e) => setFilters({ ...filters, category: e.target.value })}
                placeholder="Category name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Brand</label>
              <input
                type="text"
                value={filters.brand}
                onChange={(e) => setFilters({ ...filters, brand: e.target.value })}
                placeholder="Brand name"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Status</label>
              <select
                value={filters.isPublished}
                onChange={(e) => setFilters({ ...filters, isPublished: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="">All</option>
                <option value="true">Published</option>
                <option value="false">Draft</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Stock</label>
              <select
                value={filters.inStock}
                onChange={(e) => setFilters({ ...filters, inStock: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="">All</option>
                <option value="true">In Stock</option>
                <option value="false">Out of Stock</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Featured</label>
              <select
                value={filters.isFeatured}
                onChange={(e) => setFilters({ ...filters, isFeatured: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="">All</option>
                <option value="true">Featured</option>
                <option value="false">Not Featured</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Trending</label>
              <select
                value={filters.isTrending}
                onChange={(e) => setFilters({ ...filters, isTrending: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="">All</option>
                <option value="true">Trending</option>
                <option value="false">Not Trending</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Sort By</label>
              <select
                value={filters.sortBy}
                onChange={(e) => setFilters({ ...filters, sortBy: e.target.value as any })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
              >
                <option value="newest">Newest</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between">
          <p className="text-red-600">{error}</p>
          <button onClick={refresh} className="text-sm text-red-700 underline">Retry</button>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="w-10 px-4 py-3" />
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Product</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Category</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Brand</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-500">Price</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-500">Stock</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-500">Featured</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-500">Trending</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-500">Published</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Created</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {[...Array(8)].map((_, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    <td className="px-4 py-3"><div className="w-5 h-5 bg-gray-200 rounded animate-pulse" /></td>
                    <td className="px-4 py-3"><div className="w-48 h-4 bg-gray-200 rounded animate-pulse" /></td>
                    <td className="px-4 py-3"><div className="w-24 h-4 bg-gray-200 rounded animate-pulse" /></td>
                    <td className="px-4 py-3"><div className="w-24 h-4 bg-gray-200 rounded animate-pulse" /></td>
                    <td className="px-4 py-3"><div className="w-20 h-4 bg-gray-200 rounded animate-pulse" /></td>
                    <td className="px-4 py-3"><div className="w-12 h-4 bg-gray-200 rounded animate-pulse" /></td>
                    <td className="px-4 py-3 text-center"><div className="w-8 h-4 bg-gray-200 rounded animate-pulse mx-auto" /></td>
                    <td className="px-4 py-3 text-center"><div className="w-8 h-4 bg-gray-200 rounded animate-pulse mx-auto" /></td>
                    <td className="px-4 py-3 text-center"><div className="w-8 h-4 bg-gray-200 rounded animate-pulse mx-auto" /></td>
                    <td className="px-4 py-3"><div className="w-24 h-4 bg-gray-200 rounded animate-pulse" /></td>
                    <td className="px-4 py-3"><div className="w-20 h-4 bg-gray-200 rounded animate-pulse ml-auto" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : products.length === 0 ? (
        /* Empty State */
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <HiSearch className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-1">No products found</h3>
          <p className="text-sm text-gray-500 mb-4">
            {hasActiveFilters ? 'Try adjusting your filters' : 'Get started by adding your first product'}
          </p>
          {hasActiveFilters ? (
            <button onClick={handleResetFilters} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium">
              Clear Filters
            </button>
          ) : (
            <Link to="/admin/products/new" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium">
              Add Product
            </Link>
          )}
        </div>
      ) : (
        /* Products Table */
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          {/* Bulk Actions */}
          {selectedIds.size > 0 && (
            <div className="px-4 py-3 bg-indigo-50 border-b border-indigo-100 flex items-center justify-between">
              <span className="text-sm text-indigo-700 font-medium">{selectedIds.size} product{selectedIds.size > 1 ? 's' : ''} selected</span>
              <button
                onClick={() => confirmDelete()}
                className="flex items-center gap-2 px-3 py-1.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700"
              >
                <HiTrash className="w-4 h-4" />
                Delete Selected
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="w-10 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.size === products.length && products.length > 0}
                      onChange={toggleSelectAll}
                      className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Product</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Category</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Brand</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-500">Price</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-500">Stock</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-500">Featured</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-500">Trending</th>
                  <th className="text-center px-4 py-3 font-medium text-gray-500">Published</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-500">Created</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-500">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(product._id)}
                        onChange={() => toggleSelect(product._id)}
                        className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={getPrimaryImageUrl(product.images)}
                          alt={product.name}
                          className="w-10 h-10 rounded-lg object-cover bg-gray-100"
                        />
                        <div>
                          <p className="font-medium text-gray-900">{product.name}</p>
                          <p className="text-xs text-gray-500">SKU: {product.sku}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-700">{product.category}</td>
                    <td className="px-4 py-3 text-gray-700">{product.brand || '—'}</td>
                    <td className="px-4 py-3 text-right text-gray-900 font-medium">
                      NPR {product.price.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-sm font-medium ${(product.stock ?? 0) > 5 ? 'text-green-600' : 'text-red-600'}`}>
                        {product.stock ?? 0}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {product.isFeatured ? (
                        <HiCheck className="w-4 h-4 text-green-600 mx-auto" />
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {product.isTrending ? (
                        <HiCheck className="w-4 h-4 text-green-600 mx-auto" />
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {product.isPublished ? (
                        <HiCheck className="w-4 h-4 text-green-600 mx-auto" />
                      ) : (
                        <span className="text-gray-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-gray-500 text-xs">
                      {new Date(product.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleEdit(product._id)}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50"
                          title="Edit"
                        >
                          <HiPencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => confirmDelete(product._id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                          title="Delete"
                        >
                          <HiTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Rows per page:</span>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                className="border border-gray-300 rounded-lg text-sm px-2 py-1"
              >
                {PAGE_SIZES.map((size) => (
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">
                Page {page} of {totalPages} · {totalRecords} records
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="p-1.5 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50"
                >
                  <HiChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="p-1.5 border border-gray-300 rounded-lg disabled:opacity-50 hover:bg-gray-50"
                >
                  <HiChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Product{deleteTarget ? '' : 's'}</h3>
            <p className="text-sm text-gray-600 mb-6">
              {deleteTarget
                ? 'Are you sure you want to delete this product? This action cannot be undone.'
                : `Are you sure you want to delete ${selectedIds.size} selected products? This action cannot be undone.`}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => { setShowDeleteModal(false); setDeleteTarget(null); }}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleteLoading}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50"
              >
                {deleteLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
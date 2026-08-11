import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import ProductForm from '../../components/ProductForm/ProductForm';
import { useProduct, useUpdateProduct, useDeleteProduct } from '../../hooks/products';

export default function EditProduct() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const { product, loading, error, refetch } = useProduct({ id, enabled: !!id });
  const { update, loading: updateLoading } = useUpdateProduct({ id: id! });
  const { delete: deleteProduct, loading: deleteLoading } = useDeleteProduct();

  const handleSubmit = async (formData: FormData) => {
    await update(formData);
    navigate('/admin/products');
  };

  const handleDelete = async () => {
    await deleteProduct(id!);
    navigate('/admin/products');
  };

  if (error) {
    return (
      <div className="text-center py-12 space-y-4">
        <p className="text-red-600">{error}</p>
        <button onClick={refetch} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium">
          Retry
        </button>
      </div>
    );
  }

  if (loading || !product) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="bg-gray-200 rounded-lg h-16 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Edit Product</h2>
          <p className="text-sm text-gray-500">Update product details and images</p>
        </div>
        <button
          onClick={() => setShowDeleteModal(true)}
          className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700"
        >
          Delete Product
        </button>
      </div>

      <ProductForm
        initialData={{
          ...product,
          tags: product.tags || [],
        }}
        onSubmit={handleSubmit}
        submitLabel="Update Product"
        isLoading={updateLoading}
      />

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-white rounded-xl shadow-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Product</h3>
            <p className="text-sm text-gray-600 mb-6">
              Are you sure you want to delete "{product.name}"? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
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
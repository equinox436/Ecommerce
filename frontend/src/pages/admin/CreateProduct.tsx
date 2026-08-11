import { useNavigate } from 'react-router-dom';
import ProductForm from '../../components/ProductForm/ProductForm';
import { useCreateProduct } from '../../hooks/products';

export default function CreateProduct() {
  const navigate = useNavigate();
  const { create, loading } = useCreateProduct();

  const handleSubmit = async (formData: FormData) => {
    await create(formData);
    navigate('/admin/products');
  };

  return <ProductForm onSubmit={handleSubmit} submitLabel="Create Product" isLoading={loading} />;
}
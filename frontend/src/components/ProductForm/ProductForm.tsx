import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import ImageUploader from './ImageUploader';
import ImagePreview from './ImagePreview';
import ImageGallery from './ImageGallery';
import type { ProductImage } from '../../types/product';

const productSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  description: z.string().min(1, 'Description is required'),
  price: z.number().positive('Price must be positive'),
  originalPrice: z.number().positive().optional().nullable(),
  category: z.string().min(1, 'Category is required'),
  brand: z.string().max(100).optional().nullable(),
  sku: z.string().min(1, 'SKU is required').max(50),
  tags: z.array(z.string()),
  isFeatured: z.boolean(),
  isTrending: z.boolean(),
  isPublished: z.boolean(),
});

type ProductFormData = z.infer<typeof productSchema>;

interface ProductFormProps {
  initialData?: Partial<ProductFormData> & { images?: ProductImage[] };
  onSubmit: (formData: FormData) => Promise<void>;
  submitLabel?: string;
  isLoading?: boolean;
}

export default function ProductForm({
  initialData,
  onSubmit,
  submitLabel = 'Save Product',
  isLoading = false,
}: ProductFormProps) {
  const [newImages, setNewImages] = useState<File[]>([]);
  const [removedImageIds, setRemovedImageIds] = useState<string[]>([]);
  const [imageOrder, setImageOrder] = useState<string[]>([]);
  const [primaryImageId, setPrimaryImageId] = useState<string | null>(null);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isDirty },
    reset,
  } = useForm({
    resolver: zodResolver(productSchema) as any,
    defaultValues: initialData || {
      name: '',
      description: '',
      price: 0,
      originalPrice: null,
      category: '',
      brand: '',
      sku: '',
      tags: [],
      isFeatured: false,
      isTrending: false,
      isPublished: false,
    },
  });

  useEffect(() => {
    if (initialData) {
      reset(initialData);
      if (initialData.images) {
        const sorted = [...initialData.images].sort((a, b) => {
          if (a.isPrimary && !b.isPrimary) return -1;
          if (!a.isPrimary && b.isPrimary) return 1;
          return (a.order ?? 0) - (b.order ?? 0);
        });
        setImageOrder(sorted.map((img) => img.publicId));
        const primary = sorted.find((img) => img.isPrimary);
        if (primary) setPrimaryImageId(primary.publicId);
      }
    }
  }, [initialData, reset]);

  const handleFormSubmit = async (data: ProductFormData) => {
    setServerError('');
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== null && value !== undefined) {
          if (key === 'tags') {
            formData.append(key, JSON.stringify(value));
          } else if (typeof value === 'boolean') {
            formData.append(key, value ? 'true' : 'false');
          } else {
            formData.append(key, String(value));
          }
        }
      });

      newImages.forEach((file) => formData.append('images', file));
      removedImageIds.forEach((id) => formData.append('removeImages', id));
      imageOrder.forEach((publicId) => formData.append('imageOrder', publicId));
      if (primaryImageId) formData.append('primaryImage', primaryImageId);

      await onSubmit(formData);
    } catch (error) {
      setServerError('Failed to save product. Please try again.');
    }
  };

  const handleRemoveNewImage = (index: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleRemoveExisting = (publicId: string) => {
    setRemovedImageIds((prev) => [...prev, publicId]);
    setImageOrder((prev) => prev.filter((id) => id !== publicId));
    if (primaryImageId === publicId) setPrimaryImageId(null);
  };

  const handleSetPrimary = (publicId: string) => {
    setPrimaryImageId(publicId);
  };

  const handleReorder = (fromIndex: number, toIndex: number) => {
    setImageOrder((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit as any)} className="space-y-6">
      {serverError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <p className="text-sm text-red-600">{serverError}</p>
        </div>
      )}

      {/* Basic Information */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
            <input
              {...register('name')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter product name"
            />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
            <textarea
              {...register('description')}
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter product description"
            />
            {errors.description && <p className="text-xs text-red-600 mt-1">{errors.description.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">SKU *</label>
            <input
              {...register('sku')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="SKU-001"
            />
            {errors.sku && <p className="text-xs text-red-600 mt-1">{errors.sku.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Brand</label>
            <input
              {...register('brand')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="Brand name"
            />
          </div>
        </div>
      </div>

      {/* Pricing */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Pricing</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price (NPR) *</label>
            <Controller
              name="price"
              control={control}
              render={({ field }) => (
                <input
                  type="number"
                  {...field}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="0"
                />
              )}
            />
            {errors.price && <p className="text-xs text-red-600 mt-1">{errors.price.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Original Price (NPR)</label>
            <Controller
              name="originalPrice"
              control={control}
              render={({ field }) => (
                <input
                  type="number"
                  {...field}
                  value={field.value || ''}
                  onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="0"
                />
              )}
            />
          </div>
        </div>
      </div>

      {/* Category & Tags */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Organization</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
            <input
              {...register('category')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g., electronics, clothing"
            />
            {errors.category && <p className="text-xs text-red-600 mt-1">{errors.category.message}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
            <Controller
              name="tags"
              control={control}
              render={({ field }) => (
                <input
                  value={field.value?.join(', ') || ''}
                  onChange={(e) => field.onChange(e.target.value.split(',').map((t) => t.trim()).filter(Boolean))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500"
                  placeholder="tag1, tag2, tag3"
                />
              )}
            />
          </div>
        </div>
      </div>

      {/* Images */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Images</h3>

        {/* New image uploader */}
        <ImageUploader
          onFilesSelected={setNewImages}
          maxFiles={5}
          disabled={isLoading}
        />

        {/* New image previews */}
        {newImages.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {newImages.map((file, idx) => (
              <ImagePreview key={`${file.name}-${idx}`} file={file} onRemove={() => handleRemoveNewImage(idx)} />
            ))}
          </div>
        )}

        {/* Existing Cloudinary images */}
        {initialData?.images && initialData.images.length > 0 && (
          <ImageGallery
            images={initialData.images.filter((img) => !removedImageIds.includes(img.publicId))}
            onRemove={handleRemoveExisting}
            onSetPrimary={handleSetPrimary}
            onReorder={handleReorder}
          />
        )}
      </div>

      {/* Flags */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Status</h3>
        <div className="flex flex-wrap gap-6">
          {['isFeatured', 'isTrending', 'isPublished'].map((field) => (
            <label key={field} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                {...register(field as any)}
                className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="text-sm text-gray-700 capitalize">{field.replace('is', '')}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Submit */}
      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => reset()}
          disabled={!isDirty || isLoading}
          className="px-6 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
        >
          Reset
        </button>
        <button
          type="submit"
          disabled={isLoading || !isDirty}
          className="px-6 py-2.5 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
        >
          {isLoading && <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />}
          {submitLabel}
        </button>
      </div>
    </form>
  );
}
import { HiStar, HiTrash, HiArrowUp, HiArrowDown } from 'react-icons/hi';
import type { ProductImage } from '../../types/product';

interface ImageGalleryProps {
  images: ProductImage[];
  onRemove: (publicId: string) => void;
  onSetPrimary: (publicId: string) => void;
  onReorder: (fromIndex: number, toIndex: number) => void;
}

export default function ImageGallery({ images, onRemove, onSetPrimary, onReorder }: ImageGalleryProps) {
  const sorted = [...images].sort((a, b) => {
    if (a.isPrimary && !b.isPrimary) return -1;
    if (!a.isPrimary && b.isPrimary) return 1;
    return (a.order ?? 0) - (b.order ?? 0);
  });

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">Existing Images</label>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {sorted.map((img, idx) => (
          <div
            key={img.publicId}
            className={`relative group rounded-lg overflow-hidden border-2 ${
              img.isPrimary ? 'border-indigo-500 ring-2 ring-indigo-200' : 'border-gray-200'
            }`}
          >
            <img
              src={img.url}
              alt={img.alt || ''}
              className="w-full h-24 object-cover"
            />

            {/* Primary badge */}
            {img.isPrimary && (
              <div className="absolute top-1 left-1 bg-indigo-600 text-white text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1">
                <HiStar className="w-3 h-3" />
                Primary
              </div>
            )}

            {/* Order badge */}
            <div className="absolute top-1 right-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded">
              #{idx + 1}
            </div>

            {/* Hover actions */}
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
              {!img.isPrimary && (
                <button
                  onClick={() => onSetPrimary(img.publicId)}
                  className="p-1 bg-white rounded hover:bg-indigo-50"
                  title="Set as primary"
                >
                  <HiStar className="w-4 h-4 text-indigo-600" />
                </button>
              )}
              <div className="flex gap-1">
                <button
                  onClick={() => idx > 0 && onReorder(idx, idx - 1)}
                  disabled={idx === 0}
                  className="p-1 bg-white rounded hover:bg-gray-100 disabled:opacity-50"
                  title="Move up"
                >
                  <HiArrowUp className="w-4 h-4 text-gray-700" />
                </button>
                <button
                  onClick={() => idx < sorted.length - 1 && onReorder(idx, idx + 1)}
                  disabled={idx === sorted.length - 1}
                  className="p-1 bg-white rounded hover:bg-gray-100 disabled:opacity-50"
                  title="Move down"
                >
                  <HiArrowDown className="w-4 h-4 text-gray-700" />
                </button>
              </div>
              <button
                onClick={() => onRemove(img.publicId)}
                className="p-1 bg-red-600 text-white rounded hover:bg-red-700"
                title="Remove"
              >
                <HiTrash className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
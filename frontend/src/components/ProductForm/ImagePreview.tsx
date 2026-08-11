import { useMemo } from 'react';
import { HiTrash } from 'react-icons/hi';
import { formatFileSize } from '../../utils/image';

interface ImagePreviewProps {
  file: File;
  onRemove: () => void;
}

export default function ImagePreview({ file, onRemove }: ImagePreviewProps) {
  const previewUrl = useMemo(() => URL.createObjectURL(file), [file]);

  return (
    <div className="relative group rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
      <img
        src={previewUrl}
        alt={file.name}
        className="w-full h-24 object-cover"
      />
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
        <button
          onClick={onRemove}
          className="p-1.5 bg-red-600 text-white rounded-lg hover:bg-red-700"
          title="Remove"
        >
          <HiTrash className="w-4 h-4" />
        </button>
      </div>
      <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[10px] px-2 py-1 truncate">
        {file.name}
      </div>
      <div className="absolute top-1 right-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded">
        {formatFileSize(file.size)}
      </div>
    </div>
  );
}
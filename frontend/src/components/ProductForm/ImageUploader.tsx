import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { HiCloudUpload, HiX } from 'react-icons/hi';

interface ImageUploaderProps {
  onFilesSelected: (files: File[]) => void;
  maxFiles?: number;
  disabled?: boolean;
}

export default function ImageUploader({ onFilesSelected, maxFiles = 5, disabled }: ImageUploaderProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    onFilesSelected(acceptedFiles);
  }, [onFilesSelected]);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: { 'image/jpeg': [], 'image/png': [], 'image/webp': [] },
    maxFiles,
    disabled,
  });

  return (
    <div>
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
          isDragActive ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300 hover:border-indigo-400'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input {...getInputProps()} />
        <HiCloudUpload className="w-12 h-12 mx-auto text-gray-400 mb-3" />
        <p className="text-sm font-medium text-gray-700">
          {isDragActive ? 'Drop images here' : 'Drag & drop images here, or click to browse'}
        </p>
        <p className="text-xs text-gray-500 mt-1">
          JPG, PNG, WebP up to 5MB · Max {maxFiles} images
        </p>
      </div>

      {/* Validation Errors */}
      {fileRejections.length > 0 && (
        <div className="mt-3 space-y-2">
          {fileRejections.map(({ file, errors }) => (
            <div key={file.name} className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <HiX className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-red-700">
                <p className="font-medium">{file.name}</p>
                {errors.map((e) => (
                  <p key={e.code}>{e.message}</p>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
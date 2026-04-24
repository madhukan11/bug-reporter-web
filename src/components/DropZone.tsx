'use client';

import { useCallback, useRef, useState } from 'react';
import { Upload, X, Camera } from 'lucide-react';

interface DropZoneProps {
  onFileSelect: (files: File[]) => void;
  selectedFiles: File[];
}

export default function DropZone({ onFileSelect, selectedFiles }: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const files = Array.from(e.dataTransfer.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));

    if (imageFiles.length > 0) {
      onFileSelect(imageFiles);
    }
  }, [onFileSelect]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));

    if (imageFiles.length > 0) {
      onFileSelect(imageFiles);
    }
  }, [onFileSelect]);

  const handleChangeImage = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleDeleteImage = useCallback((indexToDelete: number) => {
    const newFiles = selectedFiles.filter((_, index) => index !== indexToDelete);
    onFileSelect(newFiles);
  }, [selectedFiles, onFileSelect]);

  return (
    <div className="w-full">
      <div
        className={`border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200 ${
          isDragOver
            ? 'border-indigo-400 bg-indigo-50'
            : 'border-slate-300 hover:border-indigo-400'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {selectedFiles.length > 0 ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {selectedFiles.map((file, index) => (
                <div key={index} className="relative group">
                  <img
                    src={URL.createObjectURL(file)}
                    alt={`Selected screenshot ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg shadow-md"
                  />
                  <button
                    onClick={() => handleDeleteImage(index)}
                    className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-md"
                    title="Remove image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                  <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 rounded-b-lg">
                    {file.name}
                  </div>
                </div>
              ))}
            </div>
            <p className="text-sm text-slate-600 font-medium">
              {selectedFiles.length} image{selectedFiles.length > 1 ? 's' : ''} selected
            </p>
            <button
              type="button"
              onClick={handleChangeImage}
              className="text-indigo-600 hover:text-indigo-700 text-sm font-semibold underline"
            >
              Change images
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileInput}
              className="hidden"
              id="file-input"
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-center space-x-4">
              <Upload className="h-12 w-12 text-indigo-500" />
              <Camera className="h-10 w-10 text-indigo-500" />
            </div>
            <div>
              <p className="text-lg font-semibold text-slate-900">
                Drop your screenshots here
              </p>
              <p className="text-sm text-slate-600 mt-1">or click to browse</p>
            </div>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileInput}
              className="hidden"
              id="file-input"
            />
            <label
              htmlFor="file-input"
              className="inline-flex items-center px-6 py-2.5 border border-slate-300 rounded-lg shadow-sm text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 cursor-pointer transition-all duration-200 hover:shadow-md"
            >
              Choose Files
            </label>
          </div>
        )}
      </div>
    </div>
  );
}
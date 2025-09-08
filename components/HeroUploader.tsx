import React, { useState, useCallback, useEffect } from 'react';
import type { HeroImage } from '../types';
import { UploadCloud, XCircle, Users } from 'lucide-react';

interface HeroUploaderProps {
  onImageUpload: (images: HeroImage[]) => void;
}

const fileToBase64 = (file: File): Promise<{ base64: string; mimeType: string }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      const mimeType = result.split(':')[1].split(';')[0];
      resolve({ base64, mimeType });
    };
    reader.onerror = (error) => reject(error);
  });
};

export const HeroUploader: React.FC<HeroUploaderProps> = ({ onImageUpload }) => {
  const [selectedImages, setSelectedImages] = useState<HeroImage[]>([]);

  useEffect(() => {
    onImageUpload(selectedImages);
  }, [selectedImages, onImageUpload]);

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newImages: HeroImage[] = [];
      for (const file of Array.from(files)) {
        if (file.size > 4 * 1024 * 1024) { // 4MB limit
          alert(`File "${file.name}" is too large. Please select an image smaller than 4MB.`);
          continue;
        }
        const previewUrl = URL.createObjectURL(file);
        const { base64, mimeType } = await fileToBase64(file);
        newImages.push({ base64, mimeType, previewUrl });
      }
      setSelectedImages(prev => [...prev, ...newImages]);
      event.target.value = ''; // Reset file input
    }
  }, []);
  
  const handleRemoveImage = (previewUrlToRemove: string) => {
    setSelectedImages(prev => prev.filter(img => img.previewUrl !== previewUrlToRemove));
  };

  return (
    <div className="w-full space-y-6">
      {selectedImages.length > 0 && (
        <div className="animate-fade-in">
          <h4 className="text-md font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <Users size={20} className="text-indigo-500" />
            Your Hero Team ({selectedImages.length})
          </h4>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
            {selectedImages.map((image) => (
              <div key={image.previewUrl} className="relative group">
                <img src={image.previewUrl} alt="Selected hero" className="w-full h-24 object-cover rounded-lg shadow-sm" />
                <button
                  onClick={() => handleRemoveImage(image.previewUrl)}
                  className="absolute -top-2 -right-2 p-0.5 bg-red-500 text-white rounded-full transition-transform transform opacity-0 group-hover:opacity-100 hover:scale-110"
                  aria-label="Remove image"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <label
            htmlFor="hero-upload"
            className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
        >
            <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <UploadCloud className="w-10 h-10 mb-3 text-gray-400" />
                <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Upload your hero(es)</span></p>
                <p className="text-xs text-gray-500">PNG, JPG, GIF (MAX. 4MB per file)</p>
            </div>
            <input id="hero-upload" type="file" className="hidden" accept="image/*" onChange={handleFileChange} multiple />
        </label>
      </div>
    </div>
  );
};
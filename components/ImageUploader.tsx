
import React, { useRef, useCallback } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { UploadIcon } from './Icons';

interface ImageUploaderProps {
  onImageSelect: (file: File, preview: string) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelect }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelect(file, reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onAreaClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div
      onClick={onAreaClick}
      className="w-full flex flex-col items-center justify-center p-8 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-brand-blue hover:bg-gray-50 transition-all duration-300"
      role="button"
      aria-label="Upload coin image"
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/jpeg,image/png,image/webp"
      />
      <UploadIcon className="w-12 h-12 text-gray-400 mb-4" />
      <h2 className="text-lg font-semibold text-gray-700 mb-1 text-center">{t('uploaderTitle')}</h2>
      <p className="text-gray-500">{t('uploaderSubtitle')}</p>
      <p className="text-gray-500 text-sm mt-2">{t('uploaderFormats')}</p>
    </div>
  );
};

export default ImageUploader;

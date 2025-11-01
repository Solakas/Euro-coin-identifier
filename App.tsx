
import React, { useState, useCallback, useEffect } from 'react';
import { CoinInfo } from './types';
import { identifyCoin, NetworkError, GeminiApiError, InvalidResponseError } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import CoinInfoCard from './components/CoinInfoCard';
import Loader from './components/Loader';
import { CameraIcon, EuroIcon, MessageIcon } from './components/Icons';
import { useLanguage } from './contexts/LanguageContext';
import LanguageSelector from './components/LanguageSelector';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [coinInfo, setCoinInfo] = useState<CoinInfo | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const { language, t } = useLanguage();

  useEffect(() => {
    document.title = t('appTitle');
  }, [t]);

  const handleImageSelect = (file: File, preview: string) => {
    setImageFile(file);
    setImagePreview(preview);
    setCoinInfo(null);
    setError(null);
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        resolve(result.split(',')[1]);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleIdentifyClick = useCallback(async () => {
    if (!imageFile) {
      setError(t('errorSelectImage'));
      return;
    }

    setIsLoading(true);
    setCoinInfo(null);
    setError(null);

    try {
      const base64Image = await fileToBase64(imageFile);
      const result = await identifyCoin(base64Image, imageFile.type, language === 'el' ? 'Greek' : 'English');
      setCoinInfo(result);
    } catch (err) {
      console.error(err);
      if (err instanceof NetworkError) {
        setError(t('errorNetwork'));
      } else if (err instanceof GeminiApiError) {
        setError(t('errorApi'));
      } else if (err instanceof InvalidResponseError) {
        setError(t('errorInvalidResponse'));
      } else {
        setError(t('errorIdentify'));
      }
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, language, t]);
  
  const handleReset = () => {
    setImageFile(null);
    setImagePreview(null);
    setCoinInfo(null);
    setError(null);
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen font-sans">
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-lg sticky top-0 z-10">
        <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <EuroIcon className="w-8 h-8 text-[#003399]" />
            <span className="text-xl font-bold text-gray-800">{t('headerTitle')}</span>
          </div>
          <div className="flex items-center gap-4">
            <LanguageSelector />
          </div>
        </nav>
      </header>

      <main className="container mx-auto px-6 py-12 md:py-20">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-10">
          {/* Left Column */}
          <div className="w-full lg:w-1/2 lg:max-w-xl">
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight mb-4">
              {t('mainTitle')}
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              {t('mainSubtitle')}
            </p>
            
            <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200">
              { !imagePreview ? (
                <ImageUploader onImageSelect={handleImageSelect} />
              ) : (
                <div className="flex flex-col items-center w-full">
                  <div className="w-48 h-48 sm:w-56 sm:h-56 mb-6 rounded-full overflow-hidden border-4 border-brand-gold shadow-lg flex items-center justify-center bg-gray-100">
                    <img src={imagePreview} alt="Coin preview" className="w-full h-full object-cover" />
                  </div>
                  
                  {isLoading && <Loader />}
                  
                  {error && (
                    <div className="w-full bg-red-100 text-red-800 p-4 rounded-lg text-center mb-4 flex flex-col items-center gap-3">
                      <p className="font-semibold">{error}</p>
                      <button
                        onClick={handleIdentifyClick}
                        className="bg-brand-gold hover:bg-yellow-400 text-gray-900 font-bold py-2 px-5 rounded-lg shadow-md transition-colors duration-300"
                        aria-label="Retry identification"
                      >
                        {t('retryButton')}
                      </button>
                    </div>
                  )}

                  {coinInfo && !error && <CoinInfoCard coinInfo={coinInfo} />}

                  {!isLoading && !error && (
                     <div className="flex items-center gap-4 mt-4">
                        <button
                            onClick={handleIdentifyClick}
                            disabled={!!coinInfo}
                            className="flex items-center justify-center gap-2 bg-brand-blue hover:bg-blue-800 disabled:bg-gray-400 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-all duration-300 disabled:cursor-not-allowed transform hover:scale-105"
                        >
                            <CameraIcon className="w-6 h-6"/>
                            <span>{t('identifyButton')}</span>
                        </button>
                        <button
                            onClick={handleReset}
                            className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-colors duration-300"
                        >
                            {t('resetButton')}
                        </button>
                     </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:w-1/2 flex flex-col items-center lg:items-end">
            <img
              src="https://raw.githubusercontent.com/Solakas/Image-uploader/main/book-a-cover.jpg"
              alt={t('bookCoverAlt')}
              className="w-[280px] lg:w-[340px] h-auto drop-shadow-xl -rotate-3 rounded-xl"
            />
            <a
              href="https://www.facebook.com/solakas"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 bg-brand-blue hover:bg-blue-800 text-white font-bold py-3 px-6 rounded-lg shadow-md transition-all duration-300 transform hover:scale-105 flex items-center gap-3"
            >
              <MessageIcon className="w-6 h-6" />
              <span>{t('contactMeButton')}</span>
            </a>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;

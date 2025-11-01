import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { UKFlagIcon, GreeceFlagIcon } from './Icons';

const LanguageSelector: React.FC = () => {
  const { language, setLanguage } = useLanguage();

  const handleLanguageToggle = () => {
    const nextLanguage = language === 'en' ? 'el' : 'en';
    setLanguage(nextLanguage);
  };

  const FlagToShow = language === 'en' ? UKFlagIcon : GreeceFlagIcon;
  const ariaLabel = language === 'en' ? 'Switch to Greek' : 'Switch to English';

  return (
    <button
      onClick={handleLanguageToggle}
      className="w-10 h-10 rounded-full bg-white border border-gray-300 flex items-center justify-center shadow-sm hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-blue transition-all duration-200"
      aria-label={ariaLabel}
    >
      <FlagToShow className="w-6 h-auto" />
    </button>
  );
};

export default LanguageSelector;

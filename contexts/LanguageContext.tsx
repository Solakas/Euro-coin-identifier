
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';

// Manually define the type from the JSON structure
type TranslationKeys = {
  appTitle: string;
  appSubtitle: string;
  identifyButton: string;
  resetButton: string;
  retryButton: string;
  footerText: string;
  uploaderTitle: string;
  uploaderSubtitle: string;
  loaderText: string;
  errorSelectImage: string;
  errorIdentify: string;
  errorNetwork: string;
  errorApi: string;
  errorInvalidResponse: string;
  cardTitle: string;
  cardCountry: string;
  cardYear: string;
  cardPublishOrder: string;
  cardRarity: string;
  cardTheme: string;
  cardMarketValue: string;
  langEnglish: string;
  langGreek: string;
  bookCoverAlt: string;
  headerTitle: string;
  mainTitle: string;
  mainSubtitle: string;
  uploaderFormats: string;
  contactMeButton: string;
};

type Language = 'en' | 'el';

interface LanguageContextType {
  language: Language;
  // FIX: Add setLanguage to the context type to allow changing languages.
  setLanguage: React.Dispatch<React.SetStateAction<Language>>;
  t: (key: keyof TranslationKeys) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // FIX: Use useState for the language to make it dynamic.
  const [language, setLanguage] = useState<Language>('el');
  const [translations, setTranslations] = useState<Record<keyof TranslationKeys, string> | null>(null);

  useEffect(() => {
    const fetchTranslations = async () => {
      try {
        // FIX: Fetch translations dynamically based on the selected language.
        const response = await fetch(`/locales/${language}.json`);
        if (!response.ok) {
          throw new Error(`Could not load translation file: ${response.statusText}`);
        }
        const data = await response.json();
        setTranslations(data);
      } catch (error) {
        console.error("Failed to fetch translations:", error);
      }
    };

    fetchTranslations();
  // FIX: Add language as a dependency to refetch translations when it changes.
  }, [language]);


  const t = (key: keyof TranslationKeys): string => {
    return translations?.[key] || key;
  };

  // Do not render children until translations are loaded
  if (!translations) {
    return null;
  }

  return (
    // FIX: Provide the setLanguage function through the context.
    <LanguageContext.Provider value={{ language, t, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

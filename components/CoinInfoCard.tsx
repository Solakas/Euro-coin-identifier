
import React from 'react';
import { CoinInfo } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { GlobeIcon, CalendarIcon, InfoIcon, TagIcon, HashIcon, StarIcon } from './Icons';

interface CoinInfoCardProps {
  coinInfo: CoinInfo;
}

const InfoRow: React.FC<{ icon: React.ReactNode; label: string; value: string }> = ({ icon, label, value }) => (
    <div className="flex items-start py-3 border-b border-gray-200 last:border-b-0">
        <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-brand-blue">{icon}</div>
        <div className="ml-4 flex-grow">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <p className="text-lg font-semibold text-gray-800">{value}</p>
        </div>
    </div>
);

const CoinInfoCard: React.FC<CoinInfoCardProps> = ({ coinInfo }) => {
  const { t } = useLanguage();

  return (
    <div className="w-full max-w-md bg-white rounded-xl overflow-hidden animate-fade-in">
        <div className="p-6">
            <h2 className="text-2xl font-bold text-center text-brand-blue mb-4">{t('cardTitle')}</h2>
            <div className="space-y-2">
                <InfoRow icon={<GlobeIcon />} label={t('cardCountry')} value={coinInfo.country} />
                <InfoRow icon={<CalendarIcon />} label={t('cardYear')} value={coinInfo.year} />
                <InfoRow icon={<HashIcon />} label={t('cardPublishOrder')} value={coinInfo.publishOrder} />
                <InfoRow icon={<StarIcon />} label={t('cardRarity')} value={coinInfo.rarity} />
                <InfoRow icon={<TagIcon />} label={t('cardMarketValue')} value={coinInfo.marketValue} />
                <div className="flex items-start py-3">
                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center text-brand-blue"><InfoIcon /></div>
                    <div className="ml-4 flex-grow">
                        <p className="text-sm font-medium text-gray-500">{t('cardTheme')}</p>
                        <p className="text-base text-gray-700">{coinInfo.theme}</p>
                    </div>
                </div>
            </div>
        </div>
        <style>{`
            @keyframes fade-in {
                from { opacity: 0; transform: translateY(10px); }
                to { opacity: 1; transform: translateY(0); }
            }
            .animate-fade-in {
                animation: fade-in 0.5s ease-out forwards;
            }
        `}</style>
    </div>
  );
};

export default CoinInfoCard;

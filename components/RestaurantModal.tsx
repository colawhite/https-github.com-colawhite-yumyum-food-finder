import React from 'react';
import type { Restaurant } from '../types';

const StarRating = ({ rating }: { rating: number }) => {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (halfStar ? 1 : 0);
  
    return (
      <div className="flex items-center text-amber-500">
        {[...Array(fullStars)].map((_, i) => (
          <svg key={`full-${i}`} className="w-5 h-5 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
        ))}
        {halfStar && (
           <svg className="w-5 h-5 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" opacity="0.5" /></svg>
        )}
        {[...Array(emptyStars)].map((_, i) => (
           <svg key={`empty-${i}`} className="w-5 h-5 fill-current text-gray-300" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
        ))}
      </div>
    );
  };
  
const LocationIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
    </svg>
);

interface RestaurantModalProps {
  restaurant: Restaurant;
  onClose: () => void;
}

const RestaurantModal: React.FC<RestaurantModalProps> = ({ restaurant, onClose }) => {
  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-body"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      <div 
        className="bg-[#e8e9eb] border border-[#b0bec5] rounded-sm shadow-2xl p-8 max-w-sm w-full text-[#546e7a] relative"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center">
          <p className="text-sm font-bold text-[#78909c] uppercase tracking-widest">{restaurant.category}</p>
          <h2 className="text-4xl font-serif-display mt-2 mb-4 text-[#546e7a]">{restaurant.name}</h2>
          
          {restaurant.address && (
            <div className="text-[#546e7a]/90 mb-4 flex items-start justify-center text-sm text-left">
              <LocationIcon className="w-5 h-5 mr-2 flex-shrink-0 mt-0.5 text-[#78909c]" />
              <span>{restaurant.address}</span>
            </div>
          )}

          {restaurant.rating && (
            <div className="flex items-center justify-center gap-2 text-[#546e7a] mb-6">
              <span className="text-xl font-bold font-serif-display">{restaurant.rating.toFixed(1)}</span>
              <StarRating rating={restaurant.rating} />
            </div>
          )}

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={restaurant.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block bg-[#546e7a] text-white font-bold py-2 px-5 hover:bg-[#37474f] transition-colors font-serif-display italic"
            >
              View on Google Maps
            </a>
            {restaurant.websiteUri && (
              <a
                href={restaurant.websiteUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-transparent border border-[#78909c] text-[#546e7a] font-bold py-2 px-5 hover:bg-[#78909c] hover:text-white transition-colors"
              >
                Visit Website
              </a>
            )}
          </div>
        </div>
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-[#90a4ae] hover:text-[#546e7a] transition-colors"
          aria-label="Close modal"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
    </div>
  );
};

export default RestaurantModal;
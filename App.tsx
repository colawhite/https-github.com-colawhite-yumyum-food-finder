
import React, { useState, useEffect } from 'react';
import { Search, MapPin, ChevronLeft, ChevronRight, Utensils, Dice5, Loader, ArrowLeft } from 'lucide-react';
import { CATEGORIES } from './constants';
import type { Category, Restaurant } from './types';
import { fetchRestaurantsBulk } from './services/geminiService';
import RestaurantModal from './components/RestaurantModal';

// Hardcoded data for Taipei 101
const TAIPEI_101_PRELOADED_DATA: Record<string, Restaurant[]> = {
  'Chinese': [
    { name: 'Din Tai Fung (101 Branch)', uri: 'https://www.google.com/maps/place/Din+Tai+Fung+(101+Branch)/@25.0339,121.5645,17z/data=!3m1!4b1!4m6!3m5!1s0x3442abadec711477:0x2f976a536743d5f1!8m2!3d25.0339!4d121.5645!16s%2Fg%2F1tdw_022?entry=ttu', category: 'Chinese', address: 'B1, No. 45, Shifu Rd, Xinyi District, Taipei City, 110', rating: 4.4 },
    { name: 'Shin Yeh Dining (101 Branch)', uri: 'https://www.google.com/maps/place/Shin+Yeh+Dining/@25.0338141,121.5621451,17z/data=!3m2!4b1!5s0x3442abadec711477:0x5e086f6a5b060d4d!4m6!3m5!1s0x3442abadec711477:0xbf2c89f55674d81f!8m2!3d25.0338092!4d121.56472!16s%2Fg%2F11b6bxy_4v?entry=ttu', category: 'Chinese', address: '85F-1, No. 7, Section 5, Xinyi Rd, Xinyi District, Taipei City, 110', rating: 4.2 }
  ],
  'Italian': [
    { name: 'Il Mercato 101', uri: 'https://www.google.com/maps/place/IL+MERCATO+101+%E7%BE%A9%E5%A4%A7%E5%88%A9%E9%A4%90%E9%A3%B2%E9%9B%86%E5%9C%98/@25.0336217,121.5623887,17z/data=!3m1!4b1!4m6!3m5!1s0x3442abade8e91d57:0xf35a87262243d4c!8m2!3d25.0336168!4d121.5649636!16s%2Fg%2F11c5l7d7_x?entry=ttu', category: 'Italian', address: '4F, No. 45, Shifu Rd, Xinyi District, Taipei City, 110', rating: 4.3 },
    { name: 'Diamond Tony\'s 101', uri: 'https://www.google.com/maps/place/Diamond+Tony%27s+101/@25.0338141,121.5621451,17z/data=!3m2!4b1!5s0x3442abadec711477:0x5e086f6a5b060d4d!4m6!3m5!1s0x3442abadec711477:0x794a08182f01f22c!8m2!3d25.0338092!4d121.56472!16s%2Fg%2F125_b_gkb?entry=ttu', category: 'Italian', address: '85F, No. 7, Section 5, Xinyi Rd, Xinyi District, Taipei City, 110', rating: 4.1 }
  ],
  'Mexican': [],
  'Indian': [
    { name: 'Saffron 46', uri: 'https://www.google.com/maps/place/Saffron+46/@25.0350412,121.5638439,17z/data=!3m1!4b1!4m6!3m5!1s0x3442abac5053f319:0xd674a585f36e438c!8m2!3d25.0350363!4d121.5664188!16s%2Fg%2F11b6by_98k?entry=ttu', category: 'Indian', address: '46F, No. 7, Songzhi Rd, Xinyi District, Taipei City, 110', rating: 4.4 }
  ],
  'Japanese': [
    { name: 'Tonkatsu Anzu Ginza (Mitsukoshi A9)', uri: 'https://www.google.com/maps/place/Tonkatsu+Anzu+Ginza/@25.0366657,121.5647214,17z/data=!3m1!4b1!4m6!3m5!1s0x3442abb27e61e067:0x4d5162f1c834a58b!8m2!3d25.0366608!4d121.5672963!16s%2Fg%2F1v2j_n3g?entry=ttu', category: 'Japanese', address: '6F, No. 9, Songshou Rd, Xinyi District, Taipei City, 110', rating: 4.3 },
    { name: 'CÉ LA VI Taipei', uri: 'https://www.google.com/maps/place/C%C3%89+LA+VI+Taipei/@25.035061,121.563914,17z/data=!3m1!4b1!4m6!3m5!1s0x3442abac51b9e6e1:0xd3e6024f2d50453a!8m2!3d25.0350561!4d121.5664889!16s%2Fg%2F11f623n_43?entry=ttu', category: 'Japanese', address: '48F, No. 17, Songzhi Rd, Xinyi District, Taipei City, 110', rating: 4.1 }
  ],
  'Thai': [
    { name: 'NARA Thai Cuisine (Mitsukoshi A4)', uri: 'https://www.google.com/maps/place/NARA+Thai+Cuisine/@25.0381622,121.5636034,17z/data=!3m1!4b1!4m6!3m5!1s0x3442abb1e7243c13:0x48e1a179c3756247!8m2!3d25.0381573!4d121.5661783!16s%2Fg%2F11c5llp_w1?entry=ttu', category: 'Thai', address: '6F, No. 19, Songgao Rd, Xinyi District, Taipei City, 110', rating: 4.2 }
  ],
  'Mediterranean': [],
  'French': [
     { name: 'L\'Atelier de Joël Robuchon', uri: 'https://www.google.com/maps/place/L%27ATELIER+de+Jo%C3%ABl+Robuchon/@25.0375089,121.5635038,17z/data=!3m1!4b1!4m6!3m5!1s0x3442abb0f1ab1277:0x6f114c0211158529!8m2!3d25.037504!4d121.5660787!16s%2Fg%2F1tfw8z67?entry=ttu', category: 'French', address: '5F, No. 28, Songren Rd, Xinyi District, Taipei City, 110', rating: 4.5 }
  ],
  'Korean': [],
  'American BBQ': [
    { name: 'Texas Roadhouse (Breeze Song Gao)', uri: 'https://www.google.com/maps/place/Texas+Roadhouse/@25.0367291,121.5641774,17z/data=!3m2!4b1!5s0x3442abb277121b61:0x51092e07973079b7!4m6!3m5!1s0x3442abb277121b61:0xb5a0c306d15a7703!8m2!3d25.0367242!4d121.5667523!16s%2Fg%2F11b6bxb6gl?entry=ttu', category: 'American BBQ', address: '3F, No. 16, Songshou Rd, Xinyi District, Taipei City, 110', rating: 4.3 }
  ]
};

// Star rating component to visually display ratings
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

const CategoryDetails = ({ category, restaurants, onBack, location }: { category: Category, restaurants: Restaurant[], onBack: () => void, location: string }) => {
  return (
    <div className="min-h-screen bg-[#dcdde1] text-[#546e7a] font-sans selection:bg-[#aab7c4] selection:text-white pb-20 font-body">
       <div className="max-w-4xl mx-auto px-6 py-12 relative z-10">
        <button onClick={onBack} className="flex items-center gap-2 text-[#78909c] hover:text-[#546e7a] font-serif-display italic mb-8 transition-colors">
          <ArrowLeft size={18}/>
          Back to Categories
        </button>

        <div className="text-center mb-12">
           <h1 className="font-serif-display text-4xl md:text-5xl text-[#546e7a] mb-2 tracking-wide">
            {category.name} Restaurants
          </h1>
          <p className="font-body text-[#546e7a] text-md max-w-lg mx-auto leading-relaxed">
            Showing top-rated results near <span className="font-semibold">{location}</span>
          </p>
        </div>

        {restaurants.length > 0 ? (
          <div className="space-y-6">
            {restaurants.map(r => (
               <div key={r.uri} className="block bg-[#e8e9eb]/80 p-6 border-l-4 border-[#78909c] hover:border-[#546e7a] hover:shadow-lg transition-all duration-300">
                <div className="flex justify-between items-start gap-4">
                  <div className="flex-grow">
                    <h2 className="font-serif-display text-2xl text-[#546e7a] mb-2">{r.name}</h2>
                    {r.address && <p className="font-body text-sm text-[#78909c] mb-3 flex items-start gap-2"><MapPin size={14} className="flex-shrink-0 mt-0.5"/> {r.address}</p>}
                  </div>
                  {r.rating && (
                     <div className="flex items-center gap-2 flex-shrink-0">
                       <span className="font-serif-display text-lg font-bold text-[#546e7a]">{r.rating.toFixed(1)}</span>
                       <StarRating rating={r.rating} />
                     </div>
                  )}
                </div>
                <div className="mt-4 pt-4 border-t border-[#b0bec5]/50 flex flex-wrap gap-3">
                    <a href={r.uri} target="_blank" rel="noopener noreferrer" className="inline-block bg-[#546e7a] text-white font-bold py-2 px-4 hover:bg-[#37474f] transition-colors font-serif-display text-sm">
                        View on Google Maps
                    </a>
                    {r.websiteUri && (
                         <a href={r.websiteUri} target="_blank" rel="noopener noreferrer" className="inline-block bg-transparent border border-[#78909c] text-[#546e7a] font-bold py-2 px-4 hover:bg-[#78909c] hover:text-white transition-colors font-body text-sm">
                            Visit Website
                        </a>
                    )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="font-serif-display italic text-xl text-[#78909c]">No restaurants found for this category.</p>
          </div>
        )}
       </div>
    </div>
  );
};


const App = () => {
  const [locationInput, setLocationInput] = useState('Taipei 101');
  const [location, setLocation] = useState('Taipei 101');
  const [activeSlide, setActiveSlide] = useState(0);
  
  const [view, setView] = useState<'home' | 'details'>('home');
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [luckyRestaurant, setLuckyRestaurant] = useState<Restaurant | null>(null);
  const [preloadedRestaurants, setPreloadedRestaurants] = useState<Record<string, Restaurant[]>>({});
  const [isPreloading, setIsPreloading] = useState(true);

  // Carousel Data
  const dishes = [
    { country: 'Italy', dish: 'Neapolitan Pizza', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&q=80&w=1000', code: 'IT' },
    { country: 'Japan', dish: 'Nigiri Sushi', image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&q=80&w=1000', code: 'JP' },
    { country: 'Mexico', dish: 'Street Tacos', image: 'https://images.unsplash.com/photo-1627907228175-2bf846a303b4?auto=format&fit=crop&q=80&w=1000', code: 'MX' },
    { country: 'China', dish: 'Dim Sum', image: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&q=80&w=1000', code: 'CN' },
    { country: 'India', dish: 'Butter Chicken', image: 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&q=80&w=1000', code: 'IN' },
  ];

  // Auto-scroll carousel
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % dishes.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [dishes.length]);
  
  // Preload all restaurant data
  useEffect(() => {
    if (location === 'Taipei 101') {
      setPreloadedRestaurants(TAIPEI_101_PRELOADED_DATA);
      setIsPreloading(false);
      return;
    }

    const preloadData = async () => {
        setIsPreloading(true);
        setPreloadedRestaurants({});
        try {
            // Using the bulk fetch service to get all categories in one API call
            const results = await fetchRestaurantsBulk(location);
            setPreloadedRestaurants(results);
        } catch (error) {
            console.error("Failed to preload restaurant data:", error);
        } finally {
            setIsPreloading(false);
        }
    };

    preloadData();
  }, [location]);

  const nextSlide = () => setActiveSlide((prev) => (prev + 1) % dishes.length);
  const prevSlide = () => setActiveSlide((prev) => (prev - 1 + dishes.length) % dishes.length);

  const handleLocationUpdate = () => {
    setLocation(locationInput);
  };

  const handleCategorySelect = (category: Category) => {
    setSelectedCategory(category);
    setRestaurants(preloadedRestaurants[category.name] || []);
    setView('details');
  };

  const handleFeelingLucky = () => {
    if (isPreloading) {
      alert("Please wait for restaurants to load before feeling lucky!");
      return;
    }

    const allRestaurants = Object.values(preloadedRestaurants).flat();

    if (allRestaurants.length === 0) {
        alert("No restaurants found for any category. Please try a different location.");
        return;
    }
    
    const randomRestaurant = allRestaurants[Math.floor(Math.random() * allRestaurants.length)];
    setLuckyRestaurant(randomRestaurant);
  };
  
  const handleBack = () => {
    setView('home');
    setSelectedCategory(null);
    setRestaurants([]);
  };

  if (view === 'details' && selectedCategory) {
    return <CategoryDetails category={selectedCategory} restaurants={restaurants} onBack={handleBack} location={location} />
  }

  return (
    <div className="min-h-screen bg-[#dcdde1] text-[#546e7a] font-sans selection:bg-[#aab7c4] selection:text-white pb-20">
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700&family=Playfair+Display:ital,wght@0,400;0;500;0;600;1,400&display=swap');
          .font-serif-display { font-family: 'Playfair Display', serif; }
          .font-body { font-family: 'Lato', sans-serif; }
        `}
      </style>
      
      {luckyRestaurant && <RestaurantModal restaurant={luckyRestaurant} onClose={() => setLuckyRestaurant(null)} />}

      {/* Decorative Header (Floral Line Art Style) */}
      <div className="w-full bg-[#dcdde1] overflow-hidden relative h-48 sm:h-64 flex justify-center items-end opacity-60 pointer-events-none">
        <svg viewBox="0 0 800 300" className="w-full h-full text-[#6b7c8f] fill-none stroke-current stroke-1" preserveAspectRatio="xMidYMax slice">
          <path d="M100,300 C150,200 50,150 150,100 C200,80 250,150 300,120 C350,90 320,50 400,50 C480,50 450,90 500,120 C550,150 600,80 650,100 C750,150 650,200 700,300" opacity="0.5" />
          <path d="M-50,300 Q50,100 200,250 T400,200 T600,250 T850,300" strokeWidth="0.5" />
          {/* Flower 1 */}
          <g transform="translate(150, 150) scale(0.8)">
             <path d="M0,0 C-20,-40 -40,-40 -20,-80 C0,-60 20,-60 40,-80 C60,-40 40,-40 20,0 Z" />
             <path d="M0,0 C-30,20 -40,40 -80,20 C-60,0 -60,-20 -80,-40 C-40,-40 -40,-20 0,0 Z" />
             <path d="M0,0 C30,20 40,40 80,20 C60,0 60,-20 80,-40 C40,-40 40,-20 0,0 Z" />
             <circle cx="0" cy="0" r="10" fill="#dcdde1" strokeWidth="1" />
          </g>
           {/* Flower 2 */}
           <g transform="translate(650, 120) scale(1.2) rotate(20)">
             <path d="M0,0 C-20,-40 -40,-40 -20,-80 C0,-60 20,-60 40,-80 C60,-40 40,-40 20,0 Z" />
             <path d="M0,0 C-30,20 -40,40 -80,20 C-60,0 -60,-20 -80,-40 C-40,-40 -40,-20 0,0 Z" />
             <path d="M0,0 C30,20 40,40 80,20 C60,0 60,-20 80,-40 C40,-40 40,-20 0,0 Z" />
             <circle cx="0" cy="0" r="8" fill="#dcdde1" strokeWidth="1" />
          </g>
          {/* Leaves */}
          <path d="M200,200 Q250,100 300,200" fill="none" />
          <path d="M220,180 Q240,150 220,130" fill="none" />
          <path d="M550,220 Q600,120 650,220" fill="none" />
        </svg>
      </div>

      {/* Main Content Container */}
      <div className="max-w-4xl mx-auto px-6 -mt-10 relative z-10">
        
        {/* Title Section */}
        <div className="text-center mb-12">
          <h1 className="font-serif-display text-5xl md:text-6xl text-[#546e7a] mb-4 tracking-wide">
            YUMYUM
          </h1>
          <h2 className="font-serif-display text-2xl md:text-3xl text-[#78909c] font-light tracking-widest uppercase mb-6">
            Food Finder
          </h2>
          
          <div className="w-16 h-px bg-[#78909c] mx-auto mb-6"></div>
          
          <p className="font-body text-[#546e7a] text-lg max-w-lg mx-auto leading-relaxed">
            Discover your next culinary journey. Pick a category or let destiny decide.
          </p>
        </div>

        {/* Carousel Section */}
        <div className="mb-16 relative group">
          <div className="text-center mb-4">
             <span className="font-serif-display text-[#78909c] uppercase tracking-widest text-sm border-b border-[#78909c] pb-1">Featured Cuisines</span>
          </div>
          
          <div className="relative overflow-hidden rounded-sm shadow-xl aspect-[21/9] md:aspect-[21/7]">
            {dishes.map((item, index) => (
              <div 
                key={item.country}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${index === activeSlide ? 'opacity-100' : 'opacity-0'}`}
              >
                <img 
                  src={item.image} 
                  alt={item.dish} 
                  className="w-full h-full object-cover filter brightness-[0.85] sepia-[0.1]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2c3e50]/80 to-transparent flex flex-col justify-end items-center pb-8">
                  <h3 className="font-serif-display text-white text-3xl md:text-4xl italic mb-1">{item.dish}</h3>
                  <p className="font-body text-gray-200 text-sm tracking-widest uppercase">{item.country}</p>
                </div>
              </div>
            ))}
            
            {/* Carousel Controls */}
            <button 
              onClick={prevSlide}
              className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-sm p-2 rounded-full text-white transition-all opacity-0 group-hover:opacity-100"
            >
              <ChevronLeft size={24} />
            </button>
            <button 
              onClick={nextSlide}
              className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/20 hover:bg-white/40 backdrop-blur-sm p-2 rounded-full text-white transition-all opacity-0 group-hover:opacity-100"
            >
              <ChevronRight size={24} />
            </button>
            
            {/* Indicators */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
              {dishes.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveSlide(idx)}
                  className={`w-2 h-2 rounded-full transition-all ${idx === activeSlide ? 'bg-white scale-125' : 'bg-white/50'}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Search & Action Section */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-4 mb-16 max-w-2xl mx-auto">
          <div className="relative w-full">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-[#78909c]" size={18} />
            <input 
              type="text" 
              value={locationInput}
              onChange={(e) => setLocationInput(e.target.value)}
              className="w-full bg-[#e8e9eb] border-b border-[#78909c] px-10 py-3 text-[#546e7a] focus:outline-none focus:border-[#546e7a] focus:bg-[#f0f1f2] transition-colors font-body text-center md:text-left"
            />
            <button onClick={handleLocationUpdate} disabled={isPreloading} className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold uppercase tracking-wider text-[#546e7a] hover:text-[#2c3e50] disabled:opacity-50 disabled:cursor-not-allowed">
              SEARCH
            </button>
          </div>
          
          <button onClick={handleFeelingLucky} disabled={isPreloading} className="whitespace-nowrap bg-[#546e7a] text-[#e8e9eb] px-8 py-3 font-serif-display italic text-lg hover:bg-[#37474f] transition-colors shadow-md flex items-center gap-2 disabled:opacity-50 disabled:cursor-wait">
            <Dice5 size={18} />
            Feeling Lucky
          </button>
        </div>

        {/* Divider */}
        <div className="flex items-center justify-center mb-12 opacity-50">
           <div className="h-px w-24 bg-[#78909c]"></div>
           <span className="mx-4 font-serif-display italic text-[#78909c]">Categories</span>
           <div className="h-px w-24 bg-[#78909c]"></div>
        </div>

        {/* Categories Grid */}
        {isPreloading ? (
            <div className="flex flex-col items-center justify-center py-16">
                <Loader size={48} className="text-[#78909c] animate-spin" />
                <p className="mt-4 font-serif-display italic text-[#78909c]">Fetching fresh recommendations for {location}...</p>
            </div>
        ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {CATEGORIES.map((cat) => (
                <button 
                key={cat.code}
                onClick={() => handleCategorySelect(cat)}
                className="group flex flex-col items-center justify-center p-6 border border-[#b0bec5] hover:border-[#546e7a] hover:bg-white/30 transition-all duration-300 aspect-square"
                >
                <span className="font-serif-display text-3xl mb-3 text-[#546e7a] group-hover:scale-110 transition-transform">
                    {cat.code}
                </span>
                <span className="font-body text-sm font-bold uppercase tracking-widest text-[#78909c] mb-1">
                    {cat.name}
                </span>
                <span className="font-serif-display text-xs text-[#90a4ae] italic">
                    {cat.label}
                </span>
                </button>
            ))}
            </div>
        )}
        

        {/* Footer Decoration */}
        <div className="mt-20 text-center opacity-60">
           <Utensils className="mx-auto text-[#78909c] mb-4" size={24} />
           <p className="font-serif-display text-sm text-[#78909c] italic">Bon Appétit</p>
        </div>

      </div>
    </div>
  );
};

export default App;

import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Clock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BookingsView } from './components/BookingsView';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { ActiveTab, Header } from './components/Header';
import { LocationModal } from './components/LocationModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ServiceCard } from './components/ServiceCard';
import { ServiceDetailModal } from './components/ServiceDetailModal';
import { LUCKNOW_LOCALITIES, validateLucknowPincode } from './data/lucknowLocations';
import { CLEANING_SERVICES, SERVICE_CATEGORIES } from './data/servicesCatalog';
import {
  BookingRecord,
  CartItem,
  CleaningService,
  LucknowLocality,
  ServiceCategoryId,
  ServiceVariant,
} from './types/cleaning';

const HERO_IMAGE = '/src/assets/images/hero_living_room_clean_1794760462406.jpg';
const BOOKINGS_STORAGE_KEY = 'nirmalhome_lucknow_bookings_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [selectedCategory, setSelectedCategory] = useState<ServiceCategoryId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [quickPincode, setQuickPincode] = useState('');

  // Lucknow Location Lock State
  const [selectedLocality, setSelectedLocality] = useState<LucknowLocality | null>(
    LUCKNOW_LOCALITIES[0]
  );
  const [blockedPincode, setBlockedPincode] = useState<string | null>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  // Promo banner state
  const [showPromoBanner, setShowPromoBanner] = useState(true);

  // Hero fallback
  const [heroImgError, setHeroImgError] = useState(false);

  // Service Detail Modal
  const [detailService, setDetailService] = useState<CleaningService | null>(null);
  const [detailVariantId, setDetailVariantId] = useState<string | undefined>(undefined);

  // Cart & Checkout Drawer
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Persisted Bookings
  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(BOOKINGS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as BookingRecord[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota issues
    }
  }, [bookings]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce(
    (sum, item) => sum + item.variant.price * item.quantity,
    0
  );

  const isServiceLocked = Boolean(blockedPincode);

  const filteredServices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return CLEANING_SERVICES.filter((service) => {
      const matchesCategory =
        selectedCategory === 'all' || service.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        service.title.toLowerCase().includes(query) ||
        service.shortTagline.toLowerCase().includes(query) ||
        service.description.toLowerCase().includes(query) ||
        service.included.some((inc) => inc.toLowerCase().includes(query)) ||
        service.variants.some((v) => v.label.toLowerCase().includes(query))
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleSelectLucknowLocality = (locality: LucknowLocality) => {
    setSelectedLocality(locality);
    setBlockedPincode(null);
    setQuickPincode('');
    setToastMessage(`Location set to ${locality.name}, Lucknow (${locality.pincode})`);
  };

  const handleSetOutsideLucknow = (pincode: string) => {
    setBlockedPincode(pincode);
    setSelectedLocality(null);
  };

  const handleQuickPincodeCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateLucknowPincode(quickPincode);
    if (!res.isValidFormat) {
      setIsLocationModalOpen(true);
      return;
    }
    if (res.isServiceable && res.matchedLocality) {
      handleSelectLucknowLocality(res.matchedLocality);
    } else {
      handleSetOutsideLucknow(res.pincode);
    }
  };

  const handleAddToCart = (service: CleaningService, variant: ServiceVariant) => {
    if (isServiceLocked) {
      setIsLocationModalOpen(true);
      return;
    }
    setCartItems((prev) => {
      const existing = prev.find(
        (item) => item.serviceId === service.id && item.variant.id === variant.id
      );
      if (existing) {
        return prev.map((item) =>
          item.serviceId === service.id && item.variant.id === variant.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          serviceId: service.id,
          serviceTitle: service.title,
          categoryLabel: service.categoryLabel,
          image: service.image,
          variant,
          quantity: 1,
        },
      ];
    });
    setToastMessage(`Added ${service.title} (${variant.label}) to cart`);
  };

  const handleUpdateQuantity = (serviceId: string, variantId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.serviceId === serviceId && item.variant.id === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (serviceId: string, variantId: string) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.serviceId === serviceId && item.variant.id === variantId))
    );
  };

  const handleScrollToSection = (sectionId: string) => {
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: 'Cancelled' } : b))
    );
    setToastMessage(`Booking ${bookingId} cancelled`);
  };

  const handleRebook = (booking: BookingRecord) => {
    setCartItems(booking.items);
    setIsCartOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FBFD] text-[#0F2937] pb-16 md:pb-0">
      {/* Slim Dismissible Promotional Banner (<= 40px) */}
      {showPromoBanner && (
        <div className="bg-teal-800 text-white text-xs px-4 py-2 flex items-center justify-center gap-3 relative">
          <div className="flex items-center gap-2 truncate pr-6">
            <Tag className="w-3.5 h-3.5 text-teal-200 shrink-0" />
            <span className="truncate">
              Lucknow Launch Offer: Flat <strong>₹200 OFF</strong> on orders ₹1,999+ with code{' '}
              <span className="font-mono font-semibold text-teal-100">LUCKNOW200</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowPromoBanner(false)}
            aria-label="Dismiss offer banner"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-teal-200 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 3-Zone Top Header */}
      <Header
        activeTab={activeTab}
        onNavigate={setActiveTab}
        onScrollToSection={handleScrollToSection}
        cartCount={cartCount}
        cartTotal={cartTotal}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Main Content */}
      <main className="flex-1">
        {activeTab === 'bookings' ? (
          <BookingsView
            bookings={bookings}
            onCancelBooking={handleCancelBooking}
            onRebook={handleRebook}
            onBrowseServices={() => {
              setActiveTab('home');
              handleScrollToSection('services-catalog');
            }}
          />
        ) : (
          <>
            {/* Hero & Location Lock Workspace */}
            <section className="bg-white border-b border-slate-200/80">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                  {/* Left Column: Headline, Location Lock & Search */}
                  <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
                    <div className="space-y-3">
                      <p className="text-xs font-semibold tracking-wide text-teal-700">
                        Exclusively in Lucknow, Uttar Pradesh · 8 AM – 6 PM Daily
                      </p>
                      <h1 className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold text-slate-900 leading-[1.12] tracking-tight text-balance">
                        Hygienic home deep cleaning, delivered across Lucknow.
                      </h1>
                      <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
                        Verified in-house cleaning specialists, mechanized HEPA &amp; steam equipment, and upfront INR pricing with Pay After Service.
                      </p>
                    </div>

                    {/* Lucknow Location Selector & Pincode Check */}
                    <div className="p-3.5 sm:p-4 rounded-2xl bg-[#F8FBFD] border border-slate-200 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => setIsLocationModalOpen(true)}
                          className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-teal-500 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer sm:flex-1"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <MapPin
                              className={`w-4 h-4 shrink-0 ${
                                isServiceLocked ? 'text-rose-600' : 'text-teal-700'
                              }`}
                            />
                            <div className="min-w-0">
                              <p className="text-[11px] text-slate-500 leading-none">
                                Service Location
                              </p>
                              <p className="text-sm font-semibold text-slate-900 truncate mt-1">
                                {isServiceLocked
                                  ? `Outside Lucknow (${blockedPincode})`
                                  : `${selectedLocality?.name}, Lucknow (${selectedLocality?.pincode})`}
                              </p>
                            </div>
                          </div>
                          <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                        </button>

                        {/* Quick Pincode Verifier */}
                        <form onSubmit={handleQuickPincodeCheck} className="flex gap-2">
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={quickPincode}
                            onChange={(e) =>
                              setQuickPincode(e.target.value.replace(/\D/g, '').slice(0, 6))
                            }
                            placeholder="Pincode (e.g. 226010)"
                            aria-label="Check Lucknow pincode"
                            className="w-full sm:w-44 min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white font-mono text-xs sm:text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                          />
                          <button
                            type="submit"
                            className="min-h-[44px] px-4 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                          >
                            Check
                          </button>
                        </form>
                      </div>

                      {/* Service Not Available Banner if Non-Lucknow Pincode Entered */}
                      {isServiceLocked ? (
                        <div
                          role="alert"
                          className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="flex items-start gap-2.5">
                            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                            <div>
                              <p className="text-sm font-bold text-rose-950">
                                Service Not Available in {blockedPincode}
                              </p>
                              <p className="text-xs text-rose-800 mt-0.5">
                                We operate exclusively in Lucknow, UP. Select a Lucknow area to unlock booking.
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSelectLucknowLocality(LUCKNOW_LOCALITIES[0])}
                            className="min-h-[38px] px-3.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            Switch to Gomti Nagar
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between flex-wrap gap-2 text-xs text-slate-600">
                          <span className="inline-flex items-center gap-1.5 text-teal-800 font-medium">
                            <CheckCircle2 className="w-4 h-4 text-teal-700 shrink-0" />
                            Available in {selectedLocality?.name} · Next crew slot in{' '}
                            {selectedLocality?.etaMinutes} mins
                          </span>
                          <button
                            type="button"
                            onClick={() => setIsLocationModalOpen(true)}
                            className="text-sky-700 hover:underline font-medium cursor-pointer"
                          >
                            Change locality
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Search Bar */}
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search 2BHK deep clean, chimney degreasing, hard water stain, sofa, tank..."
                        aria-label="Search cleaning services"
                        className="w-full min-h-[48px] pl-11 pr-4 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 shadow-xs focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                    </div>
                  </div>

                  {/* Right Column: Hero Showcase Image (16:9 / stretches cleanly) */}
                  <div className="lg:col-span-5">
                    <div className="relative w-full h-56 sm:h-72 lg:h-full min-h-[260px] rounded-2xl overflow-hidden bg-sky-50 border border-slate-200/80">
                      {!heroImgError ? (
                        <img
                          src={HERO_IMAGE}
                          alt="Spotless sunlit Lucknow apartment living room after NirmalHome deep cleaning"
                          referrerPolicy="no-referrer"
                          onError={() => setHeroImgError(true)}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-sky-50 to-teal-50 text-teal-900">
                          <Sparkles className="w-10 h-10 mb-2" />
                          <p className="font-display font-bold text-base">
                            NirmalHome Lucknow
                          </p>
                        </div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-slate-950/80 via-slate-950/40 to-transparent text-white">
                        <p className="text-xs font-medium text-teal-200">
                          30-Day Hygiene Assurance
                        </p>
                        <p className="font-display text-sm sm:text-base font-semibold mt-0.5">
                          Trusted by 4,200+ households across Gomti Nagar, Hazratganj &amp; Indira Nagar
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4-Column Trust Strip Below Hero Split */}
                <div className="mt-8 pt-6 border-t border-slate-100 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                  <div>
                    <p className="font-display text-lg font-bold text-slate-900 tabular-nums">
                      4.9 / 5.0
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Average rating across 2,650+ Lucknow cleanings
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-lg font-bold text-slate-900">
                      8 AM – 6 PM
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Guaranteed on-time hourly arrival windows
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-lg font-bold text-slate-900">
                      100% Eco-Safe
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Diversey pH-neutral &amp; 140°C chemical-free steam
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-lg font-bold text-slate-900">
                      Pay After Service
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Inspect every room before paying via UPI or Cash
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Cleaning Services Catalog */}
            <section
              id="services-catalog"
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                    Cleaning Services in Lucknow
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Select home size or unit count to view transparent INR pricing and equipment details.
                  </p>
                </div>

                {/* Category Filter Tabs */}
                <div
                  role="tablist"
                  aria-label="Cleaning service categories"
                  className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
                >
                  {SERVICE_CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                          active
                            ? 'bg-teal-700 text-white shadow-xs'
                            : 'bg-white border border-slate-200 text-slate-700 hover:border-sky-300 hover:text-slate-900'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Services Grid */}
              {filteredServices.length === 0 ? (
                <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center space-y-3">
                  <p className="font-display text-base font-bold text-slate-900">
                    No cleaning services matched &ldquo;{searchQuery}&rdquo;
                  </p>
                  <p className="text-sm text-slate-500">
                    Try searching for Full Home, Kitchen, Bathroom, Sofa, or Water Tank.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('all');
                    }}
                    className="min-h-[40px] px-4 rounded-xl bg-teal-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredServices.map((service) => (
                    <ServiceCard
                      key={service.id}
                      service={service}
                      isServiceLocked={isServiceLocked}
                      onOpenDetails={(srv, variantId) => {
                        setDetailService(srv);
                        setDetailVariantId(variantId);
                      }}
                      onQuickAdd={handleAddToCart}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Hygiene Protocol & Equipment Standard */}
            <section
              id="hygiene-protocol"
              className="bg-white border-y border-slate-200/80 py-10 sm:py-14"
            >
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
                <div className="max-w-2xl">
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    The NirmalHome Hygiene Standard
                  </h2>
                  <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                    Every Lucknow crew arrives in sanitized uniforms with commercial machinery and color-coded microfiber cloths so bathroom cloths never touch your kitchen.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-5 rounded-2xl bg-[#F8FBFD] border border-slate-200/80 space-y-2">
                    <ShieldCheck className="w-6 h-6 text-teal-700" />
                    <h3 className="font-display text-base font-bold text-slate-900">
                      01. Background-Verified Lucknow Staff
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Full-time trained specialists with Aadhaar &amp; police verification, temperature-checked daily at our Gomti Nagar &amp; Aliganj hubs.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#F8FBFD] border border-slate-200/80 space-y-2">
                    <Sparkles className="w-6 h-6 text-sky-700" />
                    <h3 className="font-display text-base font-bold text-slate-900">
                      02. Commercial HEPA &amp; Steam Tech
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Single-disc marble scrubbers, 140°C dry steam sanitizers, and UV-C water tank wands remove grime without damaging stone or chrome.
                    </p>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#F8FBFD] border border-slate-200/80 space-y-2">
                    <Clock className="w-6 h-6 text-teal-700" />
                    <h3 className="font-display text-base font-bold text-slate-900">
                      03. 24-Hour Free Re-Clean Guarantee
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Missed a window track or chimney corner? Report within 24 hours and our Lucknow team returns free of charge.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Lucknow Service Areas Directory */}
            <section
              id="lucknow-coverage"
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    Serving Lucknow Localities Exclusively
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Click any locality below to lock your service area, or verify another Lucknow pincode.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsLocationModalOpen(true)}
                  className="min-h-[42px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Check Any Pincode
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {LUCKNOW_LOCALITIES.map((loc) => {
                  const isActive = !isServiceLocked && selectedLocality?.id === loc.id;
                  return (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => handleSelectLucknowLocality(loc)}
                      className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-teal-50/70 border-teal-600'
                          : 'bg-white border-slate-200 hover:border-sky-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-slate-900 truncate">
                          {loc.name}
                        </span>
                        <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                          {loc.pincode}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {loc.zone} · {loc.etaMinutes} min dispatch
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </main>

      {/* Clean Footer */}
      <footer className="bg-white border-t border-slate-200 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            <span className="font-display text-sm font-bold text-slate-900">
              Nirmal<span className="text-teal-700">Home</span> Lucknow
            </span>
            <p className="mt-1">
              Vibhuti Khand, Gomti Nagar, Lucknow, Uttar Pradesh 226010 · Support: 08:00 AM – 06:00 PM
            </p>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                setActiveTab('home');
                handleScrollToSection('services-catalog');
              }}
              className="hover:text-slate-900 cursor-pointer"
            >
              Services
            </button>
            <button
              type="button"
              onClick={() => setIsLocationModalOpen(true)}
              className="hover:text-slate-900 cursor-pointer"
            >
              Pincode Check
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bookings')}
              className="hover:text-slate-900 cursor-pointer"
            >
              My Bookings
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation */}
      <MobileBottomNav
        activeTab={activeTab}
        cartCount={cartCount}
        bookingsCount={bookings.filter((b) => b.status === 'Confirmed').length}
        onSelectHome={() => {
          setActiveTab('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectServices={() => {
          setActiveTab('services');
          handleScrollToSection('services-catalog');
        }}
        onOpenCart={() => setIsCartOpen(true)}
        onSelectBookings={() => {
          setActiveTab('bookings');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-40 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-lg flex items-center justify-between gap-3 text-xs sm:text-sm"
        >
          <span className="truncate">{toastMessage}</span>
          {cartCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                setIsCartOpen(true);
              }}
              className="text-teal-300 font-semibold whitespace-nowrap shrink-0 hover:underline cursor-pointer"
            >
              View Cart
            </button>
          )}
        </div>
      )}

      {/* Location Selector Modal */}
      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        selectedLocality={selectedLocality}
        blockedPincode={blockedPincode}
        onSelectLucknowLocality={handleSelectLucknowLocality}
        onSetOutsideLucknow={handleSetOutsideLucknow}
      />

      {/* Service Details Modal */}
      <ServiceDetailModal
        service={detailService}
        initialVariantId={detailVariantId}
        isOpen={Boolean(detailService)}
        onClose={() => setDetailService(null)}
        cartItems={cartItems}
        onAddToCart={handleAddToCart}
        onUpdateQuantity={handleUpdateQuantity}
        onOpenCart={() => setIsCartOpen(true)}
        isServiceLocked={isServiceLocked}
        onOpenLocationModal={() => setIsLocationModalOpen(true)}
      />

      {/* Cart & Checkout Drawer */}
      <CartCheckoutDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        selectedLocality={selectedLocality}
        blockedPincode={blockedPincode}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
        onSelectLocalityFromCheckout={handleSelectLucknowLocality}
        onBookingConfirmed={(booking) => {
          setBookings((prev) => [booking, ...prev]);
        }}
        onViewBookings={() => setActiveTab('bookings')}
      />
    </div>
  );
}

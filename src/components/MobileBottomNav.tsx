import { CalendarCheck2, Home, Layers, ShoppingBag } from 'lucide-react';
import { ActiveTab } from './Header';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  cartCount: number;
  bookingsCount: number;
  onSelectHome: () => void;
  onSelectServices: () => void;
  onOpenCart: () => void;
  onSelectBookings: () => void;
}

export function MobileBottomNav({
  activeTab,
  cartCount,
  bookingsCount,
  onSelectHome,
  onSelectServices,
  onOpenCart,
  onSelectBookings,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
    >
      <div className="grid grid-cols-4 h-14 items-center">
        <button
          type="button"
          onClick={onSelectHome}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeTab === 'home' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <Home className="w-5 h-5" strokeWidth={activeTab === 'home' ? 2.25 : 1.75} />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={onSelectServices}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeTab === 'services' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <Layers className="w-5 h-5" strokeWidth={activeTab === 'services' ? 2.25 : 1.75} />
          <span>Services</span>
        </button>

        <button
          type="button"
          onClick={onOpenCart}
          className="min-h-[44px] relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-slate-600"
        >
          <div className="relative">
            <ShoppingBag className="w-5 h-5" strokeWidth={1.75} />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-teal-700 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </div>
          <span>Cart</span>
        </button>

        <button
          type="button"
          onClick={onSelectBookings}
          className={`min-h-[44px] relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
            activeTab === 'bookings' ? 'text-teal-700' : 'text-slate-500'
          }`}
        >
          <div className="relative">
            <CalendarCheck2 className="w-5 h-5" strokeWidth={activeTab === 'bookings' ? 2.25 : 1.75} />
            {bookingsCount > 0 && (
              <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-sky-600 text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {bookingsCount}
              </span>
            )}
          </div>
          <span>Bookings</span>
        </button>
      </div>
    </nav>
  );
}

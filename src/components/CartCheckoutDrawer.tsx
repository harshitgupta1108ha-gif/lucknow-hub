import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Smartphone,
  Tag,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { LUCKNOW_LOCALITIES, validateLucknowPincode } from '../data/lucknowLocations';
import { PROMO_CODES, TIME_SLOTS_8AM_TO_6PM } from '../data/servicesCatalog';
import {
  BookingRecord,
  CartItem,
  CustomerAddress,
  LucknowLocality,
  PaymentMode,
} from '../types/cleaning';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  selectedLocality: LucknowLocality | null;
  blockedPincode: string | null;
  onUpdateQuantity: (serviceId: string, variantId: string, delta: number) => void;
  onRemoveItem: (serviceId: string, variantId: string) => void;
  onClearCart: () => void;
  onSelectLocalityFromCheckout: (locality: LucknowLocality) => void;
  onBookingConfirmed: (booking: BookingRecord) => void;
  onViewBookings: () => void;
}

type CheckoutStep = 'cart' | 'schedule-address' | 'confirmed';

function getUpcomingDays() {
  const days: { iso: string; dayShort: string; dateNum: string; label: string }[] = [];
  const base = new Date();
  for (let i = 0; i < 7; i++) {
    const d = new Date(base);
    d.setDate(base.getDate() + i);
    const iso = d.toISOString().split('T')[0];
    const dayShort =
      i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'short' });
    const dateNum = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    days.push({
      iso,
      dayShort,
      dateNum,
      label: `${dayShort}, ${dateNum}`,
    });
  }
  return days;
}

export function CartCheckoutDrawer({
  isOpen,
  onClose,
  cartItems,
  selectedLocality,
  blockedPincode,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onSelectLocalityFromCheckout,
  onBookingConfirmed,
  onViewBookings,
}: CartCheckoutDrawerProps) {
  const upcomingDays = useMemo(() => getUpcomingDays(), []);
  const [step, setStep] = useState<CheckoutStep>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');

  // Slot State
  const [selectedDateIso, setSelectedDateIso] = useState(upcomingDays[1]?.iso ?? upcomingDays[0].iso);
  const [selectedSlot, setSelectedSlot] = useState<string>(TIME_SLOTS_8AM_TO_6PM[1].label);

  // Address State
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [houseFlatNo, setHouseFlatNo] = useState('');
  const [streetLandmark, setStreetLandmark] = useState('');
  const [localityName, setLocalityName] = useState(selectedLocality?.name ?? 'Gomti Nagar');
  const [pincode, setPincode] = useState(selectedLocality?.pincode ?? '226010');

  // Payment State
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('upi');
  const [upiId, setUpiId] = useState('');
  const [formError, setFormError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);

  useEffect(() => {
    if (selectedLocality && !blockedPincode) {
      setLocalityName(selectedLocality.name);
      setPincode(selectedLocality.pincode);
    }
  }, [selectedLocality, blockedPincode]);

  useEffect(() => {
    if (isOpen && step === 'confirmed' && cartItems.length > 0) {
      setStep('cart');
      setConfirmedBooking(null);
    }
  }, [isOpen, cartItems.length, step]);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((sum, item) => sum + item.variant.price * item.quantity, 0);
  const promoRule = appliedPromo ? PROMO_CODES[appliedPromo] : undefined;
  const discount =
    promoRule && subtotal >= promoRule.minOrder ? promoRule.discount : 0;
  const total = Math.max(0, subtotal - discount);

  const pincodeCheck = validateLucknowPincode(pincode);
  const isCheckoutBlockedByLocation =
    Boolean(blockedPincode) || (pincode.length === 6 && !pincodeCheck.isServiceable);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError('');
    const code = promoInput.trim().toUpperCase();
    const rule = PROMO_CODES[code];
    if (!rule) {
      setPromoError('Invalid code. Try LUCKNOW200 or SAAF100.');
      return;
    }
    if (subtotal < rule.minOrder) {
      setPromoError(
        `Add ₹${(rule.minOrder - subtotal).toLocaleString('en-IN')} more to apply ${code}.`
      );
      return;
    }
    setAppliedPromo(code);
    setPromoInput('');
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!fullName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!houseFlatNo.trim() || !streetLandmark.trim()) {
      setFormError('Please enter your complete Lucknow house/flat number and street landmark.');
      return;
    }
    if (!pincodeCheck.isValidFormat || !pincodeCheck.isServiceable) {
      setFormError(
        pincodeCheck.reason || 'Service Not Available outside Lucknow, UP pincodes.'
      );
      return;
    }
    if (paymentMode === 'upi' && upiId.trim() && !upiId.includes('@')) {
      setFormError('Please enter a valid UPI ID (e.g. name@okicici) or leave blank for QR.');
      return;
    }

    const dayObj = upcomingDays.find((d) => d.iso === selectedDateIso) ?? upcomingDays[0];
    const address: CustomerAddress = {
      fullName: fullName.trim(),
      phone: phone.trim(),
      houseFlatNo: houseFlatNo.trim(),
      streetLandmark: streetLandmark.trim(),
      localityName,
      pincode: pincodeCheck.pincode,
    };

    const newBooking: BookingRecord = {
      id: `NH-LKO-${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: new Date().toISOString(),
      status: 'Confirmed',
      items: cartItems,
      subtotal,
      discount,
      total,
      promoCodeApplied: discount > 0 ? appliedPromo ?? undefined : undefined,
      scheduledDateLabel: dayObj.label,
      scheduledDateIso: dayObj.iso,
      scheduledSlot: selectedSlot,
      address,
      paymentMode,
      upiReference:
        paymentMode === 'upi'
          ? upiId.trim() || `UPI-QR-${Math.floor(100000 + Math.random() * 900000)}`
          : undefined,
    };

    onBookingConfirmed(newBooking);
    setConfirmedBooking(newBooking);
    onClearCart();
    setAppliedPromo(null);
    setStep('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Booking cart and checkout"
    >
      <div className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-slate-200 flex flex-col">
        {/* Drawer Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            {step === 'schedule-address' && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Back to cart"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {step === 'cart' && `Your Cleaning Cart (${cartItems.reduce((a, b) => a + b.quantity, 0)})`}
                {step === 'schedule-address' && 'Slot, Lucknow Address & Payment'}
                {step === 'confirmed' && 'Booking Confirmed'}
              </h2>
              {step !== 'confirmed' && (
                <p className="text-xs text-slate-500">
                  Lucknow Exclusive · 8 AM – 6 PM Service Window
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (step === 'confirmed') setStep('cart');
              onClose();
            }}
            aria-label="Close cart"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {/* STEP 1: CART */}
          {step === 'cart' && (
            <div className="space-y-5">
              {cartItems.length === 0 ? (
                <div className="py-16 text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-7 h-7" />
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    Your cleaning cart is empty
                  </h3>
                  <p className="text-sm text-slate-500 max-w-xs mx-auto">
                    Add Full Home, Kitchen, Bathroom, Sofa, or Water Tank services to schedule a Lucknow slot.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[44px] px-5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
                  >
                    Browse Cleaning Services
                  </button>
                </div>
              ) : (
                <>
                  {/* Location Lock Check */}
                  {blockedPincode && (
                    <div
                      role="alert"
                      className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3"
                    >
                      <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-rose-900">
                          Service Not Available ({blockedPincode})
                        </p>
                        <p className="text-xs text-rose-800">
                          Your selected pincode is outside Lucknow. You can switch to a Lucknow locality during the next step.
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Cart Line Items */}
                  <ul className="divide-y divide-slate-100 border border-slate-200 rounded-2xl bg-white overflow-hidden">
                    {cartItems.map((item) => (
                      <li
                        key={`${item.serviceId}-${item.variant.id}`}
                        className="p-4 flex items-start justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <p className="font-display text-sm font-bold text-slate-900">
                            {item.serviceTitle}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.variant.label} · {item.variant.duration}
                          </p>
                          <p className="font-display text-sm font-bold text-slate-900 tabular-nums pt-0.5">
                            ₹{(item.variant.price * item.quantity).toLocaleString('en-IN')}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.serviceId, item.variant.id, -1)
                              }
                              aria-label="Decrease quantity"
                              className="min-h-[38px] min-w-[36px] flex items-center justify-center text-slate-700 hover:bg-slate-200/70 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 text-xs font-bold text-slate-900 tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.serviceId, item.variant.id, 1)
                              }
                              aria-label="Increase quantity"
                              className="min-h-[38px] min-w-[36px] flex items-center justify-center text-slate-700 hover:bg-slate-200/70 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.serviceId, item.variant.id)}
                            aria-label="Remove item"
                            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Promo Code */}
                  <div className="p-4 rounded-2xl bg-[#F8FBFD] border border-slate-200/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5">
                        <Tag className="w-3.5 h-3.5 text-teal-700" />
                        Apply Lucknow Offer Code
                      </span>
                      <button
                        type="button"
                        onClick={() => setPromoInput('LUCKNOW200')}
                        className="text-xs font-mono font-semibold text-teal-700 hover:underline cursor-pointer"
                      >
                        Use LUCKNOW200
                      </button>
                    </div>
                    <form onSubmit={handleApplyPromo} className="flex gap-2">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Enter LUCKNOW200 or SAAF100"
                        className="flex-1 min-h-[42px] px-3 rounded-xl border border-slate-300 bg-white text-sm uppercase font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                      />
                      <button
                        type="submit"
                        className="min-h-[42px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                      >
                        Apply
                      </button>
                    </form>
                    {promoError && <p className="text-xs text-rose-600">{promoError}</p>}
                    {appliedPromo && discount > 0 && (
                      <div className="flex items-center justify-between text-xs text-teal-800 bg-teal-50 px-3 py-2 rounded-lg border border-teal-200">
                        <span>
                          Offer <strong className="font-mono">{appliedPromo}</strong> applied (-₹
                          {discount})
                        </span>
                        <button
                          type="button"
                          onClick={() => setAppliedPromo(null)}
                          className="font-semibold underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Bill Breakdown */}
                  <div className="p-4 rounded-2xl border border-slate-200 space-y-2.5 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Services Subtotal</span>
                      <span className="tabular-nums font-medium text-slate-900">
                        ₹{subtotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>Equipment &amp; Eco-Safe Hygiene Kit</span>
                      <span className="text-teal-700 font-medium">Included (₹0)</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-teal-700">
                        <span>Promo Discount ({appliedPromo})</span>
                        <span className="tabular-nums font-medium">
                          -₹{discount.toLocaleString('en-IN')}
                        </span>
                      </div>
                    )}
                    <div className="pt-2.5 border-t border-slate-100 flex justify-between font-display text-base font-bold text-slate-900">
                      <span>Total Payable</span>
                      <span className="tabular-nums">₹{total.toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* STEP 2: DATE, SLOT (8 AM - 6 PM), ADDRESS & PAYMENT */}
          {step === 'schedule-address' && (
            <form id="checkout-booking-form" onSubmit={handleConfirmBooking} className="space-y-6">
              {/* Date Picker */}
              <section className="space-y-2.5">
                <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-teal-700" />
                  1. Select Service Date
                </h3>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {upcomingDays.map((day) => {
                    const active = day.iso === selectedDateIso;
                    return (
                      <button
                        key={day.iso}
                        type="button"
                        onClick={() => setSelectedDateIso(day.iso)}
                        className={`min-w-[84px] min-h-[58px] px-3 py-2 rounded-xl border text-center transition-colors shrink-0 cursor-pointer ${
                          active
                            ? 'bg-teal-700 border-teal-700 text-white'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
                        }`}
                      >
                        <p className={`text-xs font-medium ${active ? 'text-teal-100' : 'text-slate-500'}`}>
                          {day.dayShort}
                        </p>
                        <p className="font-display text-sm font-bold tabular-nums mt-0.5">
                          {day.dateNum}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Time Slot Picker (8 AM - 6 PM) */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-teal-700" />
                    2. Arrival Time Slot (8 AM – 6 PM)
                  </h3>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {TIME_SLOTS_8AM_TO_6PM.map((slot) => {
                    const active = selectedSlot === slot.label;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlot(slot.label)}
                        className={`min-h-[46px] px-2.5 py-2 rounded-xl border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                          active
                            ? 'bg-sky-50 border-teal-600 text-teal-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
                        }`}
                      >
                        {slot.label}
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Full Lucknow Address */}
              <section className="space-y-3 pt-2 border-t border-slate-100">
                <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-teal-700" />
                  3. Full Lucknow Address
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Aarav Mishra"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Mobile Number (+91)
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="10-digit mobile"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 font-mono text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    House / Flat No. &amp; Apartment Name
                  </label>
                  <input
                    type="text"
                    required
                    value={houseFlatNo}
                    onChange={(e) => setHouseFlatNo(e.target.value)}
                    placeholder="e.g. Flat 402, Eldeco Elegance / House 2/148"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Sector / Street / Landmark
                  </label>
                  <input
                    type="text"
                    required
                    value={streetLandmark}
                    onChange={(e) => setStreetLandmark(e.target.value)}
                    placeholder="e.g. Vishal Khand 2, Near Wave Mall"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Lucknow Locality
                    </label>
                    <select
                      value={localityName}
                      onChange={(e) => {
                        const chosen = LUCKNOW_LOCALITIES.find(
                          (l) => l.name === e.target.value
                        );
                        setLocalityName(e.target.value);
                        if (chosen) {
                          setPincode(chosen.pincode);
                          onSelectLocalityFromCheckout(chosen);
                        }
                      }}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    >
                      {LUCKNOW_LOCALITIES.map((loc) => (
                        <option key={loc.id} value={loc.name}>
                          {loc.name} ({loc.pincode})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">
                      Pincode (Lucknow Only)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      value={pincode}
                      onChange={(e) => {
                        const cleaned = e.target.value.replace(/\D/g, '').slice(0, 6);
                        setPincode(cleaned);
                        if (cleaned.length === 6) {
                          const res = validateLucknowPincode(cleaned);
                          if (res.isServiceable && res.matchedLocality) {
                            onSelectLocalityFromCheckout(res.matchedLocality);
                          }
                        }
                      }}
                      placeholder="226010"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-300 font-mono text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                </div>

                {/* Live Lucknow Pincode Lock Alert inside Address Form */}
                {pincode.length === 6 && !pincodeCheck.isServiceable && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5"
                  >
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div className="text-xs text-rose-800">
                      <strong className="text-rose-950 block">Service Not Available</strong>
                      {pincodeCheck.reason}
                    </div>
                  </div>
                )}
              </section>

              {/* Payment Mode */}
              <section className="space-y-3 pt-2 border-t border-slate-100">
                <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-teal-700" />
                  4. Payment Mode
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMode('upi')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      paymentMode === 'upi'
                        ? 'border-teal-600 bg-teal-50/60'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-4 h-4 text-teal-700" />
                      <span className="font-display text-sm font-bold text-slate-900">
                        UPI (Instant Pay)
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      GPay, PhonePe, Paytm, BHIM UPI
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMode('pay-after-service')}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      paymentMode === 'pay-after-service'
                        ? 'border-teal-600 bg-teal-50/60'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Wallet className="w-4 h-4 text-sky-700" />
                      <span className="font-display text-sm font-bold text-slate-900">
                        Pay After Service
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Pay via Cash or UPI after final inspection
                    </p>
                  </button>
                </div>

                {paymentMode === 'upi' && (
                  <div className="p-3.5 rounded-xl bg-sky-50/70 border border-sky-100 space-y-2">
                    <label className="block text-xs font-medium text-slate-700">
                      UPI ID (optional — or scan specialist UPI QR at confirmation)
                    </label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="yourname@okicici / mobile@ybl"
                      className="w-full min-h-[40px] px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    />
                  </div>
                )}
              </section>

              {formError && (
                <div
                  role="alert"
                  className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800"
                >
                  {formError}
                </div>
              )}
            </form>
          )}

          {/* STEP 3: BOOKING CONFIRMED */}
          {step === 'confirmed' && confirmedBooking && (
            <div className="py-4 space-y-5">
              <div className="p-5 rounded-2xl bg-teal-50 border border-teal-200 text-center space-y-2">
                <div className="w-12 h-12 rounded-full bg-teal-700 text-white flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  Lucknow Crew Assigned!
                </h3>
                <p className="text-xs text-slate-600">
                  Booking ID:{' '}
                  <span className="font-mono font-semibold text-slate-900">
                    {confirmedBooking.id}
                  </span>
                </p>
              </div>

              <div className="p-4 rounded-2xl border border-slate-200 space-y-3 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Scheduled Slot</p>
                  <p className="font-semibold text-slate-900">
                    {confirmedBooking.scheduledDateLabel} · {confirmedBooking.scheduledSlot}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-100">
                  <p className="text-xs text-slate-500">Lucknow Service Address</p>
                  <p className="font-medium text-slate-900 mt-0.5">
                    {confirmedBooking.address.fullName} (+91 {confirmedBooking.address.phone})
                  </p>
                  <p className="text-slate-600 text-xs mt-0.5">
                    {confirmedBooking.address.houseFlatNo}, {confirmedBooking.address.streetLandmark},{' '}
                    {confirmedBooking.address.localityName}, Lucknow -{' '}
                    <span className="font-mono">{confirmedBooking.address.pincode}</span>
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-100">
                  <p className="text-xs text-slate-500">Services Booked</p>
                  <ul className="mt-1 space-y-1">
                    {confirmedBooking.items.map((item) => (
                      <li
                        key={`${item.serviceId}-${item.variant.id}`}
                        className="flex justify-between text-xs text-slate-700"
                      >
                        <span>
                          {item.serviceTitle} ({item.variant.label}) × {item.quantity}
                        </span>
                        <span className="font-semibold tabular-nums">
                          ₹{(item.variant.price * item.quantity).toLocaleString('en-IN')}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Payment Mode</p>
                    <p className="font-semibold text-slate-900">
                      {confirmedBooking.paymentMode === 'upi' ? 'UPI (Verified)' : 'Pay After Service'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Total Amount</p>
                    <p className="font-display text-lg font-bold text-teal-800 tabular-nums">
                      ₹{confirmedBooking.total.toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setStep('cart');
                    onClose();
                    onViewBookings();
                  }}
                  className="min-h-[44px] rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
                >
                  View My Bookings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep('cart');
                    onClose();
                  }}
                  className="min-h-[44px] rounded-xl border border-slate-300 text-slate-800 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Drawer Sticky Footer */}
        {step === 'cart' && cartItems.length > 0 && (
          <div className="px-5 py-4 border-t border-slate-200 bg-white flex items-center justify-between gap-4 shrink-0">
            <div>
              <p className="text-xs text-slate-500">Total Payable</p>
              <p className="font-display text-lg font-bold text-slate-900 tabular-nums">
                ₹{total.toLocaleString('en-IN')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStep('schedule-address')}
              className="min-h-[46px] px-6 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Choose Slot &amp; Address
            </button>
          </div>
        )}

        {step === 'schedule-address' && (
          <div className="px-5 py-4 border-t border-slate-200 bg-white flex items-center justify-between gap-4 shrink-0">
            <div>
              <p className="text-xs text-slate-500">
                {paymentMode === 'upi' ? 'UPI Instant Pay' : 'Pay After Service'}
              </p>
              <p className="font-display text-lg font-bold text-slate-900 tabular-nums">
                ₹{total.toLocaleString('en-IN')}
              </p>
            </div>
            <button
              type="submit"
              form="checkout-booking-form"
              disabled={isCheckoutBlockedByLocation && pincode.length === 6 && !pincodeCheck.isServiceable}
              className={`min-h-[46px] px-6 rounded-xl text-sm font-semibold transition-colors ${
                pincode.length === 6 && !pincodeCheck.isServiceable
                  ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  : 'bg-teal-700 hover:bg-teal-800 text-white cursor-pointer'
              }`}
            >
              Confirm Booking
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

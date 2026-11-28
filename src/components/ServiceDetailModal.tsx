import {
  Check,
  Clock,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Users,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { CartItem, CleaningService, ServiceVariant } from '../types/cleaning';

interface ServiceDetailModalProps {
  service: CleaningService | null;
  initialVariantId?: string;
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onAddToCart: (service: CleaningService, variant: ServiceVariant) => void;
  onUpdateQuantity: (serviceId: string, variantId: string, delta: number) => void;
  onOpenCart: () => void;
  isServiceLocked: boolean;
  onOpenLocationModal: () => void;
}

export function ServiceDetailModal({
  service,
  initialVariantId,
  isOpen,
  onClose,
  cartItems,
  onAddToCart,
  onUpdateQuantity,
  onOpenCart,
  isServiceLocked,
  onOpenLocationModal,
}: ServiceDetailModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (service) {
      setImgError(false);
      if (initialVariantId && service.variants.some((v) => v.id === initialVariantId)) {
        setSelectedVariantId(initialVariantId);
      } else {
        setSelectedVariantId(service.variants[0]?.id ?? '');
      }
    }
  }, [service, initialVariantId]);

  if (!isOpen || !service) return null;

  const selectedVariant =
    service.variants.find((v) => v.id === selectedVariantId) ?? service.variants[0];

  const existingCartItem = cartItems.find(
    (item) => item.serviceId === service.id && item.variant.id === selectedVariant.id
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/55 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="service-detail-title"
    >
      <div className="w-full sm:max-w-3xl bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200 max-h-[92vh] flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="text-xs font-medium text-teal-700 truncate">
              {service.categoryLabel}
            </p>
            <h2
              id="service-detail-title"
              className="font-display text-lg font-bold text-slate-900 truncate"
            >
              {service.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service details"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Hero image & quick metrics */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-5 aspect-[4/3] rounded-xl overflow-hidden bg-sky-50 border border-slate-200/80">
              {!imgError ? (
                <img
                  src={service.image}
                  alt={service.title}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-sky-50 to-teal-50 text-teal-800">
                  <ShieldCheck className="w-10 h-10 mb-2" />
                  <span className="text-sm font-semibold text-center">{service.title}</span>
                </div>
              )}
            </div>

            <div className="md:col-span-7 space-y-4">
              <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 font-semibold text-slate-900 tabular-nums">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  {service.rating.toFixed(1)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{service.reviewCount} verified Lucknow reviews</span>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{service.description}</p>

              {/* Estimated Time & Team */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="p-3 rounded-xl bg-[#F8FBFD] border border-slate-200/80">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5 text-sky-600" />
                    <span>Estimated Time</span>
                  </div>
                  <p className="font-display text-sm font-bold text-slate-900 mt-1">
                    {selectedVariant.duration}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#F8FBFD] border border-slate-200/80">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Users className="w-3.5 h-3.5 text-teal-700" />
                    <span>Assigned Crew</span>
                  </div>
                  <p className="font-display text-sm font-bold text-slate-900 mt-1">
                    {selectedVariant.teamSize}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Select Variant */}
          <section className="space-y-2.5 pt-2 border-t border-slate-100">
            <h3 className="font-display text-sm font-bold text-slate-900">
              Select Configuration / Home Size
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {service.variants.map((variant) => {
                const isSelected = variant.id === selectedVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`min-h-[56px] p-3.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50/60'
                        : 'border-slate-200 bg-white hover:border-sky-300'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-slate-900">
                        {variant.label}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{variant.sublabel}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-display text-sm font-bold text-slate-900 tabular-nums">
                        ₹{variant.price.toLocaleString('en-IN')}
                      </p>
                      {variant.originalPrice && (
                        <p className="text-xs text-slate-400 line-through tabular-nums">
                          ₹{variant.originalPrice.toLocaleString('en-IN')}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Included & Excluded */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-slate-100">
            <div className="space-y-3">
              <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                <Check className="w-4 h-4 text-teal-700" />
                What&apos;s Included
              </h3>
              <ul className="space-y-2.5">
                {service.included.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700 leading-snug">
                    <Check className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="font-display text-sm font-bold text-slate-900 flex items-center gap-2">
                <XCircle className="w-4 h-4 text-slate-500" />
                What&apos;s Excluded
              </h3>
              <ul className="space-y-2.5">
                {service.excluded.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-slate-500 leading-snug">
                    <X className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Equipment & Chemicals Used */}
          <section className="p-4 rounded-xl bg-sky-50/70 border border-sky-100 space-y-3">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-sky-700" />
              <h3 className="font-display text-sm font-bold text-slate-900">
                Equipment &amp; Sanitization Solutions Used
              </h3>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {service.equipment.map((eq) => (
                <li key={eq} className="text-xs sm:text-sm text-slate-700 flex items-start gap-2">
                  <span className="text-sky-600 font-bold" aria-hidden="true">•</span>
                  <span>{eq}</span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-sky-900 pt-2 border-t border-sky-200/70">
              {service.safetyNote}
            </p>
          </section>

          {/* Lucknow Customer Reviews */}
          <section className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-slate-900">
                Verified Lucknow Customer Reviews
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">
                {service.rating.toFixed(1)} avg · {service.reviewCount} ratings
              </span>
            </div>

            <div className="space-y-3">
              {service.reviews.map((review) => (
                <div
                  key={review.id}
                  className="p-4 rounded-xl bg-[#F8FBFD] border border-slate-200/80 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{review.customerName}</p>
                      <p className="text-xs text-slate-500">
                        {review.locality} · {review.variantBooked} · {review.date}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {review.rating.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 leading-relaxed">{review.comment}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sticky Modal Footer CTA */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-white flex items-center justify-between gap-4 shrink-0">
          <div>
            <p className="text-xs text-slate-500">{selectedVariant.label}</p>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl font-bold text-slate-900 tabular-nums">
                ₹{selectedVariant.price.toLocaleString('en-IN')}
              </span>
              {selectedVariant.originalPrice && (
                <span className="text-xs text-slate-400 line-through tabular-nums">
                  ₹{selectedVariant.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
          </div>

          {isServiceLocked ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenLocationModal();
              }}
              className="min-h-[44px] px-5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Switch to Lucknow Area
            </button>
          ) : existingCartItem ? (
            <div className="flex items-center gap-2.5">
              <div className="flex items-center border border-teal-600 rounded-xl overflow-hidden bg-teal-50/50">
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(service.id, selectedVariant.id, -1)}
                  aria-label="Decrease quantity"
                  className="min-h-[44px] min-w-[40px] flex items-center justify-center text-teal-800 hover:bg-teal-100 transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-3 text-sm font-bold text-teal-900 tabular-nums">
                  {existingCartItem.quantity}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQuantity(service.id, selectedVariant.id, 1)}
                  aria-label="Increase quantity"
                  className="min-h-[44px] min-w-[40px] flex items-center justify-center text-teal-800 hover:bg-teal-100 transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCart();
                }}
                className="min-h-[44px] px-5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Go to Cart
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => onAddToCart(service, selectedVariant)}
              className="min-h-[44px] px-6 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              Add to Cart
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

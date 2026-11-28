import { ArrowRight, Plus, ShieldCheck, Star } from 'lucide-react';
import { useState } from 'react';
import { CleaningService, ServiceVariant } from '../types/cleaning';

interface ServiceCardProps {
  service: CleaningService;
  onOpenDetails: (service: CleaningService, initialVariantId?: string) => void;
  onQuickAdd: (service: CleaningService, variant: ServiceVariant) => void;
  isServiceLocked: boolean;
}

export function ServiceCard({
  service,
  onOpenDetails,
  onQuickAdd,
  isServiceLocked,
}: ServiceCardProps) {
  const [imgError, setImgError] = useState(false);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  const activeVariant = service.variants[selectedVariantIdx] ?? service.variants[0];

  return (
    <article className="group bg-white rounded-2xl border border-slate-200/90 overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-sky-200">
      {/* 4:3 Image Slot with Zero-Broken-Image Fallback */}
      <button
        type="button"
        onClick={() => onOpenDetails(service, activeVariant.id)}
        className="relative w-full aspect-[4/3] bg-sky-50 overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
      >
        {!imgError ? (
          <img
            src={service.image}
            alt={service.title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-sky-50 to-teal-50 text-teal-800">
            <ShieldCheck className="w-10 h-10 mb-2 opacity-80" />
            <span className="font-display font-semibold text-sm text-center">
              {service.title}
            </span>
          </div>
        )}
      </button>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          {/* Unboxed Metadata Line (Zero-Pill Rule) */}
          <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 font-medium text-slate-800 tabular-nums">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              {service.rating.toFixed(1)}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{service.reviewCount} reviews</span>
            <span aria-hidden="true">·</span>
            <span>{activeVariant.duration}</span>
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 leading-snug">
              <button
                type="button"
                onClick={() => onOpenDetails(service, activeVariant.id)}
                className="text-left hover:text-teal-700 transition-colors cursor-pointer"
              >
                {service.title}
              </button>
            </h3>
            <p className="text-sm text-slate-600 mt-1 line-clamp-2 leading-relaxed">
              {service.shortTagline}
            </p>
          </div>

          {/* Interactive Variant Selector Tabs */}
          <div className="pt-1">
            <div className="flex flex-wrap gap-1.5">
              {service.variants.map((variant, idx) => {
                const isSelected = idx === selectedVariantIdx;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-sky-100 text-sky-900 border border-sky-300'
                        : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {variant.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Price & Action Row */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-lg font-bold text-slate-900 tabular-nums">
                ₹{activeVariant.price.toLocaleString('en-IN')}
              </span>
              {activeVariant.originalPrice && (
                <span className="text-xs text-slate-400 line-through tabular-nums">
                  ₹{activeVariant.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 truncate max-w-[160px]">
              {activeVariant.teamSize}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenDetails(service, activeVariant.id)}
              className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 hover:border-slate-300 text-xs font-semibold text-slate-700 hover:text-slate-900 inline-flex items-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
            >
              Details
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={isServiceLocked}
              onClick={() => onQuickAdd(service, activeVariant)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap ${
                isServiceLocked
                  ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'bg-teal-700 hover:bg-teal-800 text-white cursor-pointer'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

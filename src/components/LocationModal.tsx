import { AlertTriangle, CheckCircle2, MapPin, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LUCKNOW_LOCALITIES, validateLucknowPincode } from '../data/lucknowLocations';
import { LucknowLocality } from '../types/cleaning';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLocality: LucknowLocality | null;
  blockedPincode: string | null;
  onSelectLucknowLocality: (locality: LucknowLocality) => void;
  onSetOutsideLucknow: (pincode: string) => void;
}

export function LocationModal({
  isOpen,
  onClose,
  selectedLocality,
  blockedPincode,
  onSelectLucknowLocality,
  onSetOutsideLucknow,
}: LocationModalProps) {
  const [pincodeInput, setPincodeInput] = useState(
    blockedPincode ?? selectedLocality?.pincode ?? ''
  );
  const [localitySearch, setLocalitySearch] = useState('');
  const [checkResult, setCheckResult] = useState<ReturnType<typeof validateLucknowPincode> | null>(
    null
  );

  useEffect(() => {
    if (isOpen) {
      const initial = blockedPincode ?? selectedLocality?.pincode ?? '';
      setPincodeInput(initial);
      if (blockedPincode) {
        setCheckResult(validateLucknowPincode(blockedPincode));
      } else {
        setCheckResult(null);
      }
    }
  }, [isOpen, blockedPincode, selectedLocality]);

  if (!isOpen) return null;

  const filteredLocalities = LUCKNOW_LOCALITIES.filter(
    (loc) =>
      loc.name.toLowerCase().includes(localitySearch.toLowerCase()) ||
      loc.pincode.includes(localitySearch) ||
      loc.zone.toLowerCase().includes(localitySearch.toLowerCase())
  );

  const handlePincodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = validateLucknowPincode(pincodeInput);
    setCheckResult(result);

    if (result.isServiceable && result.matchedLocality) {
      onSelectLucknowLocality(result.matchedLocality);
      onClose();
    } else if (result.isValidFormat && !result.isServiceable) {
      onSetOutsideLucknow(result.pincode);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-xl border border-slate-200 max-h-[90vh] flex flex-col overflow-hidden">
        {/* Mobile drag handle */}
        <div className="sm:hidden w-10 h-1.5 bg-slate-300 rounded-full mx-auto mt-3" />

        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-4">
          <div>
            <h2 id="location-modal-title" className="font-display text-lg font-bold text-slate-900">
              Select Lucknow Location
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Service strictly restricted to Lucknow, Uttar Pradesh pincodes
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close location selector"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Pincode Verification Input */}
          <form onSubmit={handlePincodeSubmit} className="space-y-2.5">
            <label
              htmlFor="lucknow-pincode-input"
              className="block text-sm font-medium text-slate-800"
            >
              Check availability by 6-digit Pincode
            </label>
            <div className="flex gap-2">
              <input
                id="lucknow-pincode-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={pincodeInput}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setPincodeInput(val);
                  if (val.length < 6) {
                    setCheckResult(null);
                  }
                }}
                placeholder="e.g. 226010 (Lucknow)"
                className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-slate-300 bg-slate-50/70 font-mono text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
              />
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                Verify Pincode
              </button>
            </div>
            <p className="text-xs text-slate-500">
              Try a Lucknow pincode like <span className="font-mono text-slate-700">226010</span> or test an outside pincode like <span className="font-mono text-slate-700">110001</span>.
            </p>
          </form>

          {/* Service Not Available Alert */}
          {checkResult && !checkResult.isServiceable && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3"
            >
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-rose-900">Service Not Available</p>
                <p className="text-xs text-rose-800 leading-relaxed">
                  {checkResult.reason} NirmalHome currently operates exclusively in Lucknow city limits. Please select one of our active Lucknow localities below.
                </p>
              </div>
            </div>
          )}

          {checkResult && checkResult.isServiceable && (
            <div className="p-3.5 rounded-xl bg-teal-50 border border-teal-200 flex items-center gap-2.5 text-teal-900 text-sm">
              <CheckCircle2 className="w-5 h-5 text-teal-700 shrink-0" />
              <span>Service available in {checkResult.areaLabel}</span>
            </div>
          )}

          {/* Quick Lucknow Locality Directory */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900">
                Active Lucknow Service Zones
              </h3>
              <span className="text-xs text-slate-500 tabular-nums">
                {LUCKNOW_LOCALITIES.length} core localities
              </span>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={localitySearch}
                onChange={(e) => setLocalitySearch(e.target.value)}
                placeholder="Search Gomti Nagar, Hazratganj, Aliganj..."
                className="w-full min-h-[42px] pl-10 pr-3.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredLocalities.map((loc) => {
                const isSelected =
                  !blockedPincode && selectedLocality?.id === loc.id;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      onSelectLucknowLocality(loc);
                      onClose();
                    }}
                    className={`min-h-[52px] px-3.5 py-2.5 rounded-xl border text-left transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'border-teal-600 bg-teal-50/70 text-teal-950'
                        : 'border-slate-200 bg-white hover:border-sky-300 hover:bg-sky-50/40 text-slate-800'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <MapPin
                          className={`w-3.5 h-3.5 shrink-0 ${
                            isSelected ? 'text-teal-700' : 'text-sky-600'
                          }`}
                        />
                        <span className="text-sm font-semibold truncate">{loc.name}</span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 pl-5 truncate">
                        {loc.zone} · {loc.etaMinutes} min ETA
                      </p>
                    </div>
                    <span className="font-mono text-xs text-slate-600 tabular-nums shrink-0">
                      {loc.pincode}
                    </span>
                  </button>
                );
              })}
              {filteredLocalities.length === 0 && (
                <p className="col-span-full text-sm text-slate-500 py-4 text-center">
                  No locality matched "{localitySearch}". Try entering a 6-digit Lucknow pincode above.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

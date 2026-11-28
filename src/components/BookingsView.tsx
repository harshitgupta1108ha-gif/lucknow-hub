import { Calendar, Clock, MapPin, RotateCcw, ShieldCheck, XCircle } from 'lucide-react';
import { BookingRecord } from '../types/cleaning';

interface BookingsViewProps {
  bookings: BookingRecord[];
  onCancelBooking: (bookingId: string) => void;
  onRebook: (booking: BookingRecord) => void;
  onBrowseServices: () => void;
}

export function BookingsView({
  bookings,
  onCancelBooking,
  onRebook,
  onBrowseServices,
}: BookingsViewProps) {
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">
            My Lucknow Bookings
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track scheduled cleaning crews, arrival windows, and payment status.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseServices}
          className="min-h-[42px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-800 cursor-pointer"
        >
          Book Another Service
        </button>
      </div>

      {bookings.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-700 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="font-display text-base font-bold text-slate-900">
            No bookings scheduled yet
          </h2>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Once you book a Full Home, Kitchen, Bathroom, Sofa, or Water Tank cleaning in Lucknow, your appointment details will appear here.
          </p>
          <button
            type="button"
            onClick={onBrowseServices}
            className="min-h-[44px] px-5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold cursor-pointer"
          >
            Explore Services
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'Cancelled';
            return (
              <article
                key={booking.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-4 flex-wrap pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2.5 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900">{booking.id}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-semibold ${
                          isCancelled ? 'text-rose-700' : 'text-teal-700'
                        }`}
                      >
                        {booking.status}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {booking.paymentMode === 'upi' ? 'Paid via UPI' : 'Pay After Service'}
                      </span>
                    </div>
                    <h2 className="font-display text-base font-bold text-slate-900 mt-1">
                      {booking.items.map((i) => `${i.serviceTitle} (${i.variant.label})`).join(' + ')}
                    </h2>
                  </div>

                  <p className="font-display text-lg font-bold text-slate-900 tabular-nums">
                    ₹{booking.total.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
                  <div className="flex items-start gap-2">
                    <Calendar className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-slate-400">Date</p>
                      <p className="font-medium text-slate-800">{booking.scheduledDateLabel}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Clock className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-slate-400">Arrival Window</p>
                      <p className="font-medium text-slate-800 tabular-nums">
                        {booking.scheduledSlot}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-slate-400">Lucknow Address</p>
                      <p className="font-medium text-slate-800">
                        {booking.address.houseFlatNo}, {booking.address.localityName} (
                        {booking.address.pincode})
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-end gap-2.5">
                  {!isCancelled && (
                    <button
                      type="button"
                      onClick={() => onCancelBooking(booking.id)}
                      className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 hover:border-rose-200 hover:bg-rose-50 text-xs font-semibold text-slate-700 hover:text-rose-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel Slot
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onRebook(booking)}
                    className="min-h-[40px] px-4 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-900 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Book Again
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

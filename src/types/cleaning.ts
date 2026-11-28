export type ServiceCategoryId =
  | 'all'
  | 'full-home'
  | 'kitchen'
  | 'bathroom'
  | 'sofa-carpet'
  | 'water-tank';

export interface LucknowLocality {
  id: string;
  name: string;
  pincode: string;
  zone: string;
  etaMinutes: number;
}

export interface ServiceVariant {
  id: string;
  label: string;
  sublabel: string;
  price: number;
  originalPrice?: number;
  duration: string;
  teamSize: string;
}

export interface ServiceReview {
  id: string;
  customerName: string;
  locality: string;
  rating: number;
  date: string;
  variantBooked: string;
  comment: string;
}

export interface CleaningService {
  id: string;
  category: Exclude<ServiceCategoryId, 'all'>;
  categoryLabel: string;
  title: string;
  shortTagline: string;
  description: string;
  image: string;
  rating: number;
  reviewCount: number;
  variants: ServiceVariant[];
  included: string[];
  excluded: string[];
  equipment: string[];
  safetyNote: string;
  reviews: ServiceReview[];
}

export interface CartItem {
  serviceId: string;
  serviceTitle: string;
  categoryLabel: string;
  image: string;
  variant: ServiceVariant;
  quantity: number;
}

export type PaymentMode = 'upi' | 'pay-after-service';

export interface CustomerAddress {
  fullName: string;
  phone: string;
  houseFlatNo: string;
  streetLandmark: string;
  localityName: string;
  pincode: string;
}

export interface BookingRecord {
  id: string;
  createdAt: string;
  status: 'Confirmed' | 'Cancelled';
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  promoCodeApplied?: string;
  scheduledDateLabel: string;
  scheduledDateIso: string;
  scheduledSlot: string;
  address: CustomerAddress;
  paymentMode: PaymentMode;
  upiReference?: string;
}

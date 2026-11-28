import { LucknowLocality } from '../types/cleaning';

export const LUCKNOW_LOCALITIES: LucknowLocality[] = [
  { id: 'gomti-nagar', name: 'Gomti Nagar', pincode: '226010', zone: 'East Lucknow', etaMinutes: 35 },
  { id: 'vibhuti-khand', name: 'Vibhuti Khand', pincode: '226010', zone: 'East Lucknow', etaMinutes: 35 },
  { id: 'hazratganj', name: 'Hazratganj', pincode: '226001', zone: 'Central Lucknow', etaMinutes: 30 },
  { id: 'indira-nagar', name: 'Indira Nagar', pincode: '226016', zone: 'North-East Lucknow', etaMinutes: 40 },
  { id: 'aliganj', name: 'Aliganj', pincode: '226024', zone: 'North Lucknow', etaMinutes: 40 },
  { id: 'mahanagar', name: 'Mahanagar', pincode: '226006', zone: 'Central-North Lucknow', etaMinutes: 35 },
  { id: 'jankipuram', name: 'Jankipuram', pincode: '226021', zone: 'North Lucknow', etaMinutes: 45 },
  { id: 'ashiyana', name: 'Ashiyana', pincode: '226012', zone: 'South Lucknow', etaMinutes: 40 },
  { id: 'telibagh', name: 'Telibagh', pincode: '226025', zone: 'South Lucknow', etaMinutes: 45 },
  { id: 'rajajipuram', name: 'Rajajipuram', pincode: '226017', zone: 'West Lucknow', etaMinutes: 45 },
  { id: 'vrindavan-yojana', name: 'Vrindavan Yojana', pincode: '226029', zone: 'South-East Lucknow', etaMinutes: 45 },
  { id: 'sushant-golf-city', name: 'Sushant Golf City', pincode: '226030', zone: 'Amar Shaheed Path', etaMinutes: 45 },
];

// Official Lucknow city & metro delivery pincodes (Uttar Pradesh)
const ADDITIONAL_LUCKNOW_PINCODES: Record<string, string> = {
  '226002': 'Cantonment / Sadar Bazaar',
  '226003': 'Chowk / Aminabad',
  '226004': 'Aishbagh / Charbagh',
  '226005': 'Alambagh / Krishna Nagar',
  '226007': 'Vikas Nagar / Nirala Nagar',
  '226008': 'Sarojini Nagar',
  '226009': 'Lucknow Airport / Amausi',
  '226011': 'LDA Colony / Kanpur Road',
  '226013': 'Thakurganj / Balaganj',
  '226014': 'SGPGI / Raebareli Road',
  '226015': 'chinhat / Faizabad Road',
  '226018': 'Naka Hindola / Kaiserbagh',
  '226019': 'Chinhat Industrial Area',
  '226020': 'Sitapur Road / Daliganj',
  '226022': 'Kursi Road / Gudamba',
  '226023': 'Transport Nagar',
  '226026': 'IIM Road / Madiyaon',
  '226028': 'BBD / Faizabad Road',
  '226031': 'Gomti Nagar Extension',
};

export interface PincodeValidationResult {
  isValidFormat: boolean;
  isServiceable: boolean;
  pincode: string;
  matchedLocality: LucknowLocality | null;
  areaLabel: string;
  reason?: string;
}

export function validateLucknowPincode(rawPincode: string): PincodeValidationResult {
  const cleaned = rawPincode.replace(/\D/g, '').slice(0, 6);

  if (cleaned.length !== 6) {
    return {
      isValidFormat: false,
      isServiceable: false,
      pincode: cleaned,
      matchedLocality: null,
      areaLabel: '',
      reason: 'Please enter a valid 6-digit Indian pincode.',
    };
  }

  const directMatch = LUCKNOW_LOCALITIES.find((loc) => loc.pincode === cleaned);
  if (directMatch) {
    return {
      isValidFormat: true,
      isServiceable: true,
      pincode: cleaned,
      matchedLocality: directMatch,
      areaLabel: `${directMatch.name}, Lucknow`,
    };
  }

  const extraAreaName = ADDITIONAL_LUCKNOW_PINCODES[cleaned];
  if (extraAreaName) {
    const syntheticLocality: LucknowLocality = {
      id: `lko-${cleaned}`,
      name: extraAreaName,
      pincode: cleaned,
      zone: 'Lucknow Metro',
      etaMinutes: 45,
    };
    return {
      isValidFormat: true,
      isServiceable: true,
      pincode: cleaned,
      matchedLocality: syntheticLocality,
      areaLabel: `${extraAreaName}, Lucknow`,
    };
  }

  return {
    isValidFormat: true,
    isServiceable: false,
    pincode: cleaned,
    matchedLocality: null,
    areaLabel: '',
    reason: `Service Not Available — Pincode ${cleaned} is outside our Lucknow, UP service coverage.`,
  };
}

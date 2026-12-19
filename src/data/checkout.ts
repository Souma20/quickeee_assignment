import type { Address, BankOption, DeliverySlot, SavedCard } from '../types/store'

export const INITIAL_ADDRESSES: Address[] = [
  {
    id: 'addr-1',
    label: 'Home',
    name: 'Souma Chakraborty',
    phone: '9830124578',
    line1: '14B Lake Terrace, Ballygunge',
    line2: 'Near Vivekananda Park Gate 2',
    city: 'Kolkata',
    state: 'West Bengal',
    pincode: '700029',
    isDefault: true,
  },
  {
    id: 'addr-2',
    label: 'Work',
    name: 'Souma Chakraborty',
    phone: '9830124578',
    line1: '4th Floor, Indiranagar 100ft Rd',
    line2: 'Above Third Wave Studio',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
  },
]

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
]

export const BANKS: BankOption[] = [
  { code: 'HDFC', name: 'HDFC Bank', shortName: 'HDFC', popular: true, accent: '#004C8F' },
  { code: 'ICICI', name: 'ICICI Bank', shortName: 'ICICI', popular: true, accent: '#B02A30' },
  { code: 'SBI', name: 'State Bank of India', shortName: 'SBI', popular: true, accent: '#1F4E9E' },
  { code: 'AXIS', name: 'Axis Bank', shortName: 'Axis', popular: true, accent: '#861F41' },
  { code: 'KOTAK', name: 'Kotak Mahindra Bank', shortName: 'Kotak', popular: true, accent: '#E31837' },
  { code: 'IDFC', name: 'IDFC FIRST Bank', shortName: 'IDFC', popular: true, accent: '#9B1B30' },
  { code: 'INDUS', name: 'IndusInd Bank', shortName: 'IndusInd', accent: '#7D1924' },
  { code: 'YES', name: 'Yes Bank', shortName: 'Yes', accent: '#0056A6' },
  { code: 'PNB', name: 'Punjab National Bank', shortName: 'PNB', accent: '#9F1F3E' },
  { code: 'BOB', name: 'Bank of Baroda', shortName: 'BoB', accent: '#F26522' },
  { code: 'CAN', name: 'Canara Bank', shortName: 'Canara', accent: '#0093DD' },
  { code: 'FED', name: 'Federal Bank', shortName: 'Federal', accent: '#0B4B8B' },
  { code: 'RBL', name: 'RBL Bank', shortName: 'RBL', accent: '#233F8C' },
  { code: 'SC', name: 'Standard Chartered', shortName: 'StanC', accent: '#0473EA' },
  { code: 'HSBC', name: 'HSBC India', shortName: 'HSBC', accent: '#DB0011' },
  { code: 'UBI', name: 'Union Bank of India', shortName: 'Union', accent: '#00529C' },
]

export const SAVED_CARDS: SavedCard[] = [
  {
    id: 'saved-visa',
    bank: 'HDFC Bank',
    network: 'Visa',
    last4: '4242',
    expiry: '09/29',
    holderName: 'Souma Chakraborty',
  },
  {
    id: 'saved-rupay',
    bank: 'Axis Bank',
    network: 'RuPay',
    last4: '8188',
    expiry: '04/28',
    holderName: 'Souma Chakraborty',
  },
]

export const DELIVERY_SLOTS: DeliverySlot[] = [
  {
    id: 'morning',
    label: 'Morning window',
    window: '9:00 AM – 1:00 PM',
    etaOffsetDays: 3,
    badge: 'Popular',
  },
  {
    id: 'afternoon',
    label: 'Afternoon window',
    window: '1:00 PM – 5:00 PM',
    etaOffsetDays: 3,
  },
  {
    id: 'evening',
    label: 'Evening window',
    window: '5:00 PM – 9:00 PM',
    etaOffsetDays: 4,
  },
]

import type { Coupon } from '../types/store'

export const COUPONS: Coupon[] = [
  {
    code: 'FIRST150',
    title: 'Flat ₹150 off your first brew',
    description: 'Welcome offer on any coffee beans, drinkware, or brewing gear order above ₹799.',
    type: 'flat',
    value: 150,
    minOrder: 799,
    expiryDate: '2027-03-31',
    terms: [
      'Valid on a minimum bag subtotal of ₹799 (after product discounts).',
      'Applicable once per order and cannot be combined with other offers.',
      'Not redeemable for cash or gift cards.',
    ],
    isActive: true,
  },
  {
    code: 'POUR15',
    title: '15% off, up to ₹300',
    description: 'Extra savings on mid-sized hauls. Ideal when pairing beans with a ceramic dripper.',
    type: 'percent',
    value: 15,
    maxDiscount: 300,
    minOrder: 1200,
    expiryDate: '2027-02-28',
    terms: [
      '15% discount capped at a maximum of ₹300 per order.',
      'Requires a minimum bag value of ₹1,200.',
      'Valid across all categories including Equipment & Drinkware.',
    ],
    isActive: true,
  },
  {
    code: 'BREW200',
    title: 'Flat ₹200 off orders above ₹1,499',
    description: 'Keep your home bar stocked with instant ₹200 off your subtotal.',
    type: 'flat',
    value: 200,
    minOrder: 1499,
    expiryDate: '2027-01-31',
    terms: [
      'Minimum order subtotal of ₹1,499 required.',
      'Applied before free delivery calculation threshold.',
      'Auto-removed if items are lowered below ₹1,499.',
    ],
    isActive: true,
  },
  {
    code: 'WEEKEND10',
    title: '10% off, up to ₹250',
    description: 'Low-minimum perk on single-estate bags, stoneware cups, and studio accessories.',
    type: 'percent',
    value: 10,
    maxDiscount: 250,
    minOrder: 500,
    expiryDate: '2027-04-15',
    terms: [
      '10% off bag subtotal up to a maximum discount of ₹250.',
      'Available on orders starting from ₹500.',
      'Can be applied across all brewing essentials.',
    ],
    isActive: true,
  },
  {
    code: 'CLAY350',
    title: 'Flat ₹350 off studio bundles',
    description: 'Build your pour-over ritual with ₹350 off orders worth ₹2,799 or more.',
    type: 'flat',
    value: 350,
    minOrder: 2799,
    expiryDate: '2027-03-15',
    terms: [
      'Valid on bag subtotals of ₹2,799 and above.',
      'Ideal for combining a grinder or scale with ceramic drinkware.',
      'Limit one coupon code per checkout.',
    ],
    isActive: true,
  },
  {
    code: 'BARISTA500',
    title: 'Flat ₹500 off flagship gear',
    description: 'Upgrade your countertop with ₹500 off when your bag reaches ₹4,500.',
    type: 'flat',
    value: 500,
    minOrder: 4500,
    expiryDate: '2027-05-31',
    terms: [
      'Valid on orders of ₹4,500 or more.',
      'Applies to the Precision Gooseneck Kettle and full home-bar setups.',
      'Reminder: orders ₹5,000+ support UPI, Card & Net Banking (no COD).',
    ],
    isActive: true,
  },
]

/**
 * Expired coupon kept purely to showcase realistic manual-entry error validation.
 */
export const EXPIRED_COUPONS: Coupon[] = [
  {
    code: 'MONSOON25',
    title: 'Flat ₹250 off monsoon harvest',
    description: 'Seasonal offer from our coastal harvest drop.',
    type: 'flat',
    value: 250,
    minOrder: 999,
    expiryDate: '2026-11-30',
    terms: ['Offer ended on 30 Nov 2026.'],
    isActive: false,
  },
]

export type DealType = 'cash' | 'subject_to' | 'seller_finance' | 'novation';
export type ListingStatus = 'active' | 'pending' | 'sold' | 'archived';
export type OfferStatus = 'pending' | 'accepted' | 'rejected';
export type UserRole = 'investor' | 'admin';
export type InvestorType = 'fix-flip' | 'brrrr' | 'rental' | 'long-term' | 'other';
export type FundingType = 'cash' | 'hard_money' | 'private_money' | 'conventional' | 'other';
export type PropertyType = 'single_family' | 'multi_family' | 'condo' | 'townhouse' | 'land' | 'other';
export type SortOption = 'newest' | 'most_viewed' | 'hottest' | 'best_deals';

export type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  avatar_url: string | null;
  investor_type: InvestorType | null;
  created_at: string;
  company_name: string | null;
  deal_type_interests: DealType[];
  preferred_markets: string | null;
  budget_min: number | null;
  budget_max: number | null;
  funding_type: FundingType | null;
  years_experience: number | null;
  deals_closed: number | null;
  has_proof_of_funds: boolean;
  bio: string | null;
};

export type ComparableProperty = {
  address: string;
  city: string;
  state: string;
  price: number;
  sqft: number | null;
  beds: number | null;
  baths: number | null;
  photo_url: string | null;
  latitude: number | null;
  longitude: number | null;
};

export type Listing = {
  id: string;
  address_line: string;
  city: string;
  state: string;
  zip: string | null;
  price: number;
  arv: number | null;
  repair_estimate: number | null;
  deal_types: DealType[];
  description: string | null;
  photos: string[];
  status: ListingStatus;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  beds: number | null;
  baths: number | null;
  sqft: number | null;
  lot_size_acres: number | null;
  year_built: number | null;
  parking_type: string | null;
  property_condition: string | null;
  roof_age: string | null;
  heating_system: string | null;
  heating_age: string | null;
  air_conditioning: string | null;
  foundation_type: string | null;
  foundation_condition: string | null;
  occupancy: string | null;
  latitude: number | null;
  longitude: number | null;
  delist_at: string | null;
  property_type: PropertyType | null;
  view_count: number;
  comps: ComparableProperty[];
  nearby_listings: ComparableProperty[];
};

export type Offer = {
  id: string;
  listing_id: string;
  investor_id: string;
  amount: number;
  message: string | null;
  status: OfferStatus;
  created_at: string;
  updated_at: string;
};

export type Bid = {
  id: string;
  amount: number;
  created_at: string;
  investor_name: string;
  investor_id: string;
};

export type BidSummary = {
  listing_id: string;
  current_bid: number | null;
  bid_count: number;
};

export type Favorite = {
  id: string;
  investor_id: string;
  listing_id: string;
  created_at: string;
};

export type FavoriteCount = {
  listing_id: string;
  favorite_count: number;
};

export const SORT_OPTION_LABELS: Record<SortOption, string> = {
  newest: 'Newest',
  most_viewed: 'Most Viewed',
  hottest: 'Hottest',
  best_deals: 'Best Deals',
};

export const DEAL_TYPE_LABELS: Record<DealType, string> = {
  cash: 'Cash',
  subject_to: 'Subject-To',
  seller_finance: 'Seller Finance',
  novation: 'Novation',
};

export const INVESTOR_TYPE_LABELS: Record<InvestorType, string> = {
  'fix-flip': 'Fix & Flip',
  brrrr: 'BRRRR',
  rental: 'Rental Portfolio',
  'long-term': 'Long-Term Hold',
  other: 'Other / Not sure yet',
};

export const FUNDING_TYPE_LABELS: Record<FundingType, string> = {
  cash: 'Cash Buyer',
  hard_money: 'Hard Money',
  private_money: 'Private Money',
  conventional: 'Conventional Financing',
  other: 'Other',
};

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = {
  single_family: 'Single Family',
  multi_family: 'Multi-Family',
  condo: 'Condo',
  townhouse: 'Townhouse',
  land: 'Land',
  other: 'Other',
};

export type DietaryBadge = 
  | "Chef's Signature"
  | "Vegan"
  | "Vegetarian"
  | "Late-Night Favorite"
  | "Spicy"
  | "Gluten-Free"
  | "Best Seller";

export type MenuCategory = 
  | "all"
  | "signatures"
  | "plant-forward"
  | "breakfast-brunch"
  | "small-bites"
  | "cocktails"
  | "beers-spirits"
  | "non-alcoholic";

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number; // in FCFA
  description: string;
  image: string;
  badges: DietaryBadge[];
  spiceLevel?: 0 | 1 | 2 | 3; // 0 none, 1 mild, 2 hot, 3 flame
  preparationTime?: string;
  isPopular?: boolean;
  calories?: string;
  servingSize?: string;
  customizations?: {
    name: string;
    options: { label: string; extraPrice: number }[];
  }[];
}

export interface CartItem {
  item: MenuItem;
  quantity: number;
  selectedOptions?: Record<string, string>;
  specialInstructions?: string;
}

export type FulfillmentType = "dine-in-preorder" | "takeaway" | "delivery";

export interface PreOrderDetails {
  fulfillmentType: FulfillmentType;
  customerName: string;
  customerPhone: string;
  // Dine-in specifics
  arrivalTime?: string; // e.g. "In 20 mins", "In 35 mins", or custom time
  preferredZone?: string;
  partySize?: number;
  // Delivery specifics
  deliveryNeighborhood?: string;
  deliveryAddress?: string;
  deliveryNote?: string;
  // Payment
  paymentMethod: string;
  orderNotes?: string;
}

export interface TableReservation {
  fullName: string;
  phone: string;
  email?: string;
  date: string;
  time: string;
  guests: number;
  seatingZone: string;
  occasion: string;
  specialRequests?: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  location: string;
  rating: number;
  comment: string;
  highlight: string;
  visitDate: string;
  avatar: string;
  zoneDined?: string;
  verified: boolean;
}

export interface GalleryPhoto {
  id: string;
  title: string;
  category: "all" | "vibes" | "food" | "cocktails" | "mirrors" | "balcony";
  imageUrl: string;
  caption: string;
}

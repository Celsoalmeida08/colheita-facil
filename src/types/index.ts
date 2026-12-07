export type UserRole = "restaurant" | "producer" | "wholesaler" | "admin";

export interface Profile {
  id: string;
  role: UserRole;
  business_name: string;
  document_number: string;
  phone: string;
  city: string;
  neighborhood: string;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  unit: string;
  description?: string;
  image_url?: string;
  created_at: string;
}

export type DealType = "collective_group" | "flash_harvest" | "stock_clearance";
export type DealStatus = "open" | "goal_reached" | "closed" | "delivered";

export interface Deal {
  id: string;
  creator_id: string;
  product_id: string;
  deal_type: DealType;
  unit_price: number;
  original_price?: number;
  min_quantity: number;
  current_quantity: number;
  max_quantity?: number;
  pickup_hub: string;
  expires_at: string;
  status: DealStatus;
  created_at: string;
  // Joins
  product?: Product;
  creator?: Profile;
}

export type OrderStatus = "pending" | "confirmed" | "in_preparation" | "ready" | "delivered" | "cancelled";

export interface Order {
  id: string;
  deal_id: string;
  buyer_id: string;
  quantity: number;
  total_price: number;
  status: OrderStatus;
  created_at: string;
  // Joins
  deal?: Deal;
  buyer?: Profile;
}

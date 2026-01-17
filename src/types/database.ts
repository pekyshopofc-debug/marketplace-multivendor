export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type UserRole = 'admin' | 'seller' | 'customer'
export type StoreStatus = 'pending_approval' | 'active' | 'suspended' | 'archived' | 'rejected'
export type SubscriptionStatus = 'trial' | 'active' | 'past_due' | 'canceled' | 'expired'
export type PlanPeriod = 'monthly' | 'quarterly' | 'semiannual' | 'annual'
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'canceled' | 'refunded'
export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'
export type ProductStatus = 'draft' | 'published' | 'archived'

export interface User {
  id: string
  role: UserRole
  full_name: string
  cpf_cnpj?: string
  phone?: string
  avatar_url?: string
  created_at: string
  updated_at: string
}

export interface Store {
  id: string
  owner_id: string
  name: string
  slug: string
  description?: string
  logo_url?: string
  banner_url?: string
  email?: string
  phone?: string
  website?: string
  address_street?: string
  address_number?: string
  address_complement?: string
  address_neighborhood?: string
  address_city?: string
  address_state?: string
  address_zipcode?: string
  address_country?: string
  return_policy?: string
  shipping_policy?: string
  status: StoreStatus
  approved_at?: string
  approved_by?: string
  rejection_reason?: string
  rating: number
  total_reviews: number
  total_sales: number
  custom_domain?: string
  custom_css?: string
  created_at: string
  updated_at: string
}

export interface Plan {
  id: string
  name: string
  slug: string
  description?: string
  product_limit: number
  image_per_product_limit: number
  has_featured_products: boolean
  has_priority_support: boolean
  can_have_team_members: boolean
  can_customize_domain: boolean
  monthly_price: number
  quarterly_price?: number
  semiannual_price?: number
  annual_price?: number
  quarterly_discount: number
  semiannual_discount: number
  annual_discount: number
  is_active: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface Subscription {
  id: string
  store_id: string
  plan_id: string
  status: SubscriptionStatus
  period: PlanPeriod
  started_at: string
  current_period_start: string
  current_period_end: string
  trial_ends_at?: string
  canceled_at?: string
  amount: number
  stripe_subscription_id?: string
  mercadopago_subscription_id?: string
  voucher_id?: string
  auto_renew: boolean
  created_at: string
  updated_at: string
}

export interface Voucher {
  id: string
  code: string
  description?: string
  trial_days: number
  max_uses?: number
  current_uses: number
  valid_from: string
  valid_until?: string
  is_active: boolean
  created_by?: string
  created_at: string
  updated_at: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description?: string
  icon?: string
  image_url?: string
  parent_id?: string
  is_active: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface Product {
  id: string
  store_id: string
  category_id?: string
  title: string
  slug: string
  description?: string
  short_description?: string
  price: number
  compare_at_price?: number
  cost_price?: number
  sku?: string
  barcode?: string
  stock_quantity: number
  track_inventory: boolean
  allow_backorder: boolean
  weight_kg?: number
  length_cm?: number
  width_cm?: number
  height_cm?: number
  meta_title?: string
  meta_description?: string
  meta_keywords?: string
  status: ProductStatus
  is_featured: boolean
  views: number
  sales: number
  rating: number
  total_reviews: number
  published_at?: string
  created_at: string
  updated_at: string
}

export interface Order {
  id: string
  order_number: string
  customer_id: string
  store_id: string
  status: OrderStatus
  payment_status: PaymentStatus
  subtotal: number
  shipping_cost: number
  discount_amount: number
  total: number
  shipping_name: string
  shipping_phone?: string
  shipping_street: string
  shipping_number: string
  shipping_complement?: string
  shipping_neighborhood: string
  shipping_city: string
  shipping_state: string
  shipping_zipcode: string
  shipping_country: string
  tracking_code?: string
  shipping_carrier?: string
  customer_note?: string
  seller_note?: string
  confirmed_at?: string
  shipped_at?: string
  delivered_at?: string
  canceled_at?: string
  cancellation_reason?: string
  created_at: string
  updated_at: string
}

export interface User {
  id: string;
  email: string;
  name?: string | null;
  role: string; // "CUSTOMER" | "ADMIN"
  createdAt: Date;
}

export interface Address {
  id: string;
  userId: string;
  line1: string;
  line2?: string | null;
  city: string;
  postcode: string;
  isDefault: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  image?: string | null;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  comparePrice?: number | null;
  images: string; // Comma-separated list of image URLs
  categoryId: string;
  category?: Category;
  stock: number;
  unit: string;
  isOrganic: boolean;
  badges: string; // Comma-separated list of badges
  createdAt: Date;
}

export interface CartItem {
  id: string;
  cartId: string;
  productId: string;
  product: Product;
  quantity: number;
}

export interface Cart {
  id: string;
  userId?: string | null;
  items: CartItem[];
  updatedAt: Date;
}

export interface Review {
  id: string;
  userId: string;
  user?: {
    id: string;
    name: string | null;
    email: string;
  };
  productId: string;
  rating: number;
  comment: string;
  createdAt: Date;
}

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  product: Product;
  quantity: number;
  priceAtPurchase: number;
}

export interface Order {
  id: string;
  userId?: string | null;
  status: string; // "PENDING" | "CONFIRMED" | "SHIPPED" | "DELIVERED"
  items: OrderItem[];
  total: number;
  deliverySlot: string;
  address: string;
  stripePaymentId?: string | null;
  createdAt: Date;
}

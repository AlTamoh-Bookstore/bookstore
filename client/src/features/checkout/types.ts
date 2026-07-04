import type { CurrencyCode } from '@/lib/currency';

export interface OrderItem {
  id: number;
  bookId: number;
  title: string;
  category: string;
  qty: number;
  price: number;
}

export interface Order {
  id: string;
  name: string;
  phone: string;
  city: string;
  address: string;
  subtotal: number;
  shipping: number;
  total: number;
  currency: CurrencyCode;
  status: string;
  paymentProvider: string | null;
  paymentStatus: string;
  createdAt: string;
  items: OrderItem[];
}

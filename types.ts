
export type StoreType = 'sweets' | 'accessories';

export interface Store {
  id: string;
  name: string;
  type: StoreType;
  logo: string;
  whatsapp: string;
  email: string;
  instagram: string;
  default_message: string;
  primary_color: string;
  secondary_color: string;
}

export interface Category {
  id: string;
  store_id: string;
  name: string;
}

export interface Product {
  id: string;
  store_id: string;
  category_id: string;
  name: string;
  price: number;
  image: string;
  images?: string[];
  description: string;
  is_available: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface AppData {
  stores: Store[];
  categories: Category[];
  products: Product[];
  adminEmail?: string;
  adminPassword?: string;
}

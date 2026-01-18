
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { AppData, Store, Category, Product, CartItem } from '../types';
import { supabase } from '../supabase';

interface AppContextType {
  data: AppData;
  activeStore: Store | null;
  setActiveStore: (store: Store | null) => void;
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  refreshData: () => Promise<void>;
  isLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<AppData>({
    stores: [],
    categories: [],
    products: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [activeStore, setActiveStore] = useState<Store | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);

  const refreshData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [
        { data: stores },
        { data: categories },
        { data: products }
      ] = await Promise.all([
        supabase.from('stores').select('*').order('name'),
        supabase.from('categories').select('*').order('name'),
        supabase.from('products').select('*').order('name')
      ]);

      setData({
        stores: (stores as Store[]) || [],
        categories: (categories as Category[]) || [],
        products: (products as Product[]) || []
      });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Sync activeStore if it exists in data
  useEffect(() => {
    if (activeStore) {
      const updated = data.stores.find(s => s.id === activeStore.id);
      if (updated && JSON.stringify(updated) !== JSON.stringify(activeStore)) {
        setActiveStore(updated);
      }
    }
  }, [data.stores, activeStore]);

  const addToCart = useCallback((product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev => prev.map(item =>
      item.product.id === productId ? { ...item, quantity } : item
    ));
  }, [removeFromCart]);

  const clearCart = useCallback(() => setCart([]), []);

  return (
    <AppContext.Provider value={{
      data, activeStore, setActiveStore, cart, addToCart, removeFromCart, updateCartQuantity, clearCart,
      refreshData, isLoading
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used within AppProvider");
  return context;
};

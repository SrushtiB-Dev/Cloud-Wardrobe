import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { useAuth } from './AuthContext';

const ShopContext = createContext(null);

const EMPTY_CART_SUMMARY = {
  totalRentalCharges: 0,
  totalSecurityDeposit: 0,
  totalDeliveryCharges: 0,
  estimatedTotalPayable: 0,
  isConfirmedBooking: false,
};

export function ShopProvider({ children }) {
  const { isAuthenticated, isCustomer } = useAuth();

  const [wishlistItems, setWishlistItems] = useState([]);
  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState(EMPTY_CART_SUMMARY);
  const [loadingWishlist, setLoadingWishlist] = useState(false);
  const [loadingCart, setLoadingCart] = useState(false);

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated || !isCustomer) {
      setWishlistItems([]);
      return;
    }
    setLoadingWishlist(true);
    try {
      const { data } = await api.get('/wishlist');
      setWishlistItems(data.items || []);
    } catch {
      setWishlistItems([]);
    } finally {
      setLoadingWishlist(false);
    }
  }, [isAuthenticated, isCustomer]);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated || !isCustomer) {
      setCartItems([]);
      setCartSummary(EMPTY_CART_SUMMARY);
      return;
    }
    setLoadingCart(true);
    try {
      const { data } = await api.get('/cart');
      setCartItems(data.items || []);
      setCartSummary(data.summary || EMPTY_CART_SUMMARY);
    } catch {
      setCartItems([]);
      setCartSummary(EMPTY_CART_SUMMARY);
    } finally {
      setLoadingCart(false);
    }
  }, [isAuthenticated, isCustomer]);

  useEffect(() => {
    fetchWishlist();
    fetchCart();
  }, [fetchWishlist, fetchCart]);

  const isInWishlist = useCallback(
    (productId) => wishlistItems.some((item) => item.productId === productId),
    [wishlistItems]
  );

  const toggleWishlist = async (productId) => {
    if (isInWishlist(productId)) {
      const { data } = await api.delete(`/wishlist/${encodeURIComponent(productId)}`);
      setWishlistItems(data.items || []);
      return { wishlisted: false };
    }
    const { data } = await api.post('/wishlist', { productId });
    setWishlistItems(data.items || []);
    return { wishlisted: true };
  };

  const removeFromWishlist = async (productId) => {
    const { data } = await api.delete(`/wishlist/${encodeURIComponent(productId)}`);
    setWishlistItems(data.items || []);
  };

  const addToCart = async ({ productId, startDate, endDate }) => {
    const { data } = await api.post('/cart', { productId, startDate, endDate });
    setCartItems(data.items || []);
    setCartSummary(data.summary || EMPTY_CART_SUMMARY);
    return data;
  };

  const updateCartDates = async ({ productId, startDate, endDate }) => {
    const { data } = await api.patch(`/cart/${encodeURIComponent(productId)}`, {
      startDate,
      endDate,
    });
    setCartItems(data.items || []);
    setCartSummary(data.summary || EMPTY_CART_SUMMARY);
    return data;
  };

  const removeFromCart = async (productId) => {
    const { data } = await api.delete(`/cart/${encodeURIComponent(productId)}`);
    setCartItems(data.items || []);
    setCartSummary(data.summary || EMPTY_CART_SUMMARY);
    return data;
  };

  const value = {
    wishlistItems,
    wishlistCount: wishlistItems.length,
    loadingWishlist,
    isInWishlist,
    toggleWishlist,
    removeFromWishlist,
    refreshWishlist: fetchWishlist,
    cartItems,
    cartCount: cartItems.length,
    cartSummary,
    loadingCart,
    addToCart,
    updateCartDates,
    removeFromCart,
    refreshCart: fetchCart,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const ctx = useContext(ShopContext);
  if (!ctx) {
    throw new Error('useShop must be used within a ShopProvider');
  }
  return ctx;
}

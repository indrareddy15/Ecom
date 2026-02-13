import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';

const CartContext = createContext();

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [] });
  const [wishlist, setWishlist] = useState({ product_ids: [] });
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
      fetchWishlist();
    }
  }, [isAuthenticated]);

  const getAuthHeaders = () => ({
    Authorization: `Bearer ${localStorage.getItem('access_token')}`
  });

  const fetchCart = async () => {
    try {
      const response = await axios.get(`${API_URL}/cart`, {
        headers: getAuthHeaders()
      });
      setCart(response.data);
    } catch (error) {
      console.error('Failed to fetch cart:', error);
    }
  };

  const addToCart = async (product_id, quantity = 1) => {
    try {
      const response = await axios.post(
        `${API_URL}/cart`,
        { product_id, quantity },
        { headers: getAuthHeaders() }
      );
      setCart(response.data);
      return response.data;
    } catch (error) {
      throw error;
    }
  };

  const updateCartItem = async (product_id, quantity) => {
    try {
      const response = await axios.put(
        `${API_URL}/cart/${product_id}`,
        { quantity },
        { headers: getAuthHeaders() }
      );
      setCart(response.data);
    } catch (error) {
      throw error;
    }
  };

  const removeFromCart = async (product_id) => {
    try {
      const response = await axios.delete(`${API_URL}/cart/${product_id}`, {
        headers: getAuthHeaders()
      });
      setCart(response.data);
    } catch (error) {
      throw error;
    }
  };

  const clearCart = async () => {
    try {
      await axios.delete(`${API_URL}/cart`, {
        headers: getAuthHeaders()
      });
      setCart({ items: [] });
    } catch (error) {
      throw error;
    }
  };

  const fetchWishlist = async () => {
    try {
      const response = await axios.get(`${API_URL}/wishlist`, {
        headers: getAuthHeaders()
      });
      setWishlist(response.data);
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
    }
  };

  const addToWishlist = async (product_id) => {
    try {
      const response = await axios.post(
        `${API_URL}/wishlist/${product_id}`,
        {},
        { headers: getAuthHeaders() }
      );
      setWishlist(response.data);
    } catch (error) {
      throw error;
    }
  };

  const removeFromWishlist = async (product_id) => {
    try {
      const response = await axios.delete(`${API_URL}/wishlist/${product_id}`, {
        headers: getAuthHeaders()
      });
      setWishlist(response.data);
    } catch (error) {
      throw error;
    }
  };

  const cartTotal = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        addToWishlist,
        removeFromWishlist,
        cartTotal,
        cartCount,
        fetchCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

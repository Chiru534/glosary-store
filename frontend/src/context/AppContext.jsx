import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api';

const AppContext = createContext();

export function AppProvider({ children }) {
  // Auth state
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token'));

  // Cart state
  const [cart, setCart] = useState([]);
  const [isLoadingCart, setIsLoadingCart] = useState(false);

  // Load initial cart (from backend if logged in, otherwise from localStorage)
  useEffect(() => {
    async function loadCart() {
      if (token && user) {
        setIsLoadingCart(true);
        try {
          // First, sync any local cart items to the database
          const savedLocalCart = localStorage.getItem('cart');
          const localCartParsed = savedLocalCart ? JSON.parse(savedLocalCart) : [];
          if (localCartParsed.length > 0) {
            const syncPayload = localCartParsed.map(item => ({
              productId: item.product.id,
              quantity: item.quantity
            }));
            const syncedCart = await api.syncCart(syncPayload);
            // After sync, clear local storage cart so it doesn't keep syncing
            localStorage.removeItem('cart');
            setCart(syncedCart.map(item => ({ product: item.product, quantity: item.quantity })));
          } else {
            const dbCart = await api.getCart();
            setCart(dbCart.map(item => ({ product: item.product, quantity: item.quantity })));
          }
        } catch (err) {
          console.error("Error loading cart from database:", err);
        } finally {
          setIsLoadingCart(false);
        }
      } else {
        const savedCart = localStorage.getItem('cart');
        setCart(savedCart ? JSON.parse(savedCart) : []);
      }
    }
    loadCart();
  }, [token, user]);

  // Auth helper methods
  const loginUser = (userData, jwtToken) => {
    setUser(userData);
    setToken(jwtToken);
    localStorage.setItem('user', JSON.stringify(userData));
    localStorage.setItem('token', jwtToken);
  };

  const logoutUser = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('cart');
    setCart([]);
  };

  // Cart helper methods
  const addToCart = async (product, quantity = 1) => {
    if (token && user) {
      try {
        const existingItem = cart.find((item) => item.product.id === product.id);
        const newQty = existingItem ? Math.min(existingItem.quantity + quantity, product.stockQuantity) : Math.min(quantity, product.stockQuantity);
        await api.addToCart(product.id, newQty);
        setCart((prevCart) => {
          const exists = prevCart.find((item) => item.product.id === product.id);
          if (exists) {
            return prevCart.map((item) =>
              item.product.id === product.id ? { ...item, quantity: newQty } : item
            );
          }
          return [...prevCart, { product, quantity: newQty }];
        });
      } catch (err) {
        console.error("Error adding to database cart:", err);
      }
    } else {
      // Local cart
      setCart((prevCart) => {
        const existingItem = prevCart.find((item) => item.product.id === product.id);
        const newQty = existingItem ? Math.min(existingItem.quantity + quantity, product.stockQuantity) : Math.min(quantity, product.stockQuantity);
        const updated = existingItem
          ? prevCart.map((item) => item.product.id === product.id ? { ...item, quantity: newQty } : item)
          : [...prevCart, { product, quantity: newQty }];
        localStorage.setItem('cart', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const updateCartQuantity = async (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    if (token && user) {
      try {
        await api.addToCart(productId, quantity);
        setCart((prevCart) =>
          prevCart.map((item) =>
            item.product.id === productId ? { ...item, quantity } : item
          )
        );
      } catch (err) {
        console.error("Error updating database cart:", err);
      }
    } else {
      setCart((prevCart) => {
        const updated = prevCart.map((item) =>
          item.product.id === productId ? { ...item, quantity } : item
        );
        localStorage.setItem('cart', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const removeFromCart = async (productId) => {
    if (token && user) {
      try {
        await api.removeFromCart(productId);
        setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
      } catch (err) {
        console.error("Error removing from database cart:", err);
      }
    } else {
      setCart((prevCart) => {
        const updated = prevCart.filter((item) => item.product.id !== productId);
        localStorage.setItem('cart', JSON.stringify(updated));
        return updated;
      });
    }
  };

  const clearCart = async () => {
    if (token && user) {
      try {
        await api.clearCart();
        setCart([]);
      } catch (err) {
        console.error("Error clearing database cart:", err);
      }
    } else {
      setCart([]);
      localStorage.removeItem('cart');
    }
  };

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  
  const cartTotal = cart.reduce((total, item) => {
    let itemPrice = Number(item.product.price);
    if (item.product.bulkDiscount && item.quantity >= 2) {
      itemPrice = Number((itemPrice * 0.95).toFixed(2));
    }
    return total + itemPrice * item.quantity;
  }, 0);

  const cartTotalWeight = cart.reduce((total, item) => {
    return total + Number(item.product.unitSize) * item.quantity;
  }, 0);

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        loginUser,
        logoutUser,
        cart,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
        cartTotalWeight,
        isLoadingCart,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

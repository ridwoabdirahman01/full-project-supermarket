import { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  // ─── Cart Items ───────────────────────────────────────────────────────────
  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem('supermarket_cart');
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  // ─── Selected Customer (optional, set from CheckoutModal) ─────────────────
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  // Persist cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('supermarket_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  // ─── Add item to cart ─────────────────────────────────────────────────────
  const addToCart = (product, quantity = 1) => {
    if (product.quantity <= 0) {
      toast.error(`"${product.name}" is out of stock!`);
      return;
    }

    setCartItems((prevItems) => {
      const existingIndex = prevItems.findIndex(
        (item) => item.product.id === product.id
      );

      if (existingIndex > -1) {
        const currentQty = prevItems[existingIndex].quantity;
        const newQty = currentQty + quantity;

        if (newQty > product.quantity) {
          toast.error(
            `Cannot add more than available stock (${product.quantity})`
          );
          return prevItems;
        }

        const updated = [...prevItems];
        updated[existingIndex] = {
          ...updated[existingIndex],
          quantity: newQty,
          subtotal: Math.round(newQty * product.price * 100) / 100,
        };
        toast.success(`Updated "${product.name}" quantity to ${newQty}`);
        return updated;
      } else {
        if (quantity > product.quantity) {
          toast.error(
            `Cannot add more than available stock (${product.quantity})`
          );
          return prevItems;
        }

        toast.success(`Added "${product.name}" to cart`);
        return [
          ...prevItems,
          {
            product,
            quantity,
            unitPrice: product.price,
            subtotal: Math.round(quantity * product.price * 100) / 100,
          },
        ];
      }
    });
  };

  // ─── Update specific item quantity ────────────────────────────────────────
  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems((prevItems) =>
      prevItems.map((item) => {
        if (item.product.id === productId) {
          if (quantity > item.product.quantity) {
            toast.error(
              `Stock limit reached! Max available: ${item.product.quantity}`
            );
            return item;
          }
          return {
            ...item,
            quantity,
            subtotal: Math.round(quantity * item.unitPrice * 100) / 100,
          };
        }
        return item;
      })
    );
  };

  // ─── Remove single item ───────────────────────────────────────────────────
  const removeFromCart = (productId) => {
    setCartItems((prevItems) => {
      const filtered = prevItems.filter(
        (item) => item.product.id !== productId
      );
      toast.success('Item removed from cart');
      return filtered;
    });
  };

  // ─── Clear entire cart ────────────────────────────────────────────────────
  const clearCart = () => {
    setCartItems([]);
    setSelectedCustomer(null);
    localStorage.removeItem('supermarket_cart');
  };

  // ─── Computed totals ──────────────────────────────────────────────────────
  const cartTotal = cartItems.reduce((acc, item) => acc + item.subtotal, 0);
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartTotal: Math.round(cartTotal * 100) / 100,
        cartCount,
        selectedCustomer,
        setSelectedCustomer,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

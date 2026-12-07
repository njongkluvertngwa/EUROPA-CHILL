"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { CartItem, FulfillmentType, MenuItem } from "@/types";

interface CartContextType {
  items: CartItem[];
  addItem: (item: MenuItem, quantity?: number, selectedOptions?: Record<string, string>, specialInstructions?: string) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  subtotal: number;
  totalItems: number;
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  isReservationOpen: boolean;
  setIsReservationOpen: (open: boolean) => void;
  isRingSmileOpen: boolean;
  setIsRingSmileOpen: (open: boolean) => void;
  selectedZoneForBooking: string;
  setSelectedZoneForBooking: (zoneId: string) => void;
  openReservationWithZone: (zoneId?: string) => void;
  fulfillmentType: FulfillmentType;
  setFulfillmentType: (type: FulfillmentType) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "europa_chill_cart_v1";

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isReservationOpen, setIsReservationOpen] = useState(false);
  const [isRingSmileOpen, setIsRingSmileOpen] = useState(false);
  const [selectedZoneForBooking, setSelectedZoneForBooking] = useState("mirror-lounge");
  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>("dine-in-preorder");

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore localStorage errors
    }
  }, [items]);

  const addItem = (
    item: MenuItem,
    quantity = 1,
    selectedOptions?: Record<string, string>,
    specialInstructions?: string
  ) => {
    setItems((prev) => {
      // Check if same item with same options exists
      const existingIndex = prev.findIndex(
        (ci) =>
          ci.item.id === item.id &&
          JSON.stringify(ci.selectedOptions || {}) === JSON.stringify(selectedOptions || {})
      );

      if (existingIndex > -1) {
        const next = [...prev];
        next[existingIndex].quantity += quantity;
        if (specialInstructions) {
          next[existingIndex].specialInstructions = specialInstructions;
        }
        return next;
      }

      return [
        ...prev,
        {
          item,
          quantity,
          selectedOptions,
          specialInstructions,
        },
      ];
    });

    // Auto open drawer to provide immediate feedback
    setIsDrawerOpen(true);
  };

  const removeItem = (itemId: string) => {
    setItems((prev) => prev.filter((ci) => ci.item.id !== itemId));
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(itemId);
      return;
    }
    setItems((prev) =>
      prev.map((ci) => (ci.item.id === itemId ? { ...ci, quantity } : ci))
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const openReservationWithZone = (zoneId?: string) => {
    if (zoneId) {
      setSelectedZoneForBooking(zoneId);
    }
    setIsReservationOpen(true);
  };

  const subtotal = items.reduce((acc, ci) => {
    // calculate base price + any extra price from customizations
    let unitPrice = ci.item.price;
    if (ci.selectedOptions && ci.item.customizations) {
      Object.entries(ci.selectedOptions).forEach(([custName, optLabel]) => {
        const custGroup = ci.item.customizations?.find((c) => c.name === custName);
        const opt = custGroup?.options.find((o) => o.label === optLabel);
        if (opt?.extraPrice) {
          unitPrice += opt.extraPrice;
        }
      });
    }
    return acc + unitPrice * ci.quantity;
  }, 0);

  const totalItems = items.reduce((acc, ci) => acc + ci.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        subtotal,
        totalItems,
        isDrawerOpen,
        setIsDrawerOpen,
        isReservationOpen,
        setIsReservationOpen,
        isRingSmileOpen,
        setIsRingSmileOpen,
        selectedZoneForBooking,
        setSelectedZoneForBooking,
        openReservationWithZone,
        fulfillmentType,
        setFulfillmentType,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};

"use client";

import React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useCart } from "@/hooks/useCart";
import { XIcon, PlusIcon, MinusIcon, TrashIcon, ShoppingTrolleyIcon } from "../layout/Icons";

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { data: session } = useSession();
  const isAuthenticated = !!session;

  const {
    items,
    updateQuantity,
    removeItem,
    clearCart,
    getCartSubtotal,
    getCartCount,
    getDeliveryFee,
    loading,
  } = useCart();

  const subtotal = getCartSubtotal();
  const deliveryFee = getDeliveryFee();
  const total = subtotal + deliveryFee;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50 transition-opacity backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full transform transition-transform duration-300 animate-slideOver">
          {/* Header */}
          <div className="px-6 py-5 border-b border-gray-100 flex items-center justify-between bg-[#007A33] text-white">
            <div className="flex items-center space-x-2">
              <ShoppingTrolleyIcon className="w-6 h-6 text-[#FFCD00]" />
              <h2 className="text-lg font-bold">Your Trolley ({getCartCount()} items)</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-green-700 text-white transition-colors"
            >
              <XIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {loading ? (
              <div className="flex flex-col items-center justify-center h-48 space-y-3">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#007A33]" />
                <p className="text-sm text-gray-500">Updating trolley...</p>
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4 py-12">
                <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
                  <ShoppingTrolleyIcon className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-800">Your trolley is empty</h3>
                  <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
                    Looks like you haven't added anything to your trolley yet. Start browsing to find great deals!
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 bg-[#007A33] hover:bg-[#005e26] text-white text-sm font-bold rounded-full transition-colors shadow-sm"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((item) => {
                  const productImages = item.product.images.split(",");
                  const firstImage = productImages[0] || "https://picsum.photos/200";

                  return (
                    <div
                      key={item.productId}
                      className="flex items-center space-x-4 p-3 rounded-xl border border-gray-100 hover:border-gray-200 transition-colors shadow-sm bg-white"
                    >
                      {/* Product Image */}
                      <div className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden border border-gray-100">
                        <img
                          src={firstImage}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Info & Quantity controls */}
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-bold text-gray-800 truncate" title={item.product.name}>
                          {item.product.name}
                        </h4>
                        <p className="text-xs text-gray-500 mb-2">{item.product.unit}</p>

                        <div className="flex items-center justify-between">
                          {/* Quantity Selector */}
                          <div className="flex items-center border border-gray-200 rounded-full py-1 px-2.5 bg-gray-50 space-x-2">
                            <button
                              onClick={() =>
                                updateQuantity(item.productId, item.quantity - 1, isAuthenticated)
                              }
                              className="p-0.5 rounded-full hover:bg-gray-200 text-gray-600 transition-colors"
                            >
                              <MinusIcon className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold text-gray-800 w-5 text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                updateQuantity(item.productId, item.quantity + 1, isAuthenticated)
                              }
                              className="p-0.5 rounded-full hover:bg-gray-200 text-gray-600 transition-colors"
                            >
                              <PlusIcon className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Price details */}
                          <div className="text-right">
                            <span className="text-sm font-black text-gray-800">
                              £{(item.product.price * item.quantity).toFixed(2)}
                            </span>
                            {item.quantity > 1 && (
                              <p className="text-[10px] text-gray-400">
                                £{item.product.price.toFixed(2)} each
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeItem(item.productId, isAuthenticated)}
                        className="p-1.5 text-gray-400 hover:text-red-500 rounded-full hover:bg-red-50 transition-colors shrink-0"
                        title="Remove item"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}

                {/* Clear Cart option */}
                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => {
                      if (confirm("Are you sure you want to clear your trolley?")) {
                        clearCart(isAuthenticated);
                      }
                    }}
                    className="text-xs font-semibold text-red-500 hover:text-red-700 flex items-center space-x-1"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                    <span>Clear trolley</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer summary */}
          {items.length > 0 && (
            <div className="border-t border-gray-100 p-6 bg-gray-50 space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-semibold text-gray-800">£{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Estimated Delivery</span>
                  {deliveryFee === 0 ? (
                    <span className="font-bold text-[#007A33] uppercase">Free</span>
                  ) : (
                    <span className="font-semibold text-gray-800">£{deliveryFee.toFixed(2)}</span>
                  )}
                </div>
                {deliveryFee > 0 && (
                  <p className="text-[10px] text-gray-500 italic text-right">
                    Spend £{(40 - subtotal).toFixed(2)} more to get free delivery!
                  </p>
                )}
                <div className="flex justify-between text-base font-extrabold text-gray-800 border-t border-gray-200 pt-2.5">
                  <span>Estimated Total</span>
                  <span>£{total.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout Button */}
              <div className="pt-2">
                <Link
                  href="/checkout"
                  onClick={onClose}
                  className="w-full bg-[#007A33] hover:bg-[#005e26] text-white text-center font-extrabold py-3.5 rounded-full block transition-colors shadow-md text-sm scale-100 active:scale-95"
                >
                  Proceed to Checkout
                </Link>
                <button
                  onClick={onClose}
                  className="w-full text-center text-xs font-bold text-[#007A33] hover:underline mt-3"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

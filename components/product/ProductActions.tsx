"use client";

import React from "react";
import { useSession } from "next-auth/react";
import { Product } from "@/types";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { HeartIcon, PlusIcon, MinusIcon } from "../layout/Icons";

interface ProductActionsProps {
  product: Product;
}

export default function ProductActions({ product }: ProductActionsProps) {
  const { data: session } = useSession();
  const isAuthenticated = !!session;

  const { items, addItem, updateQuantity } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const cartItem = items.find((item) => item.productId === product.id);
  const isSaved = isInWishlist(product.id);

  const handleAdd = () => {
    addItem(product, 1, isAuthenticated);
  };

  const handleDecrease = () => {
    if (cartItem) {
      updateQuantity(product.id, cartItem.quantity - 1, isAuthenticated);
    }
  };

  const handleIncrease = () => {
    if (cartItem) {
      updateQuantity(product.id, cartItem.quantity + 1, isAuthenticated);
    }
  };

  return (
    <div className="space-y-4 pt-4 border-t border-gray-100">
      {/* Stock warning */}
      {product.stock <= 0 ? (
        <span className="inline-block bg-red-50 text-red-700 text-xs font-bold px-3 py-1 rounded-lg border border-red-100">
          Out of Stock
        </span>
      ) : product.stock <= 5 ? (
        <span className="inline-block bg-orange-50 text-orange-700 text-xs font-bold px-3 py-1 rounded-lg border border-orange-100 animate-pulse">
          Only {product.stock} left in stock - order soon!
        </span>
      ) : (
        <span className="inline-block bg-green-50 text-green-700 text-xs font-bold px-3 py-1 rounded-lg border border-green-100">
          In Stock ({product.stock} available)
        </span>
      )}

      {/* Button controls */}
      <div className="flex items-center space-x-4">
        {cartItem ? (
          <div className="flex items-center justify-between border-2 border-[#007A33] bg-[#eefcf3] rounded-full py-2 px-5 w-44 shadow-sm">
            <button
              onClick={handleDecrease}
              className="p-1 rounded-full bg-white hover:bg-gray-100 text-[#007A33] border border-gray-200 transition-colors shadow-sm"
              title="Decrease quantity"
            >
              <MinusIcon className="w-4 h-4" />
            </button>
            <span className="text-base font-black text-[#007A33] w-10 text-center">
              {cartItem.quantity}
            </span>
            <button
              onClick={handleIncrease}
              disabled={product.stock <= cartItem.quantity}
              className="p-1 rounded-full bg-white hover:bg-gray-100 text-[#007A33] border border-gray-200 transition-colors shadow-sm disabled:opacity-50"
              title="Increase quantity"
            >
              <PlusIcon className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={handleAdd}
            disabled={product.stock <= 0}
            className="flex-1 max-w-xs bg-[#007A33] hover:bg-[#005e26] text-white text-sm font-extrabold py-3.5 px-6 rounded-full transition-all shadow-md flex items-center justify-center space-x-2 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transform scale-100 active:scale-95"
          >
            <span>{product.stock <= 0 ? "Out of Stock" : "Add to Trolley"}</span>
          </button>
        )}

        {/* Wishlist toggle button */}
        <button
          onClick={() => toggleWishlist(product)}
          className={`p-3 rounded-full border border-gray-200 hover:border-red-200 text-gray-400 hover:text-red-500 transition-all shadow-sm bg-white hover:bg-red-50 ${
            isSaved ? "border-red-200 text-red-500 bg-red-50" : ""
          }`}
          title={isSaved ? "Remove from Saved Items" : "Save for Later"}
        >
          <HeartIcon className={`w-6 h-6 ${isSaved ? "fill-red-500 text-red-500" : ""}`} />
        </button>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Product } from "@/types";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { HeartIcon, PlusIcon, MinusIcon, StarIcon } from "../layout/Icons";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { data: session } = useSession();
  const isAuthenticated = !!session;

  const { items, addItem, updateQuantity } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  // Find item in cart to determine state
  const cartItem = items.find((item) => item.productId === product.id);
  const isSaved = isInWishlist(product.id);

  // Extract images
  const productImages = product.images.split(",");
  const firstImage = productImages[0] || "https://picsum.photos/300/300";

  // Parse badges
  const badgesList = product.badges ? product.badges.split(",").filter(Boolean) : [];

  // Calculate pricing breakdown
  const hasRollback = !!product.comparePrice && product.comparePrice > product.price;
  const savings = hasRollback ? product.comparePrice! - product.price : 0;

  // Custom rating calculation fallback (typically passed down if included in query)
  const averageRating = (product as any).averageRating || 0;
  const reviewCount = (product as any).reviewCount || 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product, 1, isAuthenticated);
  };

  const handleDecrease = (e: React.MouseEvent) => {
    e.preventDefault();
    if (cartItem) {
      updateQuantity(product.id, cartItem.quantity - 1, isAuthenticated);
    }
  };

  const handleIncrease = (e: React.MouseEvent) => {
    e.preventDefault();
    if (cartItem) {
      updateQuantity(product.id, cartItem.quantity + 1, isAuthenticated);
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-gray-100 hover:border-gray-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full relative overflow-hidden">
      {/* Badges on Top Left */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5 items-start">
        {product.isOrganic && (
          <span className="bg-[#007A33] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
            Organic
          </span>
        )}
        {badgesList.map((badge, idx) => {
          let badgeStyles = "bg-gray-100 text-gray-800";
          if (badge.toLowerCase() === "rollback") {
            badgeStyles = "bg-red-600 text-white font-black animate-pulse";
          } else if (badge.toLowerCase() === "new") {
            badgeStyles = "bg-blue-600 text-white";
          } else if (badge.toLowerCase() === "low stock") {
            badgeStyles = "bg-orange-500 text-white";
          }

          return (
            <span
              key={idx}
              className={`${badgeStyles} text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider`}
            >
              {badge}
            </span>
          );
        })}
      </div>

      {/* Wishlist Heart Icon Top Right */}
      <button
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist(product);
        }}
        className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-white bg-opacity-80 hover:bg-opacity-100 shadow-sm hover:shadow text-gray-400 hover:text-red-500 transition-all"
        title={isSaved ? "Remove from list" : "Save for later"}
      >
        <HeartIcon className={`w-5 h-5 ${isSaved ? "fill-red-500 text-red-500" : ""}`} />
      </button>

      {/* Product Image Link */}
      <Link href={`/products/${product.id}`} className="block relative pt-[100%] overflow-hidden bg-gray-50">
        <img
          src={firstImage}
          alt={product.name}
          className="absolute inset-0 w-full h-full object-contain p-4 group-hover:scale-105 transition-transform duration-300"
        />
      </Link>

      {/* Card Body */}
      <div className="p-4 flex flex-col flex-grow">
        {/* Rating Row */}
        <div className="flex items-center space-x-1 mb-1.5">
          {reviewCount > 0 ? (
            <>
              <div className="flex items-center text-amber-400">
                <StarIcon className="w-3.5 h-3.5" />
              </div>
              <span className="text-xs font-bold text-gray-700">{averageRating.toFixed(1)}</span>
              <span className="text-[10px] text-gray-400">({reviewCount})</span>
            </>
          ) : (
            <span className="text-[10px] text-gray-400">No reviews yet</span>
          )}
        </div>

        {/* Product Name & Description */}
        <Link href={`/products/${product.id}`} className="block flex-grow mb-1.5">
          <h3 className="text-sm font-bold text-gray-800 line-clamp-2 group-hover:text-[#007A33] transition-colors leading-tight">
            {product.name}
          </h3>
          <p className="text-[11px] text-gray-400 mt-0.5">{product.unit}</p>
        </Link>

        {/* Price Tag Row */}
        <div className="mt-auto pt-2.5 pb-3">
          <div className="flex items-baseline space-x-2">
            <span className="text-lg font-black text-gray-900">£{product.price.toFixed(2)}</span>
            {hasRollback && (
              <span className="text-xs font-bold text-gray-400 line-through">
                Was £{product.comparePrice!.toFixed(2)}
              </span>
            )}
          </div>
          {hasRollback && (
            <p className="text-[10px] font-extrabold text-red-600">
              Save £{savings.toFixed(2)}!
            </p>
          )}
        </div>

        {/* Action Button Section */}
        <div className="pt-2">
          {cartItem ? (
            <div className="flex items-center justify-between border border-[#007A33] bg-[#eefcf3] rounded-full py-1.5 px-3">
              <button
                onClick={handleDecrease}
                className="p-1 rounded-full bg-white hover:bg-gray-100 text-[#007A33] border border-gray-200 transition-colors shadow-sm"
              >
                <MinusIcon className="w-4 h-4" />
              </button>
              <span className="text-sm font-black text-[#007A33] w-8 text-center">
                {cartItem.quantity}
              </span>
              <button
                onClick={handleIncrease}
                disabled={product.stock <= cartItem.quantity}
                className="p-1 rounded-full bg-white hover:bg-gray-100 text-[#007A33] border border-gray-200 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <PlusIcon className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              disabled={product.stock <= 0}
              className="w-full bg-[#007A33] hover:bg-[#005e26] text-white text-xs font-black py-2.5 rounded-full transition-all shadow-sm flex items-center justify-center space-x-1.5 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed transform scale-100 active:scale-95"
            >
              <span>{product.stock <= 0 ? "Out of Stock" : "Add to Trolley"}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import React from "react";
import Link from "next/link";
import { useWishlist } from "@/hooks/useWishlist";
import ProductCard from "@/components/product/ProductCard";

export default function WishlistPage() {
  const { items, clearWishlist } = useWishlist();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Account Header */}
      <div className="border-b border-gray-200 pb-5 mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">My Account</h1>
          <p className="text-xs text-gray-400 font-semibold mt-0.5">Manage your profile, orders, and addresses</p>
        </div>
        {items.length > 0 && (
          <button
            onClick={() => {
              if (confirm("Are you sure you want to clear your list?")) {
                clearWishlist();
              }
            }}
            className="text-xs font-bold text-red-500 hover:text-red-700"
          >
            Clear All Saved Items
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar Menu */}
        <aside className="w-full space-y-2 lg:col-span-1">
          {[
            { label: "My Profile", path: "/account/profile" },
            { label: "Order History", path: "/account/orders" },
            { label: "Saved Addresses", path: "/account/addresses" },
            { label: "Saved Items", path: "/account/wishlist", active: true },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.path}
              className={`block w-full text-left px-5 py-3.5 rounded-xl text-xs font-bold transition-all border ${
                item.active
                  ? "bg-[#eefcf3] border-green-100 text-[#007A33] font-black"
                  : "bg-white border-gray-100 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </aside>

        {/* Right Dashboard Area */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
            <h3 className="text-sm font-black text-gray-800 border-b border-gray-100 pb-3 mb-6">
              Saved Items ({items.length})
            </h3>

            {items.length === 0 ? (
              <div className="text-center py-12 space-y-4">
                <span className="text-4xl block">❤️</span>
                <div>
                  <h4 className="text-sm font-bold text-gray-800">Your wishlist is empty</h4>
                  <p className="text-xs text-gray-500 max-w-sm mt-1 mx-auto">
                    Save your favorite groceries to your wishlist to easily add them to your trolley later!
                  </p>
                </div>
                <Link
                  href="/"
                  className="inline-block px-6 py-2.5 bg-[#007A33] hover:bg-[#005e26] text-white text-xs font-bold rounded-full transition-all shadow-sm"
                >
                  Find Groceries
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

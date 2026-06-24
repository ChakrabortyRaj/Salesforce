"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface FilterSidebarProps {
  slug?: string;
  searchQuery?: string;
  isSearchPage?: boolean;
  sort: string;
  organic: boolean;
  inStock: boolean;
  priceMin: number | null;
  priceMax: number | null;
  badge: string | null;
}

export default function FilterSidebar({
  slug,
  searchQuery,
  isSearchPage = false,
  sort,
  organic,
  inStock,
  priceMin,
  priceMax,
  badge,
}: FilterSidebarProps) {
  const router = useRouter();

  // Helper to generate URLs for active/inactive filters
  const getFilterUrl = (updatedParams: Record<string, string | null>) => {
    const current: Record<string, string> = {};

    // Keep query if search page
    if (isSearchPage && searchQuery) {
      current.q = searchQuery;
    }

    if (sort && sort !== "relevance") current.sort = sort;
    if (organic) current.organic = "true";
    if (inStock) current.inStock = "true";
    if (priceMin !== null) current.priceMin = priceMin.toString();
    if (priceMax !== null) current.priceMax = priceMax.toString();
    if (badge) current.badge = badge;

    Object.entries(updatedParams).forEach(([key, val]) => {
      if (val === null) {
        delete current[key];
      } else {
        current[key] = val;
      }
    });

    const queryString = new URLSearchParams(current).toString();
    const basePath = isSearchPage ? "/search" : `/categories/${slug}`;
    return `${basePath}${queryString ? `?${queryString}` : ""}`;
  };

  const navigateTo = (updatedParams: Record<string, string | null>) => {
    const url = getFilterUrl(updatedParams);
    router.push(url);
  };

  const hasAnyFilter = organic || inStock || priceMin !== null || priceMax !== null || badge !== null;

  return (
    <div className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm space-y-6">
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <h3 className="font-extrabold text-sm text-gray-800">Filter By</h3>
        {hasAnyFilter && (
          <Link
            href={isSearchPage ? `/search?q=${encodeURIComponent(searchQuery || "")}` : `/categories/${slug}`}
            className="text-xs text-red-500 hover:text-red-700 font-bold"
          >
            Clear All
          </Link>
        )}
      </div>

      {/* Sort Dropdown */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
          Sort By
        </label>
        <div className="relative">
          <select
            value={sort}
            onChange={(e) => navigateTo({ sort: e.target.value })}
            className="w-full text-xs font-bold text-gray-700 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
          >
            <option value="relevance">Relevance</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="new">Newest First</option>
          </select>
        </div>
      </div>

      {/* Badges / Deals */}
      <div className="space-y-3">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
          Special Offers
        </span>
        <div className="space-y-2">
          {[
            { label: "Rollbacks Only", value: "Rollback" },
            { label: "New Arrivals", value: "New" },
            { label: "Low Stock", value: "Low Stock" },
          ].map((item) => {
            const isChecked = badge === item.value;
            return (
              <label key={item.value} className="flex items-center space-x-2.5 text-xs text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => {
                    navigateTo({
                      badge: isChecked ? null : item.value,
                    });
                  }}
                  className="rounded border-gray-300 text-[#007A33] focus:ring-[#007A33] w-4 h-4"
                />
                <span className={isChecked ? "font-bold text-[#007A33]" : ""}>{item.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Dietary Preference */}
      <div className="space-y-3">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
          Dietary
        </span>
        <label className="flex items-center space-x-2.5 text-xs text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={organic}
            onChange={() => {
              navigateTo({
                organic: organic ? null : "true",
              });
            }}
            className="rounded border-gray-300 text-[#007A33] focus:ring-[#007A33] w-4 h-4"
          />
          <span className={organic ? "font-bold text-[#007A33]" : ""}>Organic Produce</span>
        </label>
      </div>

      {/* Stock Availability */}
      <div className="space-y-3">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
          Availability
        </span>
        <label className="flex items-center space-x-2.5 text-xs text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={inStock}
            onChange={() => {
              navigateTo({
                inStock: inStock ? null : "true",
              });
            }}
            className="rounded border-gray-300 text-[#007A33] focus:ring-[#007A33] w-4 h-4"
          />
          <span className={inStock ? "font-bold text-[#007A33]" : ""}>Exclude Out of Stock</span>
        </label>
      </div>

      {/* Price Filter */}
      <div className="space-y-3">
        <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">
          Price Range
        </span>
        <div className="flex items-center space-x-2">
          <input
            type="number"
            placeholder="Min (£)"
            defaultValue={priceMin !== null ? priceMin : ""}
            onBlur={(e) => {
              const val = e.target.value;
              navigateTo({
                priceMin: val ? val : null,
              });
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const val = (e.target as HTMLInputElement).value;
                navigateTo({
                  priceMin: val ? val : null,
                });
              }
            }}
            className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
          />
          <span className="text-gray-400 text-xs">-</span>
          <input
            type="number"
            placeholder="Max (£)"
            defaultValue={priceMax !== null ? priceMax : ""}
            onBlur={(e) => {
              const val = e.target.value;
              navigateTo({
                priceMax: val ? val : null,
              });
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                const val = (e.target as HTMLInputElement).value;
                navigateTo({
                  priceMax: val ? val : null,
                });
              }
            }}
            className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
          />
        </div>
      </div>
    </div>
  );
}

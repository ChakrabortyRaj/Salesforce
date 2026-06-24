import React from "react";
import Link from "next/link";
import prisma from "@/lib/prisma";
import HomeHero from "@/components/home/HomeHero";
import ProductCard from "@/components/product/ProductCard";
import { ChevronRightIcon, ShoppingTrolleyIcon } from "@/components/layout/Icons";

// Helper to pre-calculate average ratings
function enrichProducts(products: any[]) {
  return products.map((p) => {
    const reviewCount = p.reviews.length;
    const averageRating =
      reviewCount > 0
        ? p.reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / reviewCount
        : 0;
    return {
      ...p,
      reviewCount,
      averageRating,
    };
  });
}

export const revalidate = 0; // Ensure fresh data on load

export default async function HomePage() {
  // 1. Fetch categories
  const categories = await prisma.category.findMany({
    take: 12,
  });

  // 2. Fetch products grouped by badges/filters
  const [rollbackRaw, organicRaw, newRaw] = await Promise.all([
    prisma.product.findMany({
      where: { badges: { contains: "Rollback" } },
      take: 8,
      include: { reviews: true },
    }),
    prisma.product.findMany({
      where: { isOrganic: true },
      take: 8,
      include: { reviews: true },
    }),
    prisma.product.findMany({
      where: { badges: { contains: "New" } },
      take: 8,
      include: { reviews: true },
    }),
  ]);

  const rollbackProducts = enrichProducts(rollbackRaw);
  const organicProducts = enrichProducts(organicRaw);
  const newProducts = enrichProducts(newRaw);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-12">
      {/* 1. Hero Promo Section */}
      <HomeHero />

      {/* 2. Slot Selector / Booking Info Banner */}
      <div className="bg-[#eefcf3] border border-green-100 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 rounded-full bg-[#007A33] text-white flex items-center justify-center shrink-0">
            <ShoppingTrolleyIcon className="w-6 h-6 text-[#FFCD00]" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-800">Book your slot to secure home delivery</h3>
            <p className="text-xs text-gray-500">
              Slots are booking fast. Reserve yours now to get items delivered when you want.
            </p>
          </div>
        </div>
        <Link
          href="/checkout"
          className="bg-[#007A33] hover:bg-[#005e26] text-white font-bold text-xs px-6 py-3 rounded-full shadow transition-all shrink-0 uppercase tracking-wider"
        >
          Book Slot / Delivery
        </Link>
      </div>

      {/* 3. Shop by Category Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-black text-gray-800">Shop by Category</h2>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="bg-white rounded-2xl border border-gray-100 hover:border-[#007A33] p-4 text-center shadow-sm hover:shadow-md transition-all group flex flex-col items-center justify-center space-y-3"
            >
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center overflow-hidden border border-gray-100 group-hover:scale-105 transition-transform">
                {category.image ? (
                  <img
                    src={category.image}
                    alt={category.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-xl font-bold text-gray-300">
                    {category.name[0]}
                  </div>
                )}
              </div>
              <span className="text-xs font-bold text-gray-700 group-hover:text-[#007A33] transition-colors leading-tight">
                {category.name}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* 4. Rollback Deals Strip */}
      {rollbackProducts.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center space-x-2">
              <span className="bg-red-600 text-white font-black text-xs px-2.5 py-1 rounded-md uppercase tracking-wider">
                Rollbacks
              </span>
              <h2 className="text-xl font-black text-gray-800">Sizzling Rollback Deals</h2>
            </div>
            <Link
              href="/search?q=rollback"
              className="text-[#007A33] hover:underline text-xs font-bold flex items-center space-x-1"
            >
              <span>See all deals</span>
              <ChevronRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {rollbackProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}

      {/* 5. Organic Produce */}
      {organicProducts.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center space-x-2">
              <span className="bg-[#007A33] text-white font-black text-xs px-2.5 py-1 rounded-md uppercase tracking-wider">
                Organic
              </span>
              <h2 className="text-xl font-black text-gray-800">Fresh & Organic</h2>
            </div>
            <Link
              href="/categories/fresh-fruit-veg"
              className="text-[#007A33] hover:underline text-xs font-bold flex items-center space-x-1"
            >
              <span>Browse Organic Range</span>
              <ChevronRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {organicProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}

      {/* 6. New arrivals */}
      {newProducts.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div className="flex items-center space-x-2">
              <span className="bg-blue-600 text-white font-black text-xs px-2.5 py-1 rounded-md uppercase tracking-wider">
                New
              </span>
              <h2 className="text-xl font-black text-gray-800">New in Store</h2>
            </div>
            <Link
              href="/search?q=new"
              className="text-[#007A33] hover:underline text-xs font-bold flex items-center space-x-1"
            >
              <span>See what's new</span>
              <ChevronRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {newProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}

      {/* 7. Extra Guarantee Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center space-y-2">
          <div className="text-3xl text-amber-500 font-extrabold">£0</div>
          <h4 className="font-extrabold text-sm text-gray-800">Free Click & Collect</h4>
          <p className="text-xs text-gray-500">Pick up your shopping at any store location for zero added fee.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center space-y-2">
          <div className="text-3xl text-green-600 font-extrabold">100%</div>
          <h4 className="font-extrabold text-sm text-gray-800">Freshness Guaranteed</h4>
          <p className="text-xs text-gray-500">We pick only the best items with the longest expiry dates.</p>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-center space-y-2">
          <div className="text-3xl text-blue-600 font-extrabold">24/7</div>
          <h4 className="font-extrabold text-sm text-gray-800">Salesforce Integration</h4>
          <p className="text-xs text-gray-500">Backed by Salesforce Agentforce for instant customer resolution.</p>
        </div>
      </div>
    </div>
  );
}

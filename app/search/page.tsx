import React from "react";
import Link from "next/link";
import prisma from "@/lib/prisma";
import ProductCard from "@/components/product/ProductCard";
import FilterSidebar from "@/components/shop/FilterSidebar";
import { ChevronRightIcon } from "@/components/layout/Icons";

interface SearchPageProps {
  searchParams: {
    q?: string;
    sort?: string;
    organic?: string;
    inStock?: string;
    priceMin?: string;
    priceMax?: string;
    badge?: string;
  };
}

export const revalidate = 0; // Fresh on every load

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

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const query = searchParams.q || "";
  const sort = searchParams.sort || "relevance";
  const organic = searchParams.organic === "true";
  const inStock = searchParams.inStock === "true";
  const priceMin = searchParams.priceMin ? parseFloat(searchParams.priceMin) : null;
  const priceMax = searchParams.priceMax ? parseFloat(searchParams.priceMax) : null;
  const badge = searchParams.badge || null;

  // 1. Build Prisma query filters
  const where: any = {};

  if (query.trim()) {
    // Treat "rollback" or "new" queries specially if requested
    if (query.toLowerCase() === "rollback") {
      where.badges = { contains: "Rollback" };
    } else if (query.toLowerCase() === "new") {
      where.badges = { contains: "New" };
    } else {
      where.OR = [
        { name: { contains: query } },
        { description: { contains: query } },
        { slug: { contains: query } },
        { badges: { contains: query } },
        { category: { name: { contains: query } } },
      ];
    }
  }

  if (organic) {
    where.isOrganic = true;
  }

  if (inStock) {
    where.stock = { gt: 0 };
  }

  if (priceMin !== null || priceMax !== null) {
    where.price = {};
    if (priceMin !== null) where.price.gte = priceMin;
    if (priceMax !== null) where.price.lte = priceMax;
  }

  if (badge) {
    where.badges = { contains: badge };
  }

  // Build ordering options
  let orderBy: any = {};
  switch (sort) {
    case "price_asc":
      orderBy = { price: "asc" };
      break;
    case "price_desc":
      orderBy = { price: "desc" };
      break;
    case "new":
      orderBy = { createdAt: "desc" };
      break;
    default:
      orderBy = { createdAt: "desc" };
      break;
  }

  // 2. Fetch products matching search query and filters
  const productsRaw = await prisma.product.findMany({
    where,
    orderBy,
    include: {
      category: true,
      reviews: true,
    },
  });

  let products = enrichProducts(productsRaw);

  // If sort is rating, sort in-memory since average rating is computed
  if (sort === "rating") {
    products.sort((a, b) => b.averageRating - a.averageRating);
  }



  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Search Header Banner */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-700 rounded-3xl p-8 md:p-12 text-white mb-8 shadow-md">
        <div className="text-xs font-bold text-[#FFCD00] mb-2 uppercase tracking-widest flex items-center space-x-2">
          <span>Groceries</span>
          <ChevronRightIcon className="w-3.5 h-3.5" />
          <span className="text-white text-opacity-80">Search Results</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black tracking-tight">
          {query ? `Search: "${query}"` : "All Products"}
        </h1>
        <p className="text-sm text-gray-200 max-w-lg mt-2 font-medium">
          Showing matching products. Look for organic range and special rollback deals.
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className="w-full lg:w-64 shrink-0 space-y-6">
          <FilterSidebar
            searchQuery={query}
            isSearchPage={true}
            sort={sort}
            organic={organic}
            inStock={inStock}
            priceMin={priceMin}
            priceMax={priceMax}
            badge={badge}
          />
        </aside>

        {/* Product Grid Area */}
        <div className="flex-1 space-y-6">
          {/* Active Filter Indicators */}
          {(organic || inStock || priceMin || priceMax || badge || sort !== "relevance") && (
            <div className="flex flex-wrap gap-2 items-center">
              <span className="text-xs text-gray-500 font-bold mr-1">Active filters:</span>
              {sort !== "relevance" && (
                <span className="bg-gray-100 text-gray-700 text-[10px] font-bold px-2 py-1 rounded-full">
                  Sort: {sort.replace("_", " ")}
                </span>
              )}
              {badge && (
                <span className="bg-red-50 text-red-700 text-[10px] font-bold px-2 py-1 rounded-full border border-red-100">
                  Badge: {badge}
                </span>
              )}
              {organic && (
                <span className="bg-green-50 text-[#007A33] text-[10px] font-bold px-2 py-1 rounded-full border border-green-100">
                  Organic
                </span>
              )}
              {inStock && (
                <span className="bg-blue-50 text-blue-700 text-[10px] font-bold px-2 py-1 rounded-full border border-blue-100">
                  In Stock
                </span>
              )}
              {priceMin !== null && (
                <span className="bg-yellow-50 text-amber-700 text-[10px] font-bold px-2 py-1 rounded-full border border-yellow-100">
                  Min £{priceMin.toFixed(2)}
                </span>
              )}
              {priceMax !== null && (
                <span className="bg-yellow-50 text-amber-700 text-[10px] font-bold px-2 py-1 rounded-full border border-yellow-100">
                  Max £{priceMax.toFixed(2)}
                </span>
              )}
            </div>
          )}

          {/* Results Summary */}
          <div className="flex justify-between items-center bg-white px-5 py-3 rounded-xl border border-gray-100 shadow-sm text-xs text-gray-500 font-semibold">
            <span>Showing {products.length} products for search</span>
          </div>

          {/* Grid */}
          {products.length === 0 ? (
            <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center shadow-sm flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 text-2xl font-bold">
                ?
              </div>
              <div>
                <h3 className="text-base font-bold text-gray-800">No search results</h3>
                <p className="text-xs text-gray-500 max-w-sm mt-1 mx-auto">
                  We couldn't find any products matching your query "{query}" with current filter selections. Try searching for "milk", "bread", "apple" or clicking on our categories list.
                </p>
              </div>
              <Link
                href="/"
                className="px-6 py-2.5 bg-[#007A33] hover:bg-[#005e26] text-white text-xs font-bold rounded-full transition-all shadow-sm"
              >
                Go to Homepage
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

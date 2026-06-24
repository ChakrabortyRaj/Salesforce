import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import ProductActions from "@/components/product/ProductActions";
import ProductAccordion from "@/components/product/ProductAccordion";
import ProductReviews from "@/components/product/ProductReviews";
import ProductCard from "@/components/product/ProductCard";
import { ChevronRightIcon } from "@/components/layout/Icons";

interface ProductPageProps {
  params: {
    id: string;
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

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = params;

  // 1. Fetch product including reviews and category
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      reviews: {
        include: {
          user: {
            select: {
              name: true,
              email: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!product) {
    return notFound();
  }

  // 2. Fetch recommendations (Frequently Bought Together from same category)
  const recommendationsRaw = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      NOT: {
        id: product.id,
      },
    },
    take: 4,
    include: {
      reviews: true,
    },
  });

  const recommendations = enrichProducts(recommendationsRaw);

  // 3. Compute ratings stats
  const totalReviews = product.reviews.length;
  const averageRating =
    totalReviews > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
      : 0;

  const ratingBreakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  product.reviews.forEach((review) => {
    const rating = review.rating as 1 | 2 | 3 | 4 | 5;
    if (ratingBreakdown[rating] !== undefined) {
      ratingBreakdown[rating]++;
    }
  });

  // Extract images
  const imagesList = product.images.split(",").filter(Boolean);
  const mainImage = imagesList[0] || "https://picsum.photos/400/400";
  const badgesList = product.badges ? product.badges.split(",").filter(Boolean) : [];

  const hasRollback = !!product.comparePrice && product.comparePrice > product.price;
  const savings = hasRollback ? product.comparePrice! - product.price : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">
      {/* Breadcrumbs */}
      <nav className="text-xs font-bold text-gray-500 uppercase tracking-widest flex flex-wrap items-center space-x-1.5 bg-white px-5 py-3 rounded-xl border border-gray-100 shadow-sm">
        <Link href="/" className="hover:text-[#007A33]">Home</Link>
        <ChevronRightIcon className="w-3.5 h-3.5" />
        <Link href={`/categories/${product.category.slug}`} className="hover:text-[#007A33]">
          {product.category.name}
        </Link>
        <ChevronRightIcon className="w-3.5 h-3.5" />
        <span className="text-gray-400 truncate">{product.name}</span>
      </nav>

      {/* Product Detail Card */}
      <div className="bg-white rounded-3xl border border-gray-100 p-6 md:p-10 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Left Column: Image Gallery */}
        <div className="space-y-4">
          <div className="relative pt-[80%] rounded-2xl border border-gray-100 overflow-hidden bg-gray-50 flex items-center justify-center">
            {/* Badges */}
            <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
              {product.isOrganic && (
                <span className="bg-[#007A33] text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Organic
                </span>
              )}
              {badgesList.map((badge, idx) => (
                <span
                  key={idx}
                  className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                    badge.toLowerCase() === "rollback"
                      ? "bg-red-600 text-white"
                      : "bg-blue-600 text-white"
                  }`}
                >
                  {badge}
                </span>
              ))}
            </div>

            <img
              src={mainImage}
              alt={product.name}
              className="absolute inset-0 w-full h-full object-contain p-6"
            />
          </div>

          {/* Mini Thumbnails list (if multiple images are provided) */}
          {imagesList.length > 1 && (
            <div className="flex space-x-3 overflow-x-auto pb-1">
              {imagesList.map((img, idx) => (
                <button
                  key={idx}
                  className="w-16 h-16 rounded-lg border border-gray-200 overflow-hidden bg-gray-50 flex-shrink-0"
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Pricing & Trolley Interactions */}
        <div className="flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <p className="text-[#007A33] text-xs font-black uppercase tracking-wider">
                {product.category.name}
              </p>
              <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight mt-1 leading-tight">
                {product.name}
              </h1>
              <p className="text-xs text-gray-400 mt-1 font-semibold">{product.unit}</p>
            </div>

            {/* Price Tags */}
            <div className="py-4 border-t border-b border-gray-100 flex items-center space-x-4">
              <span className="text-3xl font-black text-gray-900">£{product.price.toFixed(2)}</span>
              {hasRollback && (
                <div className="space-y-0.5">
                  <span className="text-sm font-bold text-gray-400 line-through">
                    Was £{product.comparePrice!.toFixed(2)}
                  </span>
                  <p className="text-xs font-extrabold text-red-600">
                    Rollback Price - Save £{savings.toFixed(2)}!
                  </p>
                </div>
              )}
            </div>

            <p className="text-xs text-gray-500 leading-relaxed">{product.description}</p>
          </div>

          {/* Action buttons controls */}
          <ProductActions product={product} />
        </div>
      </div>

      {/* Tabs / Nutritional Info */}
      <ProductAccordion description={product.description} isOrganic={product.isOrganic} />

      {/* Review details */}
      <ProductReviews
        productId={product.id}
        reviews={product.reviews as any}
        ratingBreakdown={ratingBreakdown}
        averageRating={averageRating}
        totalReviews={totalReviews}
      />

      {/* Recommendation lists */}
      {recommendations.length > 0 && (
        <div className="space-y-5">
          <h2 className="text-lg font-black text-gray-800 border-b border-gray-100 pb-3">
            Frequently Bought Together
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {recommendations.map((rec) => (
              <ProductCard key={rec.id} product={rec} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

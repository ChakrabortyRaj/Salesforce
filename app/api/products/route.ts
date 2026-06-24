import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

/**
 * GET /api/products
 * Retrieves a list of products matching search, category, sorting, and filter options.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "12");
  const sort = searchParams.get("sort") || "relevance";
  
  // Advanced filters
  const organic = searchParams.get("organic") === "true";
  const inStock = searchParams.get("inStock") === "true";
  const priceMin = searchParams.get("priceMin") ? parseFloat(searchParams.get("priceMin")!) : null;
  const priceMax = searchParams.get("priceMax") ? parseFloat(searchParams.get("priceMax")!) : null;
  const badge = searchParams.get("badge"); // e.g. "Rollback"

  const skip = (page - 1) * limit;

  // Build prisma query filters
  const where: any = {};

  if (category) {
    where.category = { slug: category };
  }

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
      { slug: { contains: search } },
    ];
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
    case "rating":
      // Sort by rating - since rating is calculated dynamically from reviews,
      // fallback to ordering by stock/createdAt in local dev, or handle custom ordering.
      orderBy = { createdAt: "desc" };
      break;
    case "relevance":
    default:
      orderBy = { createdAt: "desc" };
      break;
  }

  try {
    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: { 
          category: true,
          reviews: {
            select: {
              rating: true,
            }
          }
        },
      }),
      prisma.product.count({ where }),
    ]);

    // Calculate rating averages in runtime to send back
    const productsWithRatings = products.map((product) => {
      const reviewCount = product.reviews.length;
      const averageRating = reviewCount > 0 
        ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
        : 0;

      return {
        ...product,
        averageRating,
        reviewCount,
      };
    });

    // If sorting by rating, do it in memory
    if (sort === "rating") {
      productsWithRatings.sort((a, b) => b.averageRating - a.averageRating);
    }

    return NextResponse.json({
      success: true,
      data: {
        products: productsWithRatings,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error: any) {
    console.error("[Products API] Failed to query products:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

import { auth } from "@/lib/auth";

/**
 * POST /api/products
 * Creates a new product (ADMIN only).
 */
export async function POST(request: Request) {
  const session = await auth();
  const role = (session?.user as any)?.role;

  if (role !== "ADMIN") {
    return NextResponse.json({ success: false, error: "Unauthorized (Admin access required)" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const { name, slug, description, price, comparePrice, images, categoryId, stock, unit, isOrganic, badges } = body;

    if (!name || !slug || !description || price === undefined || !categoryId || stock === undefined || !unit) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const newProduct = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        price: parseFloat(price),
        comparePrice: comparePrice ? parseFloat(comparePrice) : null,
        images: images || "https://picsum.photos/300/300",
        categoryId,
        stock: parseInt(stock),
        unit,
        isOrganic: !!isOrganic,
        badges: badges || "",
      },
    });

    return NextResponse.json({ success: true, data: newProduct }, { status: 201 });
  } catch (error: any) {
    console.error("[Products POST API] Failed to create product:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}


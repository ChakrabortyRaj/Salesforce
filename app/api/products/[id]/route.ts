import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

/**
 * GET /api/products/[id]
 * Retrieves details for a single product, including its reviews and calculated ratings statistics.
 */
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const { id } = params;

  if (!id) {
    return NextResponse.json(
      { success: false, error: "Product ID is required" },
      { status: 400 }
    );
  }

  try {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        reviews: {
          include: {
            user: {
              select: {
                id: true,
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
      return NextResponse.json(
        { success: false, error: "Product not found" },
        { status: 404 }
      );
    }

    // Calculate ratings stats
    const totalReviews = product.reviews.length;
    const averageRating =
      totalReviews > 0
        ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
        : 0;

    // Generate count per rating (1-5 stars)
    const ratingBreakdown = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    product.reviews.forEach((review) => {
      const rating = review.rating as 1 | 2 | 3 | 4 | 5;
      if (ratingBreakdown[rating] !== undefined) {
        ratingBreakdown[rating]++;
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        ...product,
        averageRating,
        totalReviews,
        ratingBreakdown,
      },
    });
  } catch (error: any) {
    console.error(`[Product Detail API] Failed to fetch product ${id}:`, error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

import { auth } from "@/lib/auth";

/**
 * PUT /api/products/[id]
 * Updates a product (ADMIN only).
 */
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  const role = (session?.user as any)?.role;

  if (role !== "ADMIN") {
    return NextResponse.json({ success: false, error: "Unauthorized (Admin access required)" }, { status: 403 });
  }

  const { id } = params;
  if (!id) {
    return NextResponse.json({ success: false, error: "Product ID is required" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const { name, slug, description, price, comparePrice, images, categoryId, stock, unit, isOrganic, badges } = body;

    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        name: name !== undefined ? name : existingProduct.name,
        slug: slug !== undefined ? slug : existingProduct.slug,
        description: description !== undefined ? description : existingProduct.description,
        price: price !== undefined ? parseFloat(price) : existingProduct.price,
        comparePrice: comparePrice !== undefined ? (comparePrice ? parseFloat(comparePrice) : null) : existingProduct.comparePrice,
        images: images !== undefined ? images : existingProduct.images,
        categoryId: categoryId !== undefined ? categoryId : existingProduct.categoryId,
        stock: stock !== undefined ? parseInt(stock) : existingProduct.stock,
        unit: unit !== undefined ? unit : existingProduct.unit,
        isOrganic: isOrganic !== undefined ? !!isOrganic : existingProduct.isOrganic,
        badges: badges !== undefined ? badges : existingProduct.badges,
      },
    });

    return NextResponse.json({ success: true, data: updatedProduct });
  } catch (error: any) {
    console.error(`[Product Detail PUT API] Failed to update product ${id}:`, error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * DELETE /api/products/[id]
 * Deletes a product (ADMIN only).
 */
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  const role = (session?.user as any)?.role;

  if (role !== "ADMIN") {
    return NextResponse.json({ success: false, error: "Unauthorized (Admin access required)" }, { status: 403 });
  }

  const { id } = params;
  if (!id) {
    return NextResponse.json({ success: false, error: "Product ID is required" }, { status: 400 });
  }

  try {
    const existingProduct = await prisma.product.findUnique({
      where: { id },
    });

    if (!existingProduct) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }

    await prisma.product.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Product deleted successfully" });
  } catch (error: any) {
    console.error(`[Product Detail DELETE API] Failed to delete product ${id}:`, error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}


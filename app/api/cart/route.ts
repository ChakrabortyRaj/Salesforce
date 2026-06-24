import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

/**
 * Helper to get the authenticated user's ID.
 */
async function getAuthenticatedUserId() {
  const session = await auth();
  return (session?.user as any)?.id || null;
}

/**
 * GET /api/cart
 * Fetches the user's cart and its items.
 */
export async function GET() {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    let cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    // Create cart if it doesn't exist
    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });
    }

    return NextResponse.json({ success: true, data: cart });
  } catch (error: any) {
    console.error("[Cart GET API] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * POST /api/cart
 * Adds an item to the user's cart.
 */
export async function POST(request: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { productId, quantity } = await request.json();
    if (!productId || !quantity) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    // 1. Get or create user cart
    let cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: { userId },
      });
    }

    // 2. Check if product already in cart
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId,
      },
    });

    if (existingItem) {
      // Increment quantity
      const updatedItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: existingItem.quantity + quantity },
      });
      return NextResponse.json({ success: true, data: updatedItem });
    } else {
      // Create new cart item
      const newItem = await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          quantity,
        },
      });
      return NextResponse.json({ success: true, data: newItem });
    }
  } catch (error: any) {
    console.error("[Cart POST API] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * PUT /api/cart
 * Updates the quantity of a cart item.
 */
export async function PUT(request: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { productId, quantity } = await request.json();
    if (!productId || quantity === undefined) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      return NextResponse.json({ success: false, error: "Cart not found" }, { status: 404 });
    }

    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId,
      },
    });

    if (!existingItem) {
      return NextResponse.json({ success: false, error: "Item not in cart" }, { status: 404 });
    }

    if (quantity <= 0) {
      // Delete if quantity is 0
      await prisma.cartItem.delete({
        where: { id: existingItem.id },
      });
      return NextResponse.json({ success: true, message: "Item removed" });
    } else {
      // Update quantity
      const updatedItem = await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity },
      });
      return NextResponse.json({ success: true, data: updatedItem });
    }
  } catch (error: any) {
    console.error("[Cart PUT API] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * DELETE /api/cart
 * Deletes a single item or clears the entire cart.
 */
export async function DELETE(request: Request) {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");
  const clear = searchParams.get("clear") === "true";

  try {
    const cart = await prisma.cart.findUnique({
      where: { userId },
    });

    if (!cart) {
      return NextResponse.json({ success: false, error: "Cart not found" }, { status: 404 });
    }

    if (clear) {
      // Clear entire cart
      await prisma.cartItem.deleteMany({
        where: { cartId: cart.id },
      });
      return NextResponse.json({ success: true, message: "Cart cleared" });
    }

    if (!productId) {
      return NextResponse.json({ success: false, error: "Product ID is required" }, { status: 400 });
    }

    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId,
      },
    });

    if (!existingItem) {
      return NextResponse.json({ success: false, error: "Item not in cart" }, { status: 404 });
    }

    await prisma.cartItem.delete({
      where: { id: existingItem.id },
    });

    return NextResponse.json({ success: true, message: "Item removed" });
  } catch (error: any) {
    console.error("[Cart DELETE API] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import stripe from "@/lib/stripe";
import { syncOrderToSF } from "@/lib/salesforce";

/**
 * GET /api/orders
 * Fetches order history for the logged-in user.
 */
export async function GET() {
  const session = await auth();
  const userId = (session?.user as any)?.id;

  if (!userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ success: true, data: orders });
  } catch (error: any) {
    console.error("[Orders GET API] Failed to fetch orders:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * POST /api/orders
 * Creates a pending order in the database and generates a Stripe PaymentIntent.
 */
export async function POST(request: Request) {
  const session = await auth();
  const userId = (session?.user as any)?.id;
  const userEmail = session?.user?.email;

  if (!userId || !userEmail) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { items, address, deliverySlot } = body; // items: Array of { productId, quantity }

    if (!items || items.length === 0 || !address || !deliverySlot) {
      return NextResponse.json(
        { success: false, error: "Missing checkout parameters" },
        { status: 400 }
      );
    }

    // 1. Calculate totals from database prices to prevent client-side manipulation
    let calculatedTotal = 0;
    const dbItemsToCreate = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        return NextResponse.json(
          { success: false, error: `Product not found: ${item.productId}` },
          { status: 404 }
        );
      }

      if (product.stock < item.quantity) {
        return NextResponse.json(
          { success: false, error: `Insufficient stock for: ${product.name}` },
          { status: 400 }
        );
      }

      calculatedTotal += product.price * item.quantity;
      dbItemsToCreate.push({
        productId: product.id,
        quantity: item.quantity,
        priceAtPurchase: product.price,
      });
    }

    // Add estimated delivery fee (£3.50 if total < £40)
    const deliveryFee = calculatedTotal >= 40 ? 0 : 3.50;
    calculatedTotal += deliveryFee;

    // 2. Create the PENDING order in the database
    const order = await prisma.order.create({
      data: {
        userId,
        status: "PENDING",
        total: parseFloat(calculatedTotal.toFixed(2)),
        deliverySlot,
        address,
        items: {
          create: dbItemsToCreate,
        },
      },
      include: {
        items: true,
      },
    });

    // 3. Create Stripe PaymentIntent
    let clientSecret = "";
    let paymentIntentId = "";

    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(calculatedTotal * 100), // in cents
        currency: "gbp",
        metadata: {
          orderId: order.id,
          userId,
        },
      });
      clientSecret = paymentIntent.client_secret || "";
      paymentIntentId = paymentIntent.id;

      // Update order with the payment intent ID
      await prisma.order.update({
        where: { id: order.id },
        data: { stripePaymentId: paymentIntentId },
      });
    } catch (stripeError: any) {
      console.error("[Orders POST API] Stripe Error, continuing with mock clientSecret:", stripeError);
      clientSecret = "pi_mock_secret_" + Math.random().toString(36).substring(2);
      paymentIntentId = "pi_mock_id_" + Math.random().toString(36).substring(2);

      await prisma.order.update({
        where: { id: order.id },
        data: { stripePaymentId: paymentIntentId },
      });
    }

    // 4. Sync order to Salesforce custom object (stub call)
    await syncOrderToSF({
      id: order.id,
      total: order.total,
      status: order.status,
      userEmail,
    });

    return NextResponse.json({
      success: true,
      data: {
        orderId: order.id,
        clientSecret,
        total: order.total,
      },
    });
  } catch (error: any) {
    console.error("[Orders POST API] Failed to check out:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

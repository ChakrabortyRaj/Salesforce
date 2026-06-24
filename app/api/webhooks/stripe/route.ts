import { NextResponse } from "next/server";
import { headers } from "next/headers";
import prisma from "@/lib/prisma";
import stripe from "@/lib/stripe";
import { syncOrderToSF } from "@/lib/salesforce";

export async function POST(request: Request) {
  const body = await request.text();
  const headersList = headers();
  const signature = headersList.get("stripe-signature") || "";
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: any;

  try {
    if (webhookSecret && signature) {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } else {
      // Fallback/Mock Mode for development when signature verification is disabled or secrets are missing
      console.warn("[Stripe Webhook] Missing STRIPE_WEBHOOK_SECRET or signature. Processing payload without validation.");
      event = JSON.parse(body);
    }
  } catch (err: any) {
    console.error(`[Stripe Webhook] Error verifying signature: ${err.message}`);
    return NextResponse.json({ success: false, error: err.message }, { status: 400 });
  }

  const eventType = event.type || event.eventType;
  console.log(`[Stripe Webhook] Received event: ${eventType}`);

  if (eventType === "payment_intent.succeeded" || eventType === "charge.succeeded") {
    const paymentIntent = event.data?.object || event;
    const metadata = paymentIntent.metadata || {};
    const orderId = metadata.orderId;
    const stripePaymentId = paymentIntent.id;

    if (!orderId) {
      console.warn("[Stripe Webhook] No orderId found in Stripe metadata.");
      return NextResponse.json({ success: true, message: "Skipped (no orderId)" });
    }

    try {
      // 1. Fetch order and items
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      if (!order) {
        console.error(`[Stripe Webhook] Order not found: ${orderId}`);
        return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
      }

      if (order.status !== "PENDING") {
        console.log(`[Stripe Webhook] Order ${orderId} already updated with status: ${order.status}`);
        return NextResponse.json({ success: true, message: "Order already processed" });
      }

      // 2. Perform updates inside transaction: Status change and Stock decrement
      await prisma.$transaction(async (tx) => {
        // Update order status to CONFIRMED
        await tx.order.update({
          where: { id: orderId },
          data: {
            status: "CONFIRMED",
            stripePaymentId: stripePaymentId || order.stripePaymentId,
          },
        });

        // Decrement product stock levels
        for (const item of order.items) {
          const product = await tx.product.findUnique({
            where: { id: item.productId },
          });

          if (product) {
            const newStock = Math.max(0, product.stock - item.quantity);
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: newStock },
            });
            console.log(`[Stripe Webhook] Decremented stock for ${product.name}: ${product.stock} -> ${newStock}`);
          }
        }
      });

      // 3. Post-payment sync to Salesforce
      const user = order.userId
        ? await prisma.user.findUnique({ where: { id: order.userId } })
        : null;

      await syncOrderToSF({
        id: order.id,
        total: order.total,
        status: "CONFIRMED",
        userEmail: user?.email || "anonymous-buyer@asda-groceries.co.uk",
      });

      console.log(`[Stripe Webhook] Order ${orderId} successfully confirmed and stocks adjusted.`);
      return NextResponse.json({ success: true, message: "Order confirmed successfully" });
    } catch (dbError: any) {
      console.error("[Stripe Webhook] Database transaction failed:", dbError);
      return NextResponse.json({ success: false, error: dbError.message }, { status: 500 });
    }
  }

  return NextResponse.json({ success: true, message: `Event ${eventType} received` });
}

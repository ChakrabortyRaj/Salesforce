import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

/**
 * PUT /api/admin/orders
 * Updates order status (ADMIN only).
 */
export async function PUT(request: Request) {
  const session = await auth();
  const role = (session?.user as any)?.role;

  if (role !== "ADMIN") {
    return NextResponse.json({ success: false, error: "Unauthorized (Admin access required)" }, { status: 403 });
  }

  try {
    const { orderId, status } = await request.json();

    if (!orderId || !status) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status },
    });

    return NextResponse.json({ success: true, data: updatedOrder });
  } catch (error: any) {
    console.error("[Admin Orders PUT API] Failed to update order status:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

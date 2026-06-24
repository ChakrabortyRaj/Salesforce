import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

/**
 * GET /api/addresses
 * Fetches saved delivery addresses for the authenticated customer.
 */
export async function GET() {
  const session = await auth();
  const userId = (session?.user as any)?.id;

  if (!userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const addresses = await prisma.address.findMany({
      where: { userId },
      orderBy: { isDefault: "desc" },
    });

    return NextResponse.json({ success: true, data: addresses });
  } catch (error: any) {
    console.error("[Addresses GET API] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * POST /api/addresses
 * Saves a new delivery address for the authenticated customer.
 */
export async function POST(request: Request) {
  const session = await auth();
  const userId = (session?.user as any)?.id;

  if (!userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { line1, line2, city, postcode } = await request.json();

    if (!line1 || !city || !postcode) {
      return NextResponse.json({ success: false, error: "Missing required fields" }, { status: 400 });
    }

    // Check if user has any existing addresses. If first address, make it default.
    const addressCount = await prisma.address.count({ where: { userId } });
    const isDefault = addressCount === 0;

    const address = await prisma.address.create({
      data: {
        userId,
        line1,
        line2,
        city,
        postcode,
        isDefault,
      },
    });

    return NextResponse.json({ success: true, data: address }, { status: 201 });
  } catch (error: any) {
    console.error("[Addresses POST API] Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

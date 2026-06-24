import { NextResponse } from "next/server";
import { syncOrderToSF } from "@/lib/salesforce";

/**
 * POST /api/v1/salesforce/order-sync
 * Endpoint to sync completed orders to Salesforce Custom Objects.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { id, total, status, userEmail } = body;

    if (!id || total === undefined || !status || !userEmail) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: id, total, status, userEmail" },
        { status: 400 }
      );
    }

    const result = await syncOrderToSF({ id, total, status, userEmail });
    return NextResponse.json({ success: result.success, data: result });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

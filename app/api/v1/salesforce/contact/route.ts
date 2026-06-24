import { NextResponse } from "next/server";
import { createSFContact } from "@/lib/salesforce";

/**
 * POST /api/v1/salesforce/contact
 * Endpoint to sync a customer profile to Salesforce Contacts.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, name } = body;

    if (!email || !name) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: email, name" },
        { status: 400 }
      );
    }

    const result = await createSFContact({ email, name });
    return NextResponse.json({ success: result.success, data: result });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

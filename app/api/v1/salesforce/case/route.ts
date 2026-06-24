import { NextResponse } from "next/server";
import { createSFCase, getSFCases, updateSFCase } from "@/lib/salesforce";

/**
 * GET /api/v1/salesforce/case?email=...
 * Endpoint to fetch support cases from Salesforce.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Missing required query parameter: email" },
        { status: 400 }
      );
    }

    const cases = await getSFCases(email);
    return NextResponse.json({ success: true, data: cases });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/v1/salesforce/case
 * Endpoint to create a support case in Salesforce.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { orderId, email, issue } = body;

    if (!email || !issue) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: email, issue" },
        { status: 400 }
      );
    }

    const result = await createSFCase(orderId || "General Inquiry", email, issue);
    return NextResponse.json({ success: result.success, data: result });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/v1/salesforce/case
 * Endpoint to update a support case in Salesforce with a comment.
 */
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { caseId, email, comment } = body;

    if (!caseId || !email || !comment) {
      return NextResponse.json(
        { success: false, error: "Missing required fields: caseId, email, comment" },
        { status: 400 }
      );
    }

    const result = await updateSFCase(caseId, email, comment);
    return NextResponse.json({ success: result.success, data: result });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}


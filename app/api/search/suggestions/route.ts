import { NextResponse } from "next/server";
import { getSearchSuggestions } from "@/lib/algolia";

/**
 * GET /api/search/suggestions
 * Provides search autocomplete term suggestions.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") || "";

  try {
    const suggestions = await getSearchSuggestions(query);
    return NextResponse.json({ success: true, data: suggestions });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch suggestions" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { updateSFContact } from "@/lib/salesforce";

/**
 * PUT /api/profile
 * Updates the profile information for the authenticated customer and syncs with Salesforce CRM.
 */
export async function PUT(request: Request) {
  const session = await auth();
  const userId = (session?.user as any)?.id;

  if (!userId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name } = await request.json();

    if (!name) {
      return NextResponse.json({ success: false, error: "Name field is required" }, { status: 400 });
    }

    // 1. Update name locally in database
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { name },
    });

    // 2. Sync profile update to Salesforce Custom Object contact stub
    await updateSFContact(updatedUser.email, {
      name,
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        role: updatedUser.role,
      },
    });
  } catch (error: any) {
    console.error("[Profile PUT API] Failed to update user profile:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { createSFContact } from "@/lib/salesforce";

/**
 * POST /api/register
 * Handles customer sign-up, securely hashing passwords and syncing details to Salesforce.
 */
export async function POST(request: Request) {
  try {
    const { name, email, password } = await request.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { success: false, error: "Name, email, and password are required fields" },
        { status: 400 }
      );
    }

    // 1. Verify if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "An account with this email address already exists" },
        { status: 400 }
      );
    }

    // 2. Hash password securely
    const passwordHash = bcrypt.hashSync(password, 10);

    // 3. Write user to SQLite database
    const user = await prisma.user.create({
      data: {
        name,
        email: email.toLowerCase(),
        passwordHash,
        role: "CUSTOMER", // Default role
      },
    });

    // 4. Sync new customer registration to Salesforce custom object stubs
    try {
      await createSFContact({
        name: user.name || "",
        email: user.email,
      });
      console.log(`[Register API] Synced new contact ${user.email} to Salesforce.`);
    } catch (sfError) {
      console.error("[Register API] Salesforce sync failed:", sfError);
    }

    return NextResponse.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    }, { status: 201 });
  } catch (error: any) {
    console.error("[Register POST API] Sign up failed:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}

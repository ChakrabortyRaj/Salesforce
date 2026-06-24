import React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import OrderHistoryClient from "@/components/account/OrderHistoryClient";
import Link from "next/link";

export const revalidate = 0; // Fresh on every load

export default async function AccountOrdersPage() {
  const session = await auth();
  const userId = (session?.user as any)?.id;

  if (!userId) {
    redirect("/login?callbackUrl=/account/orders");
  }

  // Fetch user orders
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

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Account Header */}
      <div className="border-b border-gray-200 pb-5 mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">My Account</h1>
        <p className="text-xs text-gray-400 font-semibold mt-0.5">Manage your profile, orders, and addresses</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar Menu */}
        <aside className="w-full space-y-2 lg:col-span-1">
          {[
            { label: "My Profile", path: "/account/profile" },
            { label: "Order History", path: "/account/orders", active: true },
            { label: "Saved Addresses", path: "/account/addresses" },
            { label: "Saved Items", path: "/account/wishlist" },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.path}
              className={`block w-full text-left px-5 py-3.5 rounded-xl text-xs font-bold transition-all border ${
                item.active
                  ? "bg-[#eefcf3] border-green-100 text-[#007A33] font-black"
                  : "bg-white border-gray-100 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </aside>

        {/* Right Dashboard Area */}
        <div className="lg:col-span-3">
          <OrderHistoryClient orders={orders as any} />
        </div>
      </div>
    </div>
  );
}

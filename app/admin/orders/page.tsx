import React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import OrderConsole from "@/components/admin/OrderConsole";
import Link from "next/link";

export const revalidate = 0; // Fresh on every load

export default async function AdminOrdersPage() {
  const session = await auth();
  const role = (session?.user as any)?.role;

  if (role !== "ADMIN") {
    redirect("/");
  }

  // Fetch all orders in system
  const orders = await prisma.order.findMany({
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Admin Header */}
      <div className="border-b border-gray-250 pb-5 mb-8">
        <h1 className="text-2xl md:text-3xl font-black text-red-600 tracking-tight">Admin Console</h1>
        <p className="text-xs text-gray-400 font-semibold mt-0.5">Control center for stock, catalogs, and users</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar Menu */}
        <aside className="w-full space-y-2 lg:col-span-1">
          {[
            { label: "Products Catalog", path: "/admin/products" },
            { label: "Customer Orders", path: "/admin/orders", active: true },
            { label: "User Profiles", path: "/admin/users" },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.path}
              className={`block w-full text-left px-5 py-3.5 rounded-xl text-xs font-bold transition-all border ${
                item.active
                  ? "bg-red-50 border-red-100 text-red-600 font-black"
                  : "bg-white border-gray-100 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </aside>

        {/* Right Dashboard Area */}
        <div className="lg:col-span-3">
          <OrderConsole initialOrders={orders as any} />
        </div>
      </div>
    </div>
  );
}

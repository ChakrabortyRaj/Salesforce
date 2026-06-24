import React from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from "next/link";

export const revalidate = 0; // Fresh on every load

export default async function AdminUsersPage() {
  const session = await auth();
  const role = (session?.user as any)?.role;

  if (role !== "ADMIN") {
    redirect("/");
  }

  // Fetch all users in system
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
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
            { label: "Customer Orders", path: "/admin/orders" },
            { label: "User Profiles", path: "/admin/users", active: true },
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
        <div className="lg:col-span-3 space-y-6">
          <div className="border-b border-gray-100 pb-3">
            <h3 className="font-extrabold text-sm text-gray-800">Customer Profiles</h3>
          </div>

          <div className="bg-white border border-gray-150 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs divide-y divide-gray-100">
                <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-3.5">User ID</th>
                    <th className="px-6 py-3.5">Name</th>
                    <th className="px-6 py-3.5">Email</th>
                    <th className="px-6 py-3.5">Role</th>
                    <th className="px-6 py-3.5 text-right">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-600">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-mono text-[10px] font-bold text-gray-400">
                        {u.id.substring(0, 8)}...
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-800">{u.name || "Anonymous User"}</td>
                      <td className="px-6 py-4 font-semibold text-gray-755">{u.email}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`font-bold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider ${
                            u.role === "ADMIN"
                              ? "bg-red-50 text-red-700"
                              : "bg-green-50 text-[#007A33]"
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right text-gray-400 font-semibold">
                        {new Date(u.createdAt).toLocaleDateString("en-GB")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

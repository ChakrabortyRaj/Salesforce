"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

interface Order {
  id: string;
  total: number;
  status: string;
  deliverySlot: string;
  address: string;
  createdAt: string | Date;
  user: {
    email: string;
    name: string | null;
  } | null;
}

interface OrderConsoleProps {
  initialOrders: Order[];
}

export default function OrderConsole({ initialOrders }: OrderConsoleProps) {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setLoadingId(orderId);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      });

      const result = await res.json();
      if (res.ok && result.success) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
        router.refresh();
      } else {
        alert(result.error || "Failed to update order status");
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-100 pb-3">
        <h3 className="font-extrabold text-sm text-gray-800">Customer Orders Dashboard</h3>
      </div>

      <div className="bg-white border border-gray-150 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs divide-y divide-gray-100">
            <thead className="bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3.5">Order Info</th>
                <th className="px-6 py-3.5">Customer</th>
                <th className="px-6 py-3.5">Delivery Slot</th>
                <th className="px-6 py-3.5">Total</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-600">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-400 italic">
                    No orders have been submitted yet.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-mono font-bold text-gray-800 uppercase">
                        #{order.id.substring(0, 8)}
                      </div>
                      <div className="text-[10px] text-gray-400 mt-0.5">
                        {new Date(order.createdAt).toLocaleString("en-GB")}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-800">
                        {order.user?.name || "Anonymous Buyer"}
                      </div>
                      <div className="text-[10px] text-gray-400 mt-0.5">{order.user?.email || "-"}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-semibold text-gray-700">{order.deliverySlot}</div>
                      <div className="text-[10px] text-gray-450 truncate max-w-[150px]" title={order.address}>
                        {order.address}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-black text-gray-800">£{order.total.toFixed(2)}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`font-bold px-2.5 py-0.5 rounded text-[10px] uppercase tracking-wider ${
                          order.status === "DELIVERED"
                            ? "bg-green-50 text-green-700"
                            : order.status === "SHIPPED"
                            ? "bg-blue-50 text-blue-700"
                            : order.status === "CONFIRMED"
                            ? "bg-yellow-50 text-amber-700"
                            : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {loadingId === order.id ? (
                        <span className="text-[10px] text-gray-400 font-bold">Syncing...</span>
                      ) : (
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className="text-[10px] font-bold text-gray-700 bg-gray-50 border border-gray-200 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-red-500"
                        >
                          <option value="PENDING">PENDING</option>
                          <option value="CONFIRMED">CONFIRMED</option>
                          <option value="SHIPPED">SHIPPED</option>
                          <option value="DELIVERED">DELIVERED</option>
                        </select>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { Order, OrderItem } from "@/types";
import { useCart } from "@/hooks/useCart";
import { useSession } from "next-auth/react";
import { ShoppingTrolleyIcon } from "../layout/Icons";

interface OrderHistoryClientProps {
  orders: Order[];
}

export default function OrderHistoryClient({ orders }: OrderHistoryClientProps) {
  const { data: session } = useSession();
  const isAuthenticated = !!session;

  const { addItem } = useCart();
  const [activeCaseOrderId, setActiveCaseOrderId] = useState<string | null>(null);
  const [issueText, setIssueText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleReorder = async (items: OrderItem[]) => {
    try {
      for (const item of items) {
        if (item.product) {
          await addItem(item.product, item.quantity, isAuthenticated);
        }
      }
      alert("All items from this order have been added to your trolley!");
    } catch (err) {
      console.error("Failed to re-order:", err);
      alert("Failed to re-order some items.");
    }
  };

  const handleCreateCaseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCaseOrderId || !issueText.trim() || !session?.user?.email) return;

    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/v1/salesforce/case", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: activeCaseOrderId,
          email: session.user.email,
          issue: issueText.trim(),
        }),
      });

      const result = await res.json();
      if (res.ok && result.success) {
        setFeedback(`Success! A support ticket has been created in Salesforce (Case Ref: ${result.data.caseNumber || "SF-CASE-1002"}). An Agentforce agent will reach out shortly.`);
        setIssueText("");
        setTimeout(() => {
          setActiveCaseOrderId(null);
          setFeedback(null);
        }, 5000);
      } else {
        setFeedback(`Error: ${result.error || "Failed to create support ticket."}`);
      }
    } catch (err: any) {
      setFeedback(`Error: ${err.message || "Network issue."}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center shadow-sm flex flex-col items-center justify-center space-y-4">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-400">
            🗒️
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-800">No orders found</h3>
            <p className="text-xs text-gray-500 max-w-sm mt-1 mx-auto">
              You haven't placed any grocery orders yet. Once you complete a purchase, your orders will show up here.
            </p>
          </div>
          <a
            href="/"
            className="px-6 py-2.5 bg-[#007A33] hover:bg-[#005e26] text-white text-xs font-bold rounded-full transition-all shadow-sm"
          >
            Start Shopping
          </a>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const isCaseOpen = activeCaseOrderId === order.id;

            return (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                {/* Order header row */}
                <div className="bg-gray-50 px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 text-xs">
                  <div className="flex space-x-6">
                    <div>
                      <span className="text-gray-400 font-semibold block uppercase text-[10px]">Date Placed</span>
                      <span className="font-bold text-gray-700">
                        {new Date(order.createdAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400 font-semibold block uppercase text-[10px]">Order ID</span>
                      <span className="font-mono font-bold text-gray-500 uppercase">
                        {order.id.substring(0, 8)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-400 font-semibold block uppercase text-[10px]">Total Paid</span>
                      <span className="font-black text-gray-900">£{order.total.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Status Indicator */}
                  <div>
                    <span
                      className={`font-extrabold px-3 py-1 rounded-full uppercase tracking-wider text-[10px] ${
                        order.status === "DELIVERED"
                          ? "bg-green-100 text-green-700"
                          : order.status === "SHIPPED"
                          ? "bg-blue-100 text-blue-700"
                          : order.status === "CONFIRMED"
                          ? "bg-yellow-100 text-amber-800"
                          : "bg-gray-100 text-gray-500 animate-pulse"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>

                {/* Order items listing */}
                <div className="p-6 divide-y divide-gray-100 space-y-4">
                  <div className="pb-4 space-y-3">
                    {order.items.map((item) => {
                      const firstImg = item.product?.images.split(",")[0] || "https://picsum.photos/100";
                      return (
                        <div key={item.id} className="flex items-center justify-between text-xs gap-4">
                          <div className="flex items-center space-x-3 min-w-0">
                            <img
                              src={firstImg}
                              alt=""
                              className="w-10 h-10 object-cover rounded-lg border border-gray-100 shrink-0"
                            />
                            <div className="min-w-0">
                              <span className="font-bold text-gray-800 truncate block">
                                {item.product?.name || "Unknown Product"}
                              </span>
                              <span className="text-gray-400 text-[10px] block">
                                Qty: {item.quantity} × £{item.priceAtPurchase.toFixed(2)}
                              </span>
                            </div>
                          </div>
                          <span className="font-bold text-gray-700">
                            £{(item.priceAtPurchase * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Customer action controls */}
                  <div className="pt-4 flex flex-wrap gap-4 items-center justify-between text-xs">
                    <div className="text-gray-400 font-medium">
                      <span>Delivery Slot: {order.deliverySlot}</span>
                    </div>

                    <div className="flex space-x-3">
                      <button
                        onClick={() => handleReorder(order.items)}
                        className="px-5 py-2 bg-[#007A33] hover:bg-[#005e26] text-white font-extrabold rounded-full transition-colors flex items-center space-x-1.5 shadow-sm"
                      >
                        <ShoppingTrolleyIcon className="w-4 h-4 text-[#FFCD00]" />
                        <span>Re-order list</span>
                      </button>

                      <button
                        onClick={() => {
                          setActiveCaseOrderId(isCaseOpen ? null : order.id);
                          setFeedback(null);
                        }}
                        className="px-5 py-2 border border-gray-200 hover:border-blue-200 text-gray-600 hover:text-blue-600 font-bold rounded-full transition-colors bg-white"
                      >
                        {isCaseOpen ? "Cancel Support" : "Contact Support"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Salesforce support modal */}
                {isCaseOpen && (
                  <div className="px-6 pb-6 pt-2 border-t border-gray-100 bg-blue-50 bg-opacity-40 animate-slideDown">
                    <form onSubmit={handleCreateCaseSubmit} className="max-w-xl space-y-3.5">
                      <h4 className="text-xs font-bold text-blue-900 flex items-center space-x-1">
                        <span>💬</span>
                        <span>Open a Support Case in Salesforce (Agentforce)</span>
                      </h4>
                      <div className="space-y-1">
                        <textarea
                          placeholder="Describe the issue with your order (missing item, damaged item, late delivery)..."
                          value={issueText}
                          onChange={(e) => setIssueText(e.target.value)}
                          rows={2}
                          className="w-full text-xs bg-white border border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
                          required
                        />
                      </div>

                      {feedback && (
                        <p className={`text-xs font-bold ${feedback.startsWith("Success") ? "text-green-700 animate-pulse" : "text-red-600"}`}>
                          {feedback}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={submitting || !issueText.trim()}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 px-5 rounded-lg transition-colors disabled:bg-gray-200 disabled:text-gray-400"
                      >
                        {submitting ? "Opening Case..." : "File Case / Send to Agentforce"}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/useCart";
import { useSession } from "next-auth/react";

interface PaymentFormProps {
  address: string;
  deliverySlot: string;
  onPaymentSuccess: (orderId: string) => void;
}

export default function PaymentForm({ address, deliverySlot, onPaymentSuccess }: PaymentFormProps) {
  const router = useRouter();
  const { data: session } = useSession();
  const isAuthenticated = !!session;

  const { items, getCartSubtotal, getDeliveryFee, clearCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Card Form State
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvc, setCardCvc] = useState("");

  const subtotal = getCartSubtotal();
  const deliveryFee = getDeliveryFee();
  const total = subtotal + deliveryFee;

  // Simple formatting helper
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "").substring(0, 16);
    const formatted = val.replace(/(\d{4})(?=\d)/g, "$1 ");
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "").substring(0, 4);
    let formatted = val;
    if (val.length > 2) {
      formatted = `${val.substring(0, 2)}/${val.substring(2)}`;
    }
    setCardExpiry(formatted);
  };

  const handleCvcChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "").substring(0, 3);
    setCardCvc(val);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address || !deliverySlot) {
      setError("Please select address and delivery slot first.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Submit pending order to Backend API
      const orderItems = items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
      }));

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: orderItems,
          address,
          deliverySlot,
        }),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        throw new Error(result.error || "Failed to create pending order");
      }

      const { orderId, clientSecret } = result.data;

      // 2. Process mock/test payment confirmation
      // If it's a mock secret, trigger the webhook to confirm and decrease stock
      if (clientSecret.startsWith("pi_mock_")) {
        console.log("[PaymentForm] Mock Stripe secret detected. Simulating webhook success trigger.");
        
        const webhookRes = await fetch("/api/webhooks/stripe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "payment_intent.succeeded",
            data: {
              object: {
                id: clientSecret.replace("pi_mock_secret_", "ch_mock_"),
                metadata: { orderId },
              },
            },
          }),
        });

        if (!webhookRes.ok) {
          throw new Error("Stripe webhook simulation failed.");
        }
      } else {
        // If a real clientSecret exists, in production we would run:
        // stripe.confirmCardPayment(clientSecret, { payment_method: { ... } })
        // For development fallback, we treat it as auto-approved.
        console.log("[PaymentForm] Real client secret present. Simulating auto-approval webhook.");
        await fetch("/api/webhooks/stripe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "payment_intent.succeeded",
            data: {
              object: {
                id: "ch_live_simulated_" + Math.random().toString(36).substring(2),
                metadata: { orderId },
              },
            },
          }),
        });
      }

      // 3. Clear cart client-side & in DB
      await clearCart(isAuthenticated);

      // 4. Fire success callback
      onPaymentSuccess(orderId);
    } catch (err: any) {
      console.error("[PaymentForm] Checkout failed:", err);
      setError(err.message || "An unexpected error occurred during payment processing.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-6">
      <div className="border-b border-gray-100 pb-3">
        <h3 className="font-extrabold text-sm text-gray-800">3. Payment Details</h3>
        <p className="text-[10px] text-gray-400 mt-0.5">Stripe secure payment integration (Test Mode)</p>
      </div>

      <form onSubmit={handlePaymentSubmit} className="space-y-4">
        {/* Card Name */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Cardholder Name</label>
          <input
            type="text"
            placeholder="e.g. John Doe"
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
            className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
            required
          />
        </div>

        {/* Card Number */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Card Number</label>
          <div className="relative">
            <input
              type="text"
              placeholder="4242 4242 4242 4242"
              value={cardNumber}
              onChange={handleCardNumberChange}
              className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg pl-3 pr-10 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#007A33] font-mono tracking-widest"
              required
            />
            <span className="absolute right-3 top-2.5 text-lg">💳</span>
          </div>
        </div>

        {/* Expiry & CVC */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Expiry Date</label>
            <input
              type="text"
              placeholder="MM/YY"
              value={cardExpiry}
              onChange={handleExpiryChange}
              className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">CVC</label>
            <input
              type="text"
              placeholder="123"
              value={cardCvc}
              onChange={handleCvcChange}
              className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#007A33] font-mono"
              required
            />
          </div>
        </div>

        {error && <p className="text-xs font-bold text-red-600 pt-2">{error}</p>}

        <div className="pt-4">
          <button
            type="submit"
            disabled={loading || items.length === 0}
            className="w-full bg-[#007A33] hover:bg-[#005e26] text-white font-extrabold py-3.5 rounded-full block transition-all shadow-md text-sm scale-100 active:scale-95 disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? "Authorising Card..." : `Pay £${total.toFixed(2)}`}
          </button>
        </div>
      </form>
    </div>
  );
}

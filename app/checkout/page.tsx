"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/hooks/useCart";
import AddressForm from "@/components/checkout/AddressForm";
import PaymentForm from "@/components/checkout/PaymentForm";
import { ShoppingTrolleyIcon, MapPinIcon } from "@/components/layout/Icons";

const DELIVERY_SLOTS = [
  { id: "slot1", label: "Tomorrow, 08:00 - 10:00", fee: 3.5 },
  { id: "slot2", label: "Tomorrow, 12:00 - 14:00", fee: 2.0 },
  { id: "slot3", label: "Tomorrow, 18:00 - 20:00", fee: 4.0 },
  { id: "slot4", label: "Wednesday, 09:00 - 11:00", fee: 1.5 },
  { id: "slot5", label: "Wednesday, 14:00 - 16:00", fee: 2.5 },
  { id: "slot6", label: "Thursday, 10:00 - 12:00", fee: 0.0 },
];

export default function CheckoutPage() {
  const router = useRouter();
  const {
    items,
    getCartSubtotal,
    getDeliveryFee,
    postcode,
    deliverySlot,
    setDeliverySlot,
  } = useCart();

  const [address, setAddress] = useState("");
  const [successOrderId, setSuccessOrderId] = useState<string | null>(null);

  // If cart is empty, show warning
  const subtotal = getCartSubtotal();
  const deliveryFee = getDeliveryFee();
  const total = subtotal + deliveryFee;

  const handlePaymentSuccess = (orderId: string) => {
    setSuccessOrderId(orderId);
  };

  if (successOrderId) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-[#007A33] text-4xl font-bold mx-auto border border-green-100 shadow-sm animate-bounce">
          ✓
        </div>
        <div className="space-y-2">
          <span className="bg-[#FFCD00] text-[#007A33] text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider">
            Order Confirmed
          </span>
          <h1 className="text-3xl font-black text-gray-800 tracking-tight mt-2">Thank you for your order!</h1>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            Your payment was processed successfully. A confirmation email and tracking link has been sent.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm text-left text-xs divide-y divide-gray-100 space-y-3">
          <div className="flex justify-between pt-1">
            <span className="text-gray-400 font-semibold">Order Reference:</span>
            <span className="font-extrabold text-gray-800 tracking-wider uppercase">{successOrderId.substring(0, 8)}</span>
          </div>
          <div className="flex justify-between pt-3">
            <span className="text-gray-400 font-semibold">Delivery Slot:</span>
            <span className="font-bold text-[#007A33]">{deliverySlot || "Standard Delivery"}</span>
          </div>
          <div className="flex justify-between pt-3">
            <span className="text-gray-400 font-semibold">Delivery Address:</span>
            <span className="font-medium text-gray-800 max-w-[250px] truncate text-right" title={address}>
              {address}
            </span>
          </div>
          <div className="flex justify-between pt-3 font-extrabold text-sm text-gray-800">
            <span>Total Paid:</span>
            <span>£{total.toFixed(2)}</span>
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/account/orders"
            className="px-6 py-3 bg-[#007A33] hover:bg-[#005e26] text-white text-xs font-black rounded-full transition-all shadow-sm"
          >
            Track Order / View History
          </Link>
          <Link
            href="/"
            className="px-6 py-3 bg-white border border-gray-200 text-gray-700 hover:text-[#007A33] text-xs font-bold rounded-full transition-all shadow-sm"
          >
            Return to Homepage
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 mx-auto">
          <ShoppingTrolleyIcon className="w-10 h-10" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-800">Your Trolley is Empty</h2>
          <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
            You must add items to your trolley before proceeding to checkout.
          </p>
        </div>
        <Link
          href="/"
          className="inline-block px-6 py-2.5 bg-[#007A33] hover:bg-[#005e26] text-white text-xs font-bold rounded-full transition-all shadow-sm"
        >
          Browse Groceries
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Checkout header banner */}
      <div className="border-b border-gray-200 pb-5 mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">Checkout</h1>
          <p className="text-xs text-gray-400 font-semibold mt-0.5">Secure payment & delivery slot selection</p>
        </div>
        <Link href="/" className="text-xs text-[#007A33] hover:underline font-bold">
          ← Back to store
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Columns: Inputs flow */}
        <div className="lg:col-span-2 space-y-6">
          {/* Step 1: AddressForm */}
          <AddressForm onSelectAddress={setAddress} selectedAddress={address} />

          {/* Step 2: Delivery Slot booking */}
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-4">
            <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
              <h3 className="font-extrabold text-sm text-gray-800">2. Book Delivery Slot</h3>
              {postcode && (
                <span className="text-[10px] bg-[#eefcf3] border border-green-100 text-[#007A33] font-bold px-2 py-0.5 rounded-lg flex items-center">
                  <MapPinIcon className="w-3 h-3 mr-0.5" /> {postcode}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DELIVERY_SLOTS.map((slot) => {
                const isSelected = deliverySlot === slot.label;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    onClick={() => setDeliverySlot(slot.label)}
                    className={`w-full p-4 rounded-xl border text-left text-xs transition-all ${
                      isSelected
                        ? "border-[#007A33] bg-[#eefcf3] ring-1 ring-[#007A33]"
                        : "border-gray-200 hover:border-gray-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-gray-800">{slot.label}</span>
                      <span className={slot.fee === 0 ? "text-[#007A33]" : "text-gray-600"}>
                        {slot.fee === 0 ? "FREE" : `£${slot.fee.toFixed(2)}`}
                      </span>
                    </div>
                    {slot.fee === 0 && (
                      <p className="text-[10px] text-green-600 font-semibold mt-1">Super Saver Slot</p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Payment details */}
          {address && deliverySlot ? (
            <PaymentForm
              address={address}
              deliverySlot={deliverySlot}
              onPaymentSuccess={handlePaymentSuccess}
            />
          ) : (
            <div className="bg-gray-50 rounded-2xl border border-gray-200 border-dashed p-6 text-center text-xs text-gray-400 font-semibold">
              Please enter your delivery address and book a slot to unlock payment actions.
            </div>
          )}
        </div>

        {/* Right Column: Order summary block */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-6">
            <h3 className="font-extrabold text-sm text-gray-800 border-b border-gray-100 pb-3">
              Trolley Summary
            </h3>

            {/* Items summary */}
            <div className="divide-y divide-gray-100 max-h-[220px] overflow-y-auto pr-2 scrollbar-thin">
              {items.map((item) => {
                const productImages = item.product.images.split(",");
                const firstImage = productImages[0] || "https://picsum.photos/100";

                return (
                  <div key={item.productId} className="flex items-center space-x-3 py-3">
                    <img
                      src={firstImage}
                      alt={item.product.name}
                      className="w-10 h-10 object-cover rounded-lg border border-gray-100 shrink-0"
                    />
                    <div className="flex-grow min-w-0">
                      <h4 className="text-xs font-bold text-gray-800 truncate" title={item.product.name}>
                        {item.product.name}
                      </h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        Qty: {item.quantity} × £{item.product.price.toFixed(2)}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-gray-800 shrink-0">
                      £{(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Calculations */}
            <div className="space-y-2 border-t border-gray-100 pt-4">
              <div className="flex justify-between text-xs text-gray-500 font-semibold">
                <span>Subtotal</span>
                <span>£{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs text-gray-500 font-semibold">
                <span>Delivery Booking</span>
                {deliveryFee === 0 ? (
                  <span className="text-[#007A33] font-bold">FREE</span>
                ) : (
                  <span>£{deliveryFee.toFixed(2)}</span>
                )}
              </div>
              <div className="flex justify-between text-sm font-black text-gray-800 border-t border-gray-200 pt-3">
                <span>Total Amount</span>
                <span>£{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

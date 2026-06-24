"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

interface Address {
  id: string;
  line1: string;
  line2?: string | null;
  city: string;
  postcode: string;
  isDefault: boolean;
}

interface AddressesClientProps {
  initialAddresses: Address[];
}

export default function AddressesClient({ initialAddresses }: AddressesClientProps) {
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>(initialAddresses);
  const [loading, setLoading] = useState(false);

  // Form state
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [postcode, setPostcode] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!line1 || !city || !postcode) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          line1,
          line2: line2 || null,
          city,
          postcode: postcode.toUpperCase(),
        }),
      });

      const result = await res.json();
      if (res.ok && result.success) {
        setAddresses((prev) => [...prev, result.data]);
        setLine1("");
        setLine2("");
        setCity("");
        setPostcode("");
        router.refresh();
      } else {
        setError(result.error || "Failed to save address");
      }
    } catch (err: any) {
      setError(err.message || "Failed to reach server");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this address?")) return;

    try {
      const res = await fetch(`/api/addresses/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setAddresses((prev) => prev.filter((a) => a.id !== id));
        router.refresh();
      }
    } catch (err) {
      console.error("Failed to delete address:", err);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* Addresses List column */}
      <div className="md:col-span-2 space-y-4">
        <h3 className="text-sm font-black text-gray-800 border-b border-gray-100 pb-2.5 mb-4">
          Saved Delivery Locations
        </h3>

        {addresses.length === 0 ? (
          <p className="text-xs text-gray-500 italic py-6 text-center bg-gray-50 rounded-2xl border border-gray-100">
            No saved delivery addresses found. Add one on the right to speed up checkout.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="bg-white rounded-2xl border border-gray-150 p-5 shadow-sm relative space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-xl">📍</span>
                    {addr.isDefault && (
                      <span className="bg-[#007A33] text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider">
                        Default
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-bold text-gray-800 pt-2 leading-tight">
                    {addr.line1} {addr.line2 && `(${addr.line2})`}
                  </div>
                  <div className="text-[11px] text-gray-500 mt-1">
                    {addr.city}, {addr.postcode}
                  </div>
                </div>

                <div className="pt-3 flex justify-end">
                  <button
                    onClick={() => handleDelete(addr.id)}
                    className="text-[10px] font-bold text-red-500 hover:text-red-700 transition-colors"
                  >
                    Delete Address
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add New Form Column */}
      <div className="space-y-4">
        <h3 className="text-sm font-black text-gray-800 border-b border-gray-100 pb-2.5 mb-4">
          Add New Location
        </h3>

        <form onSubmit={handleSubmit} className="bg-gray-50 border border-gray-150 rounded-2xl p-5 space-y-3.5">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Line 1</label>
            <input
              type="text"
              placeholder="e.g. 123 High Street"
              value={line1}
              onChange={(e) => setLine1(e.target.value)}
              className="w-full text-xs bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Line 2 (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Flat 4B"
              value={line2}
              onChange={(e) => setLine2(e.target.value)}
              className="w-full text-xs bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">City</label>
            <input
              type="text"
              placeholder="e.g. Leeds"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full text-xs bg-white border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Postcode</label>
            <input
              type="text"
              placeholder="e.g. LS1 2TB"
              value={postcode}
              onChange={(e) => setPostcode(e.target.value)}
              className="w-full text-xs bg-white border border-gray-200 rounded-lg px-3 py-2 uppercase focus:outline-none focus:ring-2 focus:ring-[#007A33]"
              required
            />
          </div>

          {error && <p className="text-[11px] font-bold text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#007A33] hover:bg-[#005e26] text-white font-extrabold py-2.5 rounded-xl block transition-colors text-xs shadow-sm disabled:bg-gray-200 disabled:text-gray-400"
          >
            {loading ? "Saving..." : "Add Address"}
          </button>
        </form>
      </div>
    </div>
  );
}

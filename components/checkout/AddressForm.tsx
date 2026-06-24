"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";

interface Address {
  id: string;
  line1: string;
  line2?: string | null;
  city: string;
  postcode: string;
  isDefault: boolean;
}

interface AddressFormProps {
  onSelectAddress: (addressStr: string) => void;
  selectedAddress: string;
}

export default function AddressForm({ onSelectAddress, selectedAddress }: AddressFormProps) {
  const { data: session } = useSession();
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<"select" | "create">("create");

  // Form inputs state
  const [line1, setLine1] = useState("");
  const [line2, setLine2] = useState("");
  const [city, setCity] = useState("");
  const [postcode, setPostcode] = useState("");

  // Fetch saved addresses if logged in
  useEffect(() => {
    if (session) {
      setLoading(true);
      fetch("/api/addresses")
        .then((res) => res.json())
        .then((result) => {
          if (result.success && result.data && result.data.length > 0) {
            setSavedAddresses(result.data);
            setMode("select");
            // Auto select default address
            const defAddr = result.data.find((a: Address) => a.isDefault) || result.data[0];
            const addrString = `${defAddr.line1}${defAddr.line2 ? `, ${defAddr.line2}` : ""}, ${defAddr.city}, ${defAddr.postcode}`;
            onSelectAddress(addrString);
          }
        })
        .catch((err) => console.error("Error fetching addresses:", err))
        .finally(() => setLoading(false));
    }
  }, [session]);

  const handleSavedAddressSelect = (addr: Address) => {
    const addrString = `${addr.line1}${addr.line2 ? `, ${addr.line2}` : ""}, ${addr.city}, ${addr.postcode}`;
    onSelectAddress(addrString);
  };

  const handleCreateAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!line1 || !city || !postcode) return;

    const newAddrStr = `${line1}${line2 ? `, ${line2}` : ""}, ${city}, ${postcode.toUpperCase()}`;
    onSelectAddress(newAddrStr);

    // If logged in, save to DB in background
    if (session) {
      fetch("/api/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ line1, line2, city, postcode: postcode.toUpperCase() }),
      })
        .then((res) => res.json())
        .then((result) => {
          if (result.success) {
            // Append and switch back to list
            setSavedAddresses((prev) => [...prev, result.data]);
            setMode("select");
          }
        })
        .catch((err) => console.error("Error saving address:", err));
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm space-y-6">
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <h3 className="font-extrabold text-sm text-gray-800">1. Delivery Address</h3>
        {session && savedAddresses.length > 0 && (
          <button
            onClick={() => setMode(mode === "select" ? "create" : "select")}
            className="text-xs text-[#007A33] hover:underline font-bold"
          >
            {mode === "select" ? "Add New Address" : "Use Saved Addresses"}
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center space-x-2 py-4 justify-center">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-[#007A33]" />
          <span className="text-xs text-gray-500">Loading delivery details...</span>
        </div>
      ) : mode === "select" && savedAddresses.length > 0 ? (
        /* Select mode list */
        <div className="grid grid-cols-1 gap-3">
          {savedAddresses.map((addr) => {
            const addrString = `${addr.line1}${addr.line2 ? `, ${addr.line2}` : ""}, ${addr.city}, ${addr.postcode}`;
            const isSelected = selectedAddress === addrString;

            return (
              <button
                key={addr.id}
                type="button"
                onClick={() => handleSavedAddressSelect(addr)}
                className={`w-full text-left p-4 rounded-xl border text-xs flex items-start justify-between transition-all ${
                  isSelected
                    ? "border-[#007A33] bg-[#eefcf3] ring-1 ring-[#007A33]"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div>
                  <p className="font-bold text-gray-800">
                    {addr.line1} {addr.line2 && `(${addr.line2})`}
                  </p>
                  <p className="text-gray-500 mt-0.5">
                    {addr.city}, {addr.postcode}
                  </p>
                  {addr.isDefault && (
                    <span className="inline-block mt-2 bg-[#007A33] text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider">
                      Default
                    </span>
                  )}
                </div>
                <div
                  className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                    isSelected ? "border-[#007A33] bg-[#007A33] text-white" : "border-gray-300"
                  }`}
                >
                  {isSelected && <span className="text-[10px] font-black">✓</span>}
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        /* Create address input form */
        <form onSubmit={handleCreateAddressSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Address Line 1</label>
              <input
                type="text"
                placeholder="e.g. 123 High Street"
                value={line1}
                onChange={(e) => setLine1(e.target.value)}
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Address Line 2 (Optional)</label>
              <input
                type="text"
                placeholder="e.g. Flat 4B"
                value={line2}
                onChange={(e) => setLine2(e.target.value)}
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Town / City</label>
              <input
                type="text"
                placeholder="e.g. Leeds"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Postcode</label>
              <input
                type="text"
                placeholder="e.g. LS1 2TB"
                value={postcode}
                onChange={(e) => setPostcode(e.target.value)}
                className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 uppercase focus:outline-none focus:ring-2 focus:ring-[#007A33]"
                required
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="bg-[#007A33] hover:bg-[#005e26] text-white font-extrabold text-xs px-6 py-2.5 rounded-lg transition-colors shadow-sm"
            >
              Use This Address
            </button>
          </div>
        </form>
      )}

      {selectedAddress && (
        <div className="bg-[#eefcf3] p-4 rounded-xl border border-green-100 flex items-center justify-between text-xs">
          <div>
            <span className="text-[10px] font-extrabold text-[#007A33] uppercase block mb-0.5">Selected Delivery Target</span>
            <span className="font-bold text-gray-800">{selectedAddress}</span>
          </div>
          <span className="text-xl text-[#007A33]">📍</span>
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

interface User {
  id: string;
  email: string;
  name?: string | null;
  role: string;
  createdAt: string | Date;
}

interface ProfileClientProps {
  user: User;
}

export default function ProfileClient({ user }: ProfileClientProps) {
  const router = useRouter();
  const [name, setName] = useState(user.name || "");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });

      const result = await res.json();
      if (res.ok && result.success) {
        setFeedback("Success! Your profile details have been saved and synced to Salesforce contact records.");
        router.refresh();
      } else {
        setFeedback(`Error: ${result.error || "Failed to update profile."}`);
      }
    } catch (err: any) {
      setFeedback(`Error: ${err.message || "Failed to connect to server."}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm max-w-xl space-y-6">
      <h3 className="text-sm font-black text-gray-800 border-b border-gray-100 pb-2.5 mb-4">
        Personal Details
      </h3>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email read only */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Email Address (Primary)</label>
          <input
            type="email"
            value={user.email}
            className="w-full text-xs bg-gray-50 text-gray-400 border border-gray-200 rounded-lg px-3 py-2.5 cursor-not-allowed"
            disabled
          />
        </div>

        {/* Name input */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Full Name</label>
          <input
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#007A33]"
            required
          />
        </div>

        {/* Member since */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Account Type / Registered</label>
          <div className="text-xs text-gray-600 bg-gray-50 border border-gray-100 rounded-lg px-3 py-2.5 flex items-center justify-between">
            <span className="font-extrabold text-[#007A33] uppercase">{user.role} Account</span>
            <span className="text-[11px] text-gray-400">
              Registered: {new Date(user.createdAt).toLocaleDateString("en-GB")}
            </span>
          </div>
        </div>

        {feedback && (
          <p className={`text-[11px] font-bold ${feedback.startsWith("Success") ? "text-green-700 animate-pulse" : "text-red-600"}`}>
            {feedback}
          </p>
        )}

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading || name.trim() === user.name}
            className="bg-[#007A33] hover:bg-[#005e26] text-white font-extrabold py-2.5 px-6 rounded-full text-xs shadow-sm disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            {loading ? "Syncing..." : "Update Details"}
          </button>
        </div>
      </form>
    </div>
  );
}

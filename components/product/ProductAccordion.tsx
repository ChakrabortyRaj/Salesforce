"use client";

import React, { useState } from "react";

interface ProductAccordionProps {
  description: string;
  isOrganic: boolean;
}

export default function ProductAccordion({ description, isOrganic }: ProductAccordionProps) {
  const [activeTab, setActiveTab] = useState<string>("description");

  const tabs = [
    { id: "description", label: "Description" },
    { id: "nutrition", label: "Nutrition & Specs" },
    { id: "storage", label: "Storage & Safety" },
    { id: "support", label: "Agentforce Support" },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Tab Navigation */}
      <div className="flex border-b border-gray-100 bg-gray-50 overflow-x-auto scrollbar-none">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3.5 text-xs font-bold transition-all border-b-2 shrink-0 ${
              activeTab === tab.id
                ? "border-[#007A33] text-[#007A33] bg-white font-extrabold"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-100 bg-opacity-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      <div className="p-6 text-sm text-gray-600 leading-relaxed min-h-[140px]">
        {activeTab === "description" && (
          <div className="space-y-3">
            <p>{description}</p>
            {isOrganic && (
              <div className="bg-[#eefcf3] border border-green-100 p-3.5 rounded-xl text-xs text-[#007A33] font-semibold flex items-center space-x-2">
                <span>🌿</span>
                <span>This product is certified 100% organic, containing zero artificial additives or pesticides.</span>
              </div>
            )}
          </div>
        )}

        {activeTab === "nutrition" && (
          <div className="space-y-4">
            <p className="text-xs text-gray-500 font-medium">Typical nutritional values per 100g/ml:</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 text-center">
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Energy</span>
                <span className="text-sm font-black text-gray-800">340 kJ / 81 kcal</span>
              </div>
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 text-center">
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Fat</span>
                <span className="text-sm font-black text-gray-800">1.2g</span>
              </div>
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 text-center">
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Carbs</span>
                <span className="text-sm font-black text-gray-800">12.5g</span>
              </div>
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-100 text-center">
                <span className="text-[10px] text-gray-400 font-bold uppercase block">Protein</span>
                <span className="text-sm font-black text-gray-800">4.1g</span>
              </div>
            </div>
            <p className="text-xs text-gray-400">
              *Disclaimer: Nutritional content may vary slightly based on seasonal yields. Always read labels upon delivery.
            </p>
          </div>
        )}

        {activeTab === "storage" && (
          <div className="space-y-2 text-xs">
            <h4 className="font-bold text-gray-700">Storage Instructions</h4>
            <p>Keep refrigerated below 5°C. Once opened, consume within 3 days and do not exceed the Use By date.</p>
            <h4 className="font-bold text-gray-700 pt-2">Safety Warning</h4>
            <p>Always wash raw products before cooking or consumption. Keep packaging away from babies and small children.</p>
          </div>
        )}

        {activeTab === "support" && (
          <div className="space-y-3 text-xs">
            <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl text-blue-800 space-y-2">
              <h4 className="font-extrabold text-sm flex items-center space-x-1.5">
                <span>🤖</span>
                <span>Salesforce Agentforce Assisted Support</span>
              </h4>
              <p className="leading-relaxed text-blue-900">
                This store is fully integrated with Salesforce Agentforce. Our AI-driven service agent is configured to assist you with order status, tracking updates, delivery slot rescheduling, refunds, and product questions.
              </p>
              <div className="pt-1.5">
                <span className="bg-blue-600 text-white font-extrabold px-2.5 py-1 rounded text-[10px]">
                  Agentforce Ready
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

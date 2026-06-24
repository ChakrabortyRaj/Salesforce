"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronRightIcon } from "../layout/Icons";

const SLIDES = [
  {
    id: 1,
    title: "Summer BBQ Extravaganza!",
    description: "Get fire-ready with our selection of sizzling meats, fresh salads, and ice-cold beverages. Rollback prices across the range.",
    cta: "Shop BBQ Range",
    link: "/categories/meat-poultry",
    bgClass: "from-red-600 via-orange-500 to-amber-400 text-white",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=600&auto=format&fit=crop",
  },
  {
    id: 2,
    title: "Big Brand Rollbacks",
    description: "Save on everyday essentials from your favorite brands. Look for the famous red banner to lock in massive savings.",
    cta: "View All Deals",
    link: "/search?q=rollback",
    bgClass: "from-yellow-400 via-amber-500 to-[#007A33] text-white",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=600&auto=format&fit=crop",
  },
  {
    id: 3,
    title: "Taste the Fresh Difference",
    description: "100% Organic produce sourced locally. Hand-picked, super fresh, and delivered right to your kitchen step.",
    cta: "Explore Organic",
    link: "/categories/fresh-fruit-veg",
    bgClass: "from-[#007A33] via-green-600 to-emerald-400 text-white",
    image: "https://images.unsplash.com/photo-1610348725531-843dff163e2c?q=80&w=600&auto=format&fit=crop",
  },
];

export default function HomeHero() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full rounded-3xl overflow-hidden shadow-xl border border-gray-100 bg-white">
      <div className="relative h-[280px] sm:h-[350px] md:h-[400px] w-full flex items-center overflow-hidden">
        {SLIDES.map((slide, index) => {
          const isActive = index === currentSlide;
          return (
            <div
              key={slide.id}
              className={`absolute inset-0 w-full h-full flex flex-col md:flex-row items-center justify-between transition-all duration-700 ease-in-out ${
                isActive ? "opacity-100 translate-x-0 pointer-events-auto" : "opacity-0 translate-x-12 pointer-events-none"
              }`}
            >
              {/* Promo Text */}
              <div className={`w-full md:w-1/2 h-full p-8 md:p-12 flex flex-col justify-center bg-gradient-to-r ${slide.bgClass}`}>
                <span className="bg-white bg-opacity-20 text-white font-extrabold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider self-start mb-4 backdrop-blur-sm">
                  Special Offer
                </span>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-none mb-3">
                  {slide.title}
                </h2>
                <p className="text-sm sm:text-base text-white text-opacity-90 max-w-md font-medium mb-6">
                  {slide.description}
                </p>
                <Link
                  href={slide.link}
                  className="bg-white hover:bg-gray-100 text-gray-900 font-extrabold text-sm px-6 py-3 rounded-full shadow-md flex items-center space-x-2 transition-all self-start scale-100 active:scale-95"
                >
                  <span>{slide.cta}</span>
                  <ChevronRightIcon className="w-4 h-4 text-gray-800" />
                </Link>
              </div>

              {/* Promo Image */}
              <div className="hidden md:block w-1/2 h-full relative">
                <img
                  src={slide.image}
                  alt={slide.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black from-opacity-10 via-transparent to-transparent pointer-events-none" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Dots Indicator */}
      <div className="absolute bottom-5 left-1/2 transform -translate-x-1/2 flex space-x-2.5 z-20">
        {SLIDES.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentSlide ? "bg-white scale-125 w-6" : "bg-white bg-opacity-40 hover:bg-opacity-70"
            }`}
            title={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}

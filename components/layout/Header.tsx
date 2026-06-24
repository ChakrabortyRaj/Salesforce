"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useCart } from "@/hooks/useCart";
import { useWishlist } from "@/hooks/useWishlist";
import { 
  ShoppingTrolleyIcon, 
  SearchIcon, 
  MapPinIcon, 
  UserIcon, 
  HeartIcon, 
  ChevronDownIcon,
  XIcon,
  MenuIcon
} from "./Icons";
import CartDrawer from "../cart/CartDrawer";

// Custom icons since we want to avoid extra SVG assets imports
export default function Header() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, postcode, setPostcode, getCartCount, getCartSubtotal, fetchCart } = useCart();
  const { items: wishlistItems } = useWishlist();

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestionRef = useRef<HTMLDivElement>(null);

  // Postcode selector state
  const [showPostcodeModal, setShowPostcodeModal] = useState(false);
  const [tempPostcode, setTempPostcode] = useState("");

  // Cart drawer open state
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Mobile menu open state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Account dropdown state
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  // Fetch cart on mount if authenticated
  useEffect(() => {
    if (session) {
      fetchCart();
    }
  }, [session, fetchCart]);

  // Handle search autocomplete
  useEffect(() => {
    if (searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    const delayDebounceFn = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggestions?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const result = await res.json();
          if (result.success) {
            setSuggestions(result.data);
          }
        }
      } catch (error) {
        console.error("Failed to fetch search suggestions:", error);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  // Close suggestions and account dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suggestionRef.current && !suggestionRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setIsAccountOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSuggestionClick = (term: string) => {
    setSearchQuery(term);
    setShowSuggestions(false);
    router.push(`/search?q=${encodeURIComponent(term)}`);
  };

  const handlePostcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tempPostcode.trim()) {
      setPostcode(tempPostcode.trim().toUpperCase());
      setShowPostcodeModal(false);
    }
  };

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white shadow-md">
        {/* Top Green Bar */}
        <div className="bg-[#007A33] text-white px-4 py-2 text-xs flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <span className="font-semibold flex items-center">
              <MapPinIcon className="w-4 h-4 mr-1 text-[#FFCD00]" />
              {postcode ? `Postcode: ${postcode}` : "Select a postcode to view slot availability"}
            </span>
            <button 
              onClick={() => {
                setTempPostcode(postcode || "");
                setShowPostcodeModal(true);
              }}
              className="text-[#FFCD00] hover:underline font-bold"
            >
              Change
            </button>
          </div>
          <div className="hidden md:flex space-x-6">
            <Link href="/help" className="hover:underline">Help & Support</Link>
            <Link href="/track" className="hover:underline">Track Order</Link>
            <Link href="/store-locator" className="hover:underline">Store Locator</Link>
          </div>
        </div>

        {/* Main Header Row */}
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2 shrink-0">
            <span className="text-[#007A33] text-3xl font-black tracking-tighter italic">
              ASDA
            </span>
            <span className="bg-[#FFCD00] text-[#007A33] text-[10px] font-bold px-1.5 py-0.5 rounded leading-none">
              GROCERIES
            </span>
          </Link>

          {/* Search Bar - Desktop */}
          <form 
            onSubmit={handleSearchSubmit}
            className="hidden md:flex flex-1 max-w-2xl relative"
          >
            <input
              type="text"
              placeholder="Search thousands of products..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              className="w-full pl-4 pr-12 py-2.5 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#007A33] focus:border-transparent text-sm shadow-inner"
            />
            <button 
              type="submit"
              className="absolute right-1 top-1 bottom-1 px-4 bg-[#007A33] hover:bg-[#005e26] text-white rounded-full flex items-center justify-center transition-colors"
            >
              <SearchIcon className="w-4 h-4" />
            </button>

            {/* Autocomplete Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div 
                ref={suggestionRef}
                className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 py-2 animate-fadeIn"
              >
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm flex items-center space-x-2 text-gray-700"
                  >
                    <SearchIcon className="w-3.5 h-3.5 text-gray-400" />
                    <span>{suggestion}</span>
                  </button>
                ))}
              </div>
            )}
          </form>

          {/* Utility Actions */}
          <div className="flex items-center space-x-3 md:space-x-5 shrink-0">
            {/* Wishlist Link */}
            <Link 
              href="/account/wishlist" 
              className="relative p-2 text-gray-600 hover:text-[#007A33] rounded-full hover:bg-gray-100 transition-all"
              title="Saved Items"
            >
              <HeartIcon className="w-6 h-6" />
              {wishlistItems.length > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 bg-[#007A33] text-white text-[9px] rounded-full flex items-center justify-center font-bold">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Account Menu */}
            <div ref={accountRef} className="relative">
              {session ? (
                <button
                  onClick={() => setIsAccountOpen(!isAccountOpen)}
                  className="flex items-center space-x-1.5 p-1.5 rounded-full hover:bg-gray-100 transition-all text-gray-700 hover:text-[#007A33]"
                >
                  <div className="w-8 h-8 rounded-full bg-[#007A33] text-white flex items-center justify-center font-semibold text-sm">
                    {session.user?.name ? session.user.name[0].toUpperCase() : "U"}
                  </div>
                  <span className="hidden lg:inline text-sm font-medium text-gray-800">
                    {session.user?.name?.split(" ")[0]}
                  </span>
                  <ChevronDownIcon className="w-4 h-4 text-gray-500" />
                </button>
              ) : (
                <Link
                  href="/login"
                  className="flex items-center space-x-1 p-2 rounded-full hover:bg-gray-100 transition-all text-gray-700 hover:text-[#007A33]"
                >
                  <UserIcon className="w-6 h-6" />
                  <span className="hidden lg:inline text-sm font-semibold">Sign In / Register</span>
                </Link>
              )}

              {/* Account Dropdown Content */}
              {isAccountOpen && session && (
                <div className="absolute right-0 mt-2.5 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2.5 z-50 animate-fadeIn">
                  <div className="px-4 py-2 border-b border-gray-100 mb-2">
                    <p className="text-xs text-gray-500">Signed in as</p>
                    <p className="text-sm font-semibold text-gray-800 truncate">{session.user?.email}</p>
                  </div>
                  <Link 
                    href="/account/profile" 
                    onClick={() => setIsAccountOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#007A33]"
                  >
                    My Profile
                  </Link>
                  <Link 
                    href="/account/orders" 
                    onClick={() => setIsAccountOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#007A33]"
                  >
                    Order History
                  </Link>
                  <Link 
                    href="/account/addresses" 
                    onClick={() => setIsAccountOpen(false)}
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-[#007A33]"
                  >
                    Saved Addresses
                  </Link>
                  
                  {/* Admin dashboard panel option */}
                  {(session.user as any).role === "ADMIN" && (
                    <Link 
                      href="/admin/products" 
                      onClick={() => setIsAccountOpen(false)}
                      className="block px-4 py-2 text-sm font-semibold text-red-600 hover:bg-gray-50 border-t border-gray-100 mt-2"
                    >
                      Admin Dashboard
                    </Link>
                  )}

                  <button
                    onClick={() => {
                      setIsAccountOpen(false);
                      handleLogout();
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 border-t border-gray-100 mt-2 pt-2.5"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>

            {/* Cart Trigger */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="bg-[#007A33] hover:bg-[#005e26] text-white px-3.5 py-2.5 rounded-full flex items-center space-x-2 transition-all shadow-md group relative scale-100 active:scale-95"
            >
              <ShoppingTrolleyIcon className="w-5 h-5 group-hover:animate-bounce" />
              <span className="hidden md:inline text-sm font-semibold">Trolley</span>
              <span className="bg-[#FFCD00] text-[#007A33] text-xs font-bold px-2 py-0.5 rounded-full min-w-5 text-center">
                {getCartCount()}
              </span>
              <span className="hidden lg:inline text-xs border-l border-green-600 pl-2">
                £{getCartSubtotal().toFixed(2)}
              </span>
            </button>

            {/* Mobile Menu Trigger */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 md:hidden text-gray-700 hover:text-[#007A33] rounded-full hover:bg-gray-100"
            >
              <MenuIcon className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Mobile Search Row */}
        <div className="md:hidden px-4 pb-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search for groceries..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-4 pr-10 py-2 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#007A33] focus:border-transparent text-sm"
            />
            <button type="submit" className="absolute right-3 top-2 text-gray-500">
              <SearchIcon className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* Mobile Navigation Dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white py-3 px-4 shadow-inner space-y-3">
            <div className="flex flex-col space-y-2">
              <Link 
                href="/categories/fresh-fruit-veg" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2 text-sm font-medium text-gray-700 hover:text-[#007A33]"
              >
                Fresh Fruit & Veg
              </Link>
              <Link 
                href="/categories/bakery" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2 text-sm font-medium text-gray-700 hover:text-[#007A33]"
              >
                Bakery
              </Link>
              <Link 
                href="/categories/dairy-eggs" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2 text-sm font-medium text-gray-700 hover:text-[#007A33]"
              >
                Dairy & Eggs
              </Link>
              <Link 
                href="/categories/meat-poultry" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2 text-sm font-medium text-gray-700 hover:text-[#007A33]"
              >
                Meat & Poultry
              </Link>
              <Link 
                href="/categories/drinks" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2 text-sm font-medium text-gray-700 hover:text-[#007A33]"
              >
                Drinks
              </Link>
              <Link 
                href="/categories/frozen-food" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2 text-sm font-medium text-gray-700 hover:text-[#007A33]"
              >
                Frozen Food
              </Link>
              <Link 
                href="/categories/snacks-sweets" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="py-2 text-sm font-medium text-gray-700 hover:text-[#007A33]"
              >
                Snacks & Sweets
              </Link>
            </div>
            {!session && (
              <div className="border-t border-gray-100 pt-2 flex flex-col space-y-2">
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-center py-2 bg-[#007A33] text-white rounded-lg text-sm font-semibold"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-center py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-semibold"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Postcode Modal */}
      {showPostcodeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl relative animate-scaleUp">
            <button 
              onClick={() => setShowPostcodeModal(false)}
              className="absolute right-4 top-4 p-1 rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-700"
            >
              <XIcon className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Book Your Slot</h3>
            <p className="text-xs text-gray-500 mb-4">
              Enter your postcode to see slot availability and start shopping.
            </p>
            <form onSubmit={handlePostcodeSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="e.g. LS1 2TB"
                value={tempPostcode}
                onChange={(e) => setTempPostcode(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#007A33] text-sm uppercase font-semibold"
                required
              />
              <button
                type="submit"
                className="w-full bg-[#007A33] hover:bg-[#005e26] text-white font-bold py-2.5 rounded-lg text-sm transition-colors"
              >
                Set Postcode
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Cart Trolley Drawer */}
      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}

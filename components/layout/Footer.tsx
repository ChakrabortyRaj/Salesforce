import React from "react";
import Link from "next/link";
import AgentforceChat from "../salesforce/AgentforceChat";

export default function Footer() {
  return (
    <>
      <footer className="bg-gray-100 border-t border-gray-200 mt-12">
      {/* Upper Footer Links */}
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4">
            Customer Services
          </h4>
          <ul className="space-y-2.5 text-xs text-gray-600">
            <li>
              <Link href="/help" className="hover:text-[#007A33] hover:underline">
                Help Centre
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-[#007A33] hover:underline">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/refunds" className="hover:text-[#007A33] hover:underline">
                Refunds & Returns
              </Link>
            </li>
            <li>
              <Link href="/delivery-info" className="hover:text-[#007A33] hover:underline">
                Delivery Information
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4">
            About ASDA
          </h4>
          <ul className="space-y-2.5 text-xs text-gray-600">
            <li>
              <Link href="/about" className="hover:text-[#007A33] hover:underline">
                Our Story
              </Link>
            </li>
            <li>
              <Link href="/careers" className="hover:text-[#007A33] hover:underline">
                Careers
              </Link>
            </li>
            <li>
              <Link href="/press" className="hover:text-[#007A33] hover:underline">
                Press Centre
              </Link>
            </li>
            <li>
              <Link href="/sustainability" className="hover:text-[#007A33] hover:underline">
                Sustainability
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4">
            Shopping Tools
          </h4>
          <ul className="space-y-2.5 text-xs text-gray-600">
            <li>
              <Link href="/store-locator" className="hover:text-[#007A33] hover:underline">
                Store Locator
              </Link>
            </li>
            <li>
              <Link href="/recipes" className="hover:text-[#007A33] hover:underline">
                Recipes & Inspiration
              </Link>
            </li>
            <li>
              <Link href="/gift-cards" className="hover:text-[#007A33] hover:underline">
                ASDA Gift Cards
              </Link>
            </li>
            <li>
              <Link href="/postcode-check" className="hover:text-[#007A33] hover:underline">
                Delivery Postcode Check
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4">
            Download our App
          </h4>
          <p className="text-xs text-gray-600 mb-4 leading-relaxed">
            Shop on the go with the ASDA Groceries app. Available on iOS and Android.
          </p>
          <div className="flex flex-col space-y-2.5 max-w-[140px]">
            <a href="https://apple.co" target="_blank" rel="noreferrer" className="block">
              <span className="sr-only">Download on the App Store</span>
              <div className="bg-black text-white px-3 py-1.5 rounded-lg flex items-center justify-center space-x-1.5 hover:bg-gray-900 transition-colors">
                <span className="text-[9px] font-medium leading-none block text-left">
                  Download on the
                  <strong className="text-xs font-bold block leading-tight">App Store</strong>
                </span>
              </div>
            </a>
            <a href="https://play.google.com" target="_blank" rel="noreferrer" className="block">
              <span className="sr-only">Get it on Google Play</span>
              <div className="bg-black text-white px-3 py-1.5 rounded-lg flex items-center justify-center space-x-1.5 hover:bg-gray-900 transition-colors">
                <span className="text-[9px] font-medium leading-none block text-left">
                  GET IT ON
                  <strong className="text-xs font-bold block leading-tight">Google Play</strong>
                </span>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* Lower Copyright Row */}
      <div className="bg-gray-200 border-t border-gray-300 py-6 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-xs text-gray-500 space-y-4 md:space-y-0">
          <div>
            &copy; {new Date().getFullYear()} ASDA Groceries Ltd. All rights reserved.
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/privacy" className="hover:underline">Privacy Policy</Link>
            <Link href="/terms" className="hover:underline">Terms & Conditions</Link>
            <Link href="/cookies" className="hover:underline">Cookie Settings</Link>
            <Link href="/accessibility" className="hover:underline">Accessibility Statement</Link>
          </div>
        </div>
      </div>
      </footer>
      <AgentforceChat />
    </>
  );
}

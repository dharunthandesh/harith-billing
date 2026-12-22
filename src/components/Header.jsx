import React from 'react';
import { ShoppingCart, FileText, Sparkles, Layers, ShieldCheck, Printer } from 'lucide-react';
import { formatINR } from '../utils/numberToWords';

export default function Header({
  cartItems = [],
  onOpenCart,
  onOpenQuotation,
  totalProducts = 275,
  brandCount = 23
}) {
  const cartCount = cartItems.reduce((acc, item) => acc + (Number(item.quantity) || 1), 0);
  const cartSubtotal = cartItems.reduce((acc, item) => acc + (Number(item.price || 0) * (Number(item.quantity) || 1)), 0);

  return (
    <header className="no-print sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      {/* Top Notice Bar */}
      <div className="bg-harith-900 text-emerald-100 text-xs py-1.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-800 text-emerald-200 border border-emerald-700">
              OFFICIAL WHOLESALE EDITION
            </span>
            <span>Harith Garden & Pest Clinic — Technical Pest Management & Supplies</span>
          </div>
          <div className="flex items-center gap-4 text-[11px]">
            <span>📞 Direct: +91 94449 04349</span>
            <span>✉️ sales@harithclinic.com</span>
            <span>GSTIN: 33AAACH1234F1Z5</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex items-center justify-between gap-4">
          {/* Logo & Brand Info */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-harith-800 to-harith-900 text-white flex items-center justify-center shadow-md font-bold text-xl tracking-tight border border-emerald-700">
              HG
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                  Harith Garden & Pest Clinic
                </h1>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1" /> Authorized Distributor
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Quotation Builder & Automated Catalog Portal • {totalProducts} Products across {brandCount} Brands
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-3">
            {/* View Quotation Bill button */}
            <button
              onClick={onOpenQuotation}
              disabled={cartItems.length === 0}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition shadow-sm ${
                cartItems.length > 0
                  ? 'bg-slate-900 text-white hover:bg-slate-800 ring-1 ring-slate-900'
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
              }`}
              title={cartItems.length === 0 ? 'Select products to generate quotation' : 'Generate official quotation bill'}
            >
              <FileText className="w-4 h-4 text-emerald-400" />
              <span className="hidden md:inline">Generate Quotation</span>
              <span className="md:hidden">Quote</span>
            </button>

            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              className="relative flex items-center gap-2.5 px-4 py-2 rounded-lg bg-harith-700 hover:bg-harith-800 text-white font-semibold text-sm transition shadow-md shadow-emerald-900/10 active:scale-95"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Cart</span>
              {cartCount > 0 ? (
                <span className="flex items-center gap-1.5 ml-1">
                  <span className="bg-white text-harith-800 text-xs font-bold px-2 py-0.5 rounded-full">
                    {cartCount}
                  </span>
                  <span className="hidden sm:inline text-xs text-emerald-200 font-normal">
                    ({formatINR(cartSubtotal)})
                  </span>
                </span>
              ) : (
                <span className="bg-harith-800 text-emerald-200 text-xs px-2 py-0.5 rounded-full">
                  0
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

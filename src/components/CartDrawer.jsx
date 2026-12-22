import React from 'react';
import { X, Trash2, Plus, Minus, FileText, ArrowRight, IndianRupee, ShieldAlert, Sparkles, Building2, User, Phone, Mail, MapPin } from 'lucide-react';
import { formatINR, numberToWords } from '../utils/numberToWords';

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems = [],
  onUpdateQuantity,
  onUpdatePrice,
  onUpdateGstRate,
  onRemoveItem,
  onClearCart,
  quoteMeta,
  onUpdateQuoteMeta,
  onGenerateQuotation
}) {
  if (!isOpen) return null;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + (Number(item.price || 0) * Number(item.quantity || 1)),
    0
  );

  const gstAmount = cartItems.reduce((sum, item) => {
    const rate = Number(item.price || 0) * Number(item.quantity || 1);
    const gst = Number(item.gstRate ?? 18);
    return sum + (rate * (gst / 100));
  }, 0);

  const grandTotal = Math.round(subtotal + gstAmount);

  return (
    <div className="no-print fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs transition-opacity"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-6 sm:pl-10">
        <div className="w-screen max-w-2xl bg-white shadow-2xl flex flex-col border-l border-slate-200">
          {/* Header */}
          <div className="p-4 sm:p-5 bg-harith-900 text-white flex items-center justify-between border-b border-harith-950">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-harith-800 text-emerald-300">
                  <FileText className="w-4 h-4" />
                </span>
                <h2 className="text-lg font-bold">Quotation Builder / Cart</h2>
              </div>
              <p className="text-xs text-emerald-200/80 mt-0.5">
                Set custom product rates, quantities, and client details for the bill
              </p>
            </div>
            <div className="flex items-center gap-2">
              {cartItems.length > 0 && (
                <button
                  type="button"
                  onClick={onClearCart}
                  className="px-2.5 py-1 text-xs text-rose-300 hover:text-white hover:bg-rose-900/60 rounded transition flex items-center gap-1"
                  title="Remove all items from quotation"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear All</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-slate-300 hover:text-white rounded-lg hover:bg-harith-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {cartItems.length === 0 ? (
              <div className="p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8" />
                </div>
                <h3 className="text-base font-bold text-slate-900">Your quotation cart is empty</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Browse products from the catalog, select the items you wish to quote, then enter custom rates and quantities.
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-5 px-4 py-2 rounded-lg bg-harith-700 hover:bg-harith-800 text-white text-xs font-semibold shadow-xs"
                >
                  Browse Catalog
                </button>
              </div>
            ) : (
              <>
                {/* 1. Selected Products Section */}
                <div className="p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      <span>Selected Products ({cartItems.length})</span>
                    </h3>
                    <span className="text-xs text-slate-400">
                      Edit unit amount and quantity below
                    </span>
                  </div>

                  <div className="space-y-3">
                    {cartItems.map((item, idx) => {
                      const itemSubtotal = (Number(item.price || 0) * Number(item.quantity || 1));
                      const itemGst = itemSubtotal * ((item.gstRate ?? 18) / 100);
                      const itemTotal = itemSubtotal + itemGst;

                      return (
                        <div
                          key={item.id}
                          className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 transition space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-12 h-12 object-contain rounded-lg border border-slate-200 bg-white p-1"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-xs font-bold text-slate-400">
                                  #{item.id}
                                </div>
                              )}
                              <div>
                                <h4 className="text-sm font-bold text-slate-900 leading-snug">
                                  {item.name}
                                </h4>
                                <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                                  <span className="font-semibold text-emerald-800">{item.brand}</span>
                                  <span>•</span>
                                  <span className="font-mono text-slate-400">{item.sku}</span>
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.id)}
                              className="text-slate-400 hover:text-rose-600 p-1 rounded-md transition"
                              title="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Editable Rate, Quantity, GST Row */}
                          <div className="grid grid-cols-12 gap-2.5 items-center pt-2 border-t border-slate-200/80">
                            {/* Editable Unit Price */}
                            <div className="col-span-5 sm:col-span-4">
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                                Unit Rate (₹)
                              </label>
                              <div className="relative">
                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                                  ₹
                                </span>
                                <input
                                  type="number"
                                  min="0"
                                  step="any"
                                  value={item.price ?? 0}
                                  onChange={(e) => onUpdatePrice(item.id, parseFloat(e.target.value) || 0)}
                                  className="w-full pl-6 pr-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-harith-600"
                                  placeholder="0.00"
                                />
                              </div>
                            </div>

                            {/* Quantity Stepper */}
                            <div className="col-span-4 sm:col-span-3">
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                                Quantity
                              </label>
                              <div className="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
                                <button
                                  type="button"
                                  onClick={() => onUpdateQuantity(item.id, Math.max(1, (item.quantity || 1) - 1))}
                                  className="p-1.5 text-slate-500 hover:bg-slate-100 transition"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <input
                                  type="number"
                                  min="1"
                                  value={item.quantity || 1}
                                  onChange={(e) => onUpdateQuantity(item.id, Math.max(1, parseInt(e.target.value) || 1))}
                                  className="w-full text-center text-xs font-bold text-slate-900 focus:outline-none py-1.5"
                                />
                                <button
                                  type="button"
                                  onClick={() => onUpdateQuantity(item.id, (item.quantity || 1) + 1)}
                                  className="p-1.5 text-slate-500 hover:bg-slate-100 transition"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            {/* GST Rate */}
                            <div className="col-span-3 sm:col-span-2">
                              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                                GST %
                              </label>
                              <select
                                value={item.gstRate ?? 18}
                                onChange={(e) => onUpdateGstRate(item.id, parseInt(e.target.value) || 0)}
                                className="w-full py-1.5 px-1 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-harith-600"
                              >
                                <option value={18}>18%</option>
                                <option value={12}>12%</option>
                                <option value={5}>5%</option>
                                <option value={0}>0%</option>
                                <option value={28}>28%</option>
                              </select>
                            </div>

                            {/* Line Total */}
                            <div className="col-span-12 sm:col-span-3 text-right">
                              <span className="block text-[10px] font-bold text-slate-500 uppercase mb-0.5">
                                Total (with GST)
                              </span>
                              <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                                {formatINR(itemTotal)}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Customer & Quotation Settings Form */}
                <div className="p-4 sm:p-5 space-y-4 bg-white">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-harith-700" />
                    <span>Customer & Quotation Bill Details</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">
                        Quotation Ref #
                      </label>
                      <input
                        type="text"
                        value={quoteMeta.quoteRef || ''}
                        onChange={(e) => onUpdateQuoteMeta('quoteRef', e.target.value)}
                        placeholder="e.g. HGP/QT/2026/0142"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-harith-600"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">
                        Quotation Date
                      </label>
                      <input
                        type="date"
                        value={quoteMeta.quoteDate || ''}
                        onChange={(e) => onUpdateQuoteMeta('quoteDate', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-harith-600"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">
                        Valid Till
                      </label>
                      <input
                        type="date"
                        value={quoteMeta.validTill || ''}
                        onChange={(e) => onUpdateQuoteMeta('validTill', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-harith-600"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">
                        Subject / Heading
                      </label>
                      <input
                        type="text"
                        value={quoteMeta.subject || ''}
                        onChange={(e) => onUpdateQuoteMeta('subject', e.target.value)}
                        placeholder="e.g. Supply of Electric Fly Killers & Garden Planters"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-harith-600"
                      />
                    </div>

                    {/* Customer Info */}
                    <div className="sm:col-span-2 pt-2 border-t border-slate-100">
                      <label className="block text-slate-700 font-bold mb-1">
                        Bill To Company / Customer Name *
                      </label>
                      <input
                        type="text"
                        value={quoteMeta.customerName || ''}
                        onChange={(e) => onUpdateQuoteMeta('customerName', e.target.value)}
                        placeholder="e.g. Yogna Trading Pvt Ltd / Global Facilities"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 font-medium focus:outline-none focus:ring-1 focus:ring-harith-600"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">
                        Kind Attention / Contact Person
                      </label>
                      <input
                        type="text"
                        value={quoteMeta.contactPerson || ''}
                        onChange={(e) => onUpdateQuoteMeta('contactPerson', e.target.value)}
                        placeholder="e.g. Mr. AS Anandha Kumar"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-harith-600"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">
                        Phone / Mobile
                      </label>
                      <input
                        type="text"
                        value={quoteMeta.phone || ''}
                        onChange={(e) => onUpdateQuoteMeta('phone', e.target.value)}
                        placeholder="e.g. 9444904349"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-harith-600"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={quoteMeta.email || ''}
                        onChange={(e) => onUpdateQuoteMeta('email', e.target.value)}
                        placeholder="e.g. client@company.com"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-harith-600"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-600 font-semibold mb-1">
                        GSTIN Number
                      </label>
                      <input
                        type="text"
                        value={quoteMeta.gstin || ''}
                        onChange={(e) => onUpdateQuoteMeta('gstin', e.target.value)}
                        placeholder="e.g. 29AAGCF3141A1Z3"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 uppercase focus:outline-none focus:ring-1 focus:ring-harith-600"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-slate-600 font-semibold mb-1">
                        Billing &amp; Delivery Address
                      </label>
                      <textarea
                        rows={2}
                        value={quoteMeta.address || ''}
                        onChange={(e) => onUpdateQuoteMeta('address', e.target.value)}
                        placeholder="3/4, Balaji Tower Bharathi Street, Kaveri Nagar, Saidapet, Chennai, Tamil Nadu 600015"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-harith-600"
                      />
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Footer Totals & Generate Quotation Button */}
          {cartItems.length > 0 && (
            <div className="p-4 sm:p-5 bg-slate-50 border-t border-slate-200 space-y-3">
              {/* Summary Calculation */}
              <div className="space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Taxable Subtotal ({cartItems.length} items):</span>
                  <span className="font-semibold text-slate-900">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Total GST:</span>
                  <span className="font-semibold text-slate-900">{formatINR(gstAmount)}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-slate-200 text-sm font-bold text-slate-900">
                  <span className="text-harith-900">Grand Total:</span>
                  <span className="text-base text-harith-800">{formatINR(grandTotal)}</span>
                </div>
                <div className="text-[11px] text-slate-500 italic pt-0.5">
                  {numberToWords(grandTotal)}
                </div>
              </div>

              {/* Generate Button */}
              <button
                type="button"
                onClick={onGenerateQuotation}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-harith-800 hover:bg-harith-900 text-white font-bold text-sm shadow-md transition active:scale-98"
              >
                <FileText className="w-4 h-4 text-emerald-400" />
                <span>Generate Official Quotation Bill</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

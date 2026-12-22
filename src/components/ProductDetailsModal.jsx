import React, { useState } from 'react';
import { X, Plus, Check, ShoppingCart, Tag, ShieldCheck, Zap, Ruler, Shield, Layers, Building } from 'lucide-react';
import { formatINR } from '../utils/numberToWords';

export default function ProductDetailsModal({
  isOpen,
  onClose,
  product,
  isInCart,
  cartItem,
  onAddToCart,
  onPreviewImage
}) {
  const [customPrice, setCustomPrice] = useState(
    cartItem ? cartItem.price : product?.basePrice > 0 ? product.basePrice : 0
  );
  const [quantity, setQuantity] = useState(cartItem ? cartItem.quantity : 1);

  if (!isOpen || !product) return null;

  const handleAdd = () => {
    onAddToCart({
      ...product,
      price: customPrice,
      quantity: quantity
    });
    onClose();
  };

  const specs = product.detailedSpecs || {};

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="p-4 sm:p-5 bg-harith-900 text-white flex items-center justify-between border-b border-harith-950">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-800 text-emerald-200 border border-emerald-700">
                {product.brand}
              </span>
              <span className="text-xs text-slate-300 font-mono">
                {product.sku}
              </span>
              <span className="text-xs text-slate-300">
                • #{product.id}
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold mt-1 tracking-tight">
              {product.name}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-harith-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1 divide-y divide-slate-100">
          {/* Top Section: Image & Basic Info */}
          <div className="flex flex-col sm:flex-row gap-5 items-start">
            {product.image ? (
              <div
                onClick={() => onPreviewImage(product.image, product.name)}
                className="w-full sm:w-44 h-44 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center p-2 cursor-zoom-in hover:ring-2 hover:ring-harith-500 transition group flex-shrink-0"
                title="Click to zoom image"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="max-h-full max-w-full object-contain group-hover:scale-105 transition"
                />
              </div>
            ) : null}

            <div className="flex-1 space-y-2.5">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  Category &amp; Classification
                </span>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-900 border border-emerald-200">
                    {product.category}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200">
                    {product.badge}
                  </span>
                </div>
              </div>

              {product.specification && (
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    {product.specType || 'Specification'}
                  </span>
                  <p className="text-xs font-semibold text-slate-800 mt-0.5">
                    {product.specification}
                  </p>
                </div>
              )}

              {product.source && (
                <div className="text-[11px] text-slate-500">
                  <span className="font-semibold text-slate-600">Source:</span> {product.source}
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <div className="pt-4 space-y-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Technical Description &amp; Details
              </span>
              <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                {product.description}
              </p>
            </div>
          )}

          {/* Technical Specs Grid (if available from Flintron or catalog) */}
          {Object.keys(specs).length > 0 && (
            <div className="pt-4 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                Machine Specifications
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {specs.dimensions && (
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-400 block text-[10px] font-semibold">Dimensions (LWH)</span>
                    <span className="font-bold text-slate-800">{specs.dimensions}</span>
                  </div>
                )}
                {specs.lamp && (
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-400 block text-[10px] font-semibold">UVA / LED Tubes</span>
                    <span className="font-bold text-slate-800">{specs.lamp}</span>
                  </div>
                )}
                {specs.power && (
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-400 block text-[10px] font-semibold">Power Consumption</span>
                    <span className="font-bold text-slate-800">{specs.power}</span>
                  </div>
                )}
                {specs.inputPower && (
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-400 block text-[10px] font-semibold">Input Voltage/Current</span>
                    <span className="font-bold text-slate-800">{specs.inputPower}</span>
                  </div>
                )}
                {specs.mounting && (
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-400 block text-[10px] font-semibold">Mounting Options</span>
                    <span className="font-bold text-slate-800">{specs.mounting}</span>
                  </div>
                )}
                {specs.warranty && (
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-400 block text-[10px] font-semibold">Warranty</span>
                    <span className="font-bold text-slate-800">{specs.warranty}</span>
                  </div>
                )}
                {specs.hsn && (
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                    <span className="text-slate-400 block text-[10px] font-semibold">HSN Code</span>
                    <span className="font-bold font-mono text-slate-800">{specs.hsn}</span>
                  </div>
                )}
                {specs.application && (
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 sm:col-span-2">
                    <span className="text-slate-400 block text-[10px] font-semibold">Application Area</span>
                    <span className="font-medium text-slate-800">{specs.application}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Quotation Rate & Quantity Input */}
          <div className="pt-4 space-y-3">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
              Configure Rate &amp; Quantity for Quotation
            </span>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Unit Price (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(parseFloat(e.target.value) || 0)}
                    placeholder="Enter rate"
                    className="w-full pl-7 pr-3 py-2 rounded-lg border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-harith-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-harith-600"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          <div className="text-xs">
            <span className="text-slate-500">Line Subtotal:</span>{' '}
            <strong className="text-slate-900 text-sm">
              {formatINR((customPrice || 0) * (quantity || 1))}
            </strong>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAdd}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-harith-800 hover:bg-harith-900 text-white text-xs font-bold shadow-sm transition"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>{isInCart ? 'Update Quotation Cart' : 'Add to Quotation Cart'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

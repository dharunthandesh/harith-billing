import React from 'react';
import { Plus, Check, Info, Eye, ImageOff, ShoppingCart } from 'lucide-react';
import { formatINR } from '../utils/numberToWords';

export default function ProductTable({
  groups = [],
  cartItems = [],
  onToggleItem,
  onOpenDetails,
  onPreviewImage
}) {
  const getBadgeStyle = (badge = '') => {
    const b = badge.toLowerCase();
    if (b.includes('equipment')) {
      return 'bg-slate-200 text-slate-800 border-slate-300';
    }
    if (b.includes('blue')) {
      return 'bg-blue-100 text-blue-800 border-blue-300';
    }
    if (b.includes('green')) {
      return 'bg-emerald-100 text-emerald-800 border-emerald-300';
    }
    if (b.includes('yellow')) {
      return 'bg-amber-100 text-amber-800 border-amber-300';
    }
    if (b.includes('red')) {
      return 'bg-rose-100 text-rose-800 border-rose-300';
    }
    return 'bg-slate-100 text-slate-700 border-slate-200';
  };

  const isItemInCart = (id) => {
    return cartItems.some((item) => item.id === id);
  };

  const getCartItem = (id) => {
    return cartItems.find((item) => item.id === id);
  };

  if (!groups || groups.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-xs">
        <p className="text-slate-500 font-medium">No products match your search or filter criteria.</p>
        <p className="text-xs text-slate-400 mt-1">Try resetting the filters or clearing the search box.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {groups.map((group) => (
        <div
          key={group.title}
          className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden"
        >
          {/* Reference Image Green Section Header */}
          <div className="bg-harith-800 text-white px-4 sm:px-6 py-3 flex items-center justify-between border-b border-harith-900">
            <div className="flex items-center gap-2.5">
              <span className="text-lg">{group.icon || '🏷️'}</span>
              <h2 className="text-base sm:text-lg font-bold tracking-tight">
                {group.title}
              </h2>
              <span className="bg-emerald-900/90 text-emerald-100 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-emerald-700">
                {group.products.length} products
              </span>
            </div>
            {group.subtitle && (
              <span className="hidden md:inline text-xs text-emerald-200/90 italic">
                {group.subtitle}
              </span>
            )}
          </div>

          {/* Reference Image Table Structure */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-harith-900/95 text-white text-xs font-bold uppercase tracking-wider border-b border-harith-950">
                  <th className="py-2.5 px-3 text-center w-12">Select</th>
                  <th className="py-2.5 px-3 text-center w-12">#</th>
                  <th className="py-2.5 px-4 min-w-[220px]">Product Name</th>
                  <th className="py-2.5 px-3 w-32">Brand</th>
                  <th className="py-2.5 px-4 min-w-[200px]">Active Ingredient / Specification</th>
                  <th className="py-2.5 px-3 text-center w-32">Toxicity / Type</th>
                  <th className="py-2.5 px-3 text-center w-28">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                {group.products.map((product, pIdx) => {
                  const inCart = isItemInCart(product.id);
                  const cartItem = getCartItem(product.id);
                  const hasImage = Boolean(product.image);

                  return (
                    <tr
                      key={product.id}
                      className={`transition-colors hover:bg-emerald-50/40 ${
                        inCart ? 'bg-emerald-50/70' : pIdx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'
                      }`}
                    >
                      {/* Select Checkbox */}
                      <td className="py-2.5 px-3 text-center">
                        <input
                          type="checkbox"
                          checked={inCart}
                          onChange={() => onToggleItem(product)}
                          className="w-4 h-4 rounded text-harith-700 focus:ring-harith-600 border-slate-300 cursor-pointer"
                        />
                      </td>

                      {/* Reference # column */}
                      <td className="py-2.5 px-3 text-center font-bold text-slate-500">
                        {product.id}
                      </td>

                      {/* Product Name with Thumbnail (Images only for equipment/gardening, NOT chemicals) */}
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-3">
                          {/* Image thumbnail: ONLY IF EQUIPMENT OR GARDENING */}
                          {hasImage ? (
                            <button
                              type="button"
                              onClick={() => onPreviewImage(product.image, product.name)}
                              className="relative flex-shrink-0 w-11 h-11 rounded-lg border border-slate-200 overflow-hidden bg-slate-50 hover:ring-2 hover:ring-harith-500 transition group cursor-zoom-in"
                              title="Click to view full image"
                            >
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-contain p-0.5 group-hover:scale-105 transition"
                                loading="lazy"
                              />
                            </button>
                          ) : null}

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span
                                onClick={() => onOpenDetails(product)}
                                className="font-semibold text-slate-900 hover:text-harith-700 cursor-pointer transition truncate block"
                              >
                                {product.name}
                              </span>
                              {product.source && product.source.includes('Flintron') && (
                                <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.2 rounded border border-amber-300">
                                  Updated
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                              <span className="font-mono text-slate-400">{product.sku}</span>
                              {product.basePrice > 0 && (
                                <span className="text-emerald-700 font-semibold">
                                  {formatINR(product.basePrice)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Brand */}
                      <td className="py-2.5 px-3">
                        <span className="inline-block px-2 py-0.5 rounded text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                          {product.brand}
                        </span>
                      </td>

                      {/* Active Ingredient / Specification */}
                      <td className="py-2.5 px-4 text-xs text-slate-600">
                        <div className="line-clamp-2" title={product.specification || product.description}>
                          {product.specification || (product.description ? product.description.substring(0, 75) + '...' : '-')}
                        </div>
                      </td>

                      {/* Toxicity / Classification Badge */}
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getBadgeStyle(
                            product.badge
                          )}`}
                        >
                          {product.badge || 'Equipment'}
                        </span>
                      </td>

                      {/* Action Button: Add to Quote / In Cart */}
                      <td className="py-2.5 px-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onToggleItem(product)}
                            className={`flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold transition active:scale-95 ${
                              inCart
                                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                : 'bg-slate-100 text-slate-700 hover:bg-harith-700 hover:text-white border border-slate-200'
                            }`}
                            title={inCart ? 'Remove from quotation cart' : 'Add to quotation cart'}
                          >
                            {inCart ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Added ({cartItem?.quantity || 1})</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3.5 h-3.5" />
                                <span>Add</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenDetails(product)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 border border-transparent hover:border-slate-200 transition"
                            title="View product details & technical specifications"
                          >
                            <Info className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}

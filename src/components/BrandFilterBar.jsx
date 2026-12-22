import React from 'react';
import { Search, X, Filter, Sparkles, CheckSquare, Layers, Tag, Image as ImageIcon, SlidersHorizontal } from 'lucide-react';

export default function BrandFilterBar({
  categories = [],
  selectedCategory,
  onSelectCategory,
  brands = [],
  selectedBrand,
  onSelectBrand,
  searchQuery,
  onSearchChange,
  groupBy,
  onGroupByChange,
  totalFilteredCount,
  onSelectAllFiltered,
  areAllFilteredSelected,
  onClearFilters
}) {
  const categoryIcons = {
    'All': '📋',
    'Gardening & Planters': '🪴',
    'Pest Control Chemicals': '🧪',
    'Equipment & Machinery': '⚙️',
    'Traps & Specialized Solutions': '🪤'
  };

  return (
    <div className="no-print bg-white border-b border-slate-200 sticky top-[95px] z-30 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 space-y-3">
        {/* Top Controls: Search Bar & Group By */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search products, active ingredients, specifications, brand, SKU (#1 - #275)..."
              className="w-full pl-10 pr-9 py-2 rounded-lg border border-slate-300 bg-slate-50 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-harith-600 focus:border-harith-600 transition"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Group View Toggle & Selection Helpers */}
          <div className="flex items-center gap-2 justify-between md:justify-end flex-wrap">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-medium">
              <span className="text-slate-500 px-2 flex items-center gap-1 hidden sm:inline-flex">
                <SlidersHorizontal className="w-3.5 h-3.5" /> Group:
              </span>
              <button
                onClick={() => onGroupByChange('brand')}
                className={`px-2.5 py-1 rounded-md transition font-semibold ${
                  groupBy === 'brand'
                    ? 'bg-white text-harith-800 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="List products according to brand wise (Recommended)"
              >
                🏷️ Brand-wise
              </button>
              <button
                onClick={() => onGroupByChange('category')}
                className={`px-2.5 py-1 rounded-md transition font-semibold ${
                  groupBy === 'category'
                    ? 'bg-white text-harith-800 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="List products grouped by category"
              >
                📁 Category-wise
              </button>
              <button
                onClick={() => onGroupByChange('none')}
                className={`px-2.5 py-1 rounded-md transition font-semibold ${
                  groupBy === 'none'
                    ? 'bg-white text-harith-800 shadow-sm border border-slate-200'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Flat table list"
              >
                📑 Flat List
              </button>
            </div>

            {/* Select All in Current View */}
            <button
              onClick={onSelectAllFiltered}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition"
              title="Select all products currently visible"
            >
              <CheckSquare className="w-3.5 h-3.5 text-harith-600" />
              <span>{areAllFilteredSelected ? 'Deselect All' : 'Select Visible'}</span>
            </button>

            {/* Clear Filters if active */}
            {(selectedCategory !== 'All' || selectedBrand !== 'All' || searchQuery) && (
              <button
                onClick={onClearFilters}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                onClick={() => onSelectCategory(cat.name)}
                className={`whitespace-nowrap flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold transition border ${
                  isSelected
                    ? 'bg-harith-800 text-white border-harith-800 shadow-sm'
                    : 'bg-slate-100 hover:bg-slate-200/80 text-slate-700 border-slate-200'
                }`}
              >
                <span>{categoryIcons[cat.name] || '🏷️'}</span>
                <span>{cat.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                  isSelected ? 'bg-emerald-950 text-emerald-200' : 'bg-slate-200 text-slate-600'
                }`}>
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Brand Selector Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs scrollbar-none">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider pl-1 pr-1 flex items-center gap-1">
            <Tag className="w-3 h-3 text-slate-400" /> Brands:
          </span>
          <button
            onClick={() => onSelectBrand('All')}
            className={`whitespace-nowrap px-2.5 py-1 rounded-md text-xs font-semibold transition border ${
              selectedBrand === 'All'
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            All Brands ({totalFilteredCount})
          </button>
          {brands.map((b) => {
            const isSelected = selectedBrand === b.name;
            return (
              <button
                key={b.name}
                onClick={() => onSelectBrand(b.name)}
                className={`whitespace-nowrap flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition border ${
                  isSelected
                    ? 'bg-emerald-700 text-white border-emerald-700 font-semibold shadow-xs'
                    : 'bg-white hover:bg-emerald-50/70 text-slate-700 border-slate-200 hover:border-emerald-300'
                }`}
              >
                <span>{b.name}</span>
                <span className={`text-[10px] px-1 rounded font-bold ${
                  isSelected ? 'bg-emerald-900 text-emerald-100' : 'bg-slate-100 text-slate-500'
                }`}>
                  {b.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Info Legend Banner */}
        <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 pt-1 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-emerald-700 font-medium">
              <ImageIcon className="w-3.5 h-3.5" />
              Images enabled for: <strong>Gardening (40)</strong> &amp; <strong>Equipments (116)</strong>
            </span>
            <span className="text-slate-400 hidden sm:inline">•</span>
            <span className="text-slate-500 hidden sm:inline">
              Chemicals listed without images (as required)
            </span>
          </div>
          <div className="text-slate-600 font-medium">
            Showing <strong className="text-slate-900">{totalFilteredCount}</strong> products
          </div>
        </div>
      </div>
    </div>
  );
}

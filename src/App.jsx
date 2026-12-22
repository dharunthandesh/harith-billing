import React, { useState, useMemo, useEffect } from 'react';
import productsData from './data/products.json';
import Header from './components/Header';
import BrandFilterBar from './components/BrandFilterBar';
import ProductTable from './components/ProductTable';
import CartDrawer from './components/CartDrawer';
import QuotationBillModal from './components/QuotationBillModal';
import ProductDetailsModal from './components/ProductDetailsModal';
import ImagePreviewModal from './components/ImagePreviewModal';
import { ShoppingCart, FileText, ArrowUp, CheckCircle, Info } from 'lucide-react';
import { formatINR } from './utils/numberToWords';

export default function App() {
  // Products Dataset
  const allProducts = useMemo(() => productsData || [], []);

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [groupBy, setGroupBy] = useState('brand'); // Default: brand-wise as requested!

  // Cart & Quotation State (with LocalStorage persistence)
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('harith_cart_items');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [quoteMeta, setQuoteMeta] = useState(() => {
    try {
      const saved = localStorage.getItem('harith_quote_meta');
      if (saved) return JSON.parse(saved);
    } catch {}

    const today = new Date().toISOString().split('T')[0];
    const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const randNum = Math.floor(1000 + Math.random() * 9000);

    return {
      quoteRef: `HGP/QT/2026/${randNum}`,
      quoteDate: today,
      validTill: nextMonth,
      customerName: 'Yogna Trading Pvt Ltd',
      contactPerson: 'AS Anandha Kumar',
      phone: '9444904349',
      email: 'anandhakumar@yognatrading.com',
      gstin: '33AAGCF3141A1Z3',
      address: '3/4, Balaji Tower Bharathi Street, Kaveri Nagar, Saidapet, Chennai, Tamil Nadu - 600015',
      subject: 'Quotation for Commercial Insect Light Traps & Planters'
    };
  });

  // UI Modals & Drawers
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isQuotationModalOpen, setIsQuotationModalOpen] = useState(false);
  const [activeProductDetails, setActiveProductDetails] = useState(null);
  const [activeImagePreview, setActiveImagePreview] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('harith_cart_items', JSON.stringify(cartItems));
    } catch (e) {
      console.error(e);
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem('harith_quote_meta', JSON.stringify(quoteMeta));
    } catch (e) {
      console.error(e);
    }
  }, [quoteMeta]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 2200);
  };

  // Distinct Categories with Counts
  const categoriesList = useMemo(() => {
    const counts = {};
    allProducts.forEach((p) => {
      counts[p.category] = (counts[p.category] || 0) + 1;
    });

    const list = [
      { name: 'All', count: allProducts.length },
      { name: 'Gardening & Planters', count: counts['Gardening & Planters'] || 0 },
      { name: 'Pest Control Chemicals', count: counts['Pest Control Chemicals'] || 0 },
      { name: 'Equipment & Machinery', count: counts['Equipment & Machinery'] || 0 },
      { name: 'Traps & Specialized Solutions', count: counts['Traps & Specialized Solutions'] || 0 }
    ];
    return list;
  }, [allProducts]);

  // Distinct Brands with Counts (dependent on category)
  const brandsList = useMemo(() => {
    const subset = selectedCategory === 'All'
      ? allProducts
      : allProducts.filter((p) => p.category === selectedCategory);

    const counts = {};
    subset.forEach((p) => {
      counts[p.brand] = (counts[p.brand] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [allProducts, selectedCategory]);

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return allProducts.filter((p) => {
      // Category filter
      if (selectedCategory !== 'All' && p.category !== selectedCategory) {
        return false;
      }
      // Brand filter
      if (selectedBrand !== 'All' && p.brand !== selectedBrand) {
        return false;
      }
      // Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const match =
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          String(p.id).includes(q) ||
          (p.specification && p.specification.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          p.category.toLowerCase().includes(q) ||
          p.badge.toLowerCase().includes(q);

        if (!match) return false;
      }
      return true;
    });
  }, [allProducts, selectedCategory, selectedBrand, searchQuery]);

  // Grouped Products for Table
  const groupedProducts = useMemo(() => {
    if (groupBy === 'brand') {
      // Group by Brand
      const map = {};
      filteredProducts.forEach((p) => {
        if (!map[p.brand]) {
          map[p.brand] = [];
        }
        map[p.brand].push(p);
      });

      return Object.keys(map).sort().map((brandName) => ({
        title: `${brandName}`,
        subtitle: `Authorized Brand Supply`,
        icon: '🏷️',
        products: map[brandName]
      }));
    } else if (groupBy === 'category') {
      // Group by Category
      const map = {};
      filteredProducts.forEach((p) => {
        if (!map[p.category]) {
          map[p.category] = [];
        }
        map[p.category].push(p);
      });

      const order = [
        'Gardening & Planters',
        'Pest Control Chemicals',
        'Equipment & Machinery',
        'Traps & Specialized Solutions'
      ];

      return order
        .filter((cat) => map[cat] && map[cat].length > 0)
        .map((cat) => {
          const iconMap = {
            'Gardening & Planters': '🪴',
            'Pest Control Chemicals': '🧪',
            'Equipment & Machinery': '⚙️',
            'Traps & Specialized Solutions': '🪤'
          };
          return {
            title: cat,
            subtitle: 'Harith Product Catalog',
            icon: iconMap[cat] || '📋',
            products: map[cat]
          };
        });
    } else {
      // None / Flat
      return [
        {
          title: `All Products (${filteredProducts.length} items)`,
          icon: '📑',
          products: filteredProducts
        }
      ];
    }
  }, [filteredProducts, groupBy]);

  // Cart Operations
  const handleToggleItem = (product) => {
    const exists = cartItems.find((it) => it.id === product.id);
    if (exists) {
      setCartItems((prev) => prev.filter((it) => it.id !== product.id));
      showToast(`Removed "${product.name}" from quote`);
    } else {
      const defaultPrice = product.basePrice > 0 ? product.basePrice : 0;
      const newItem = {
        id: product.id,
        sku: product.sku,
        name: product.name,
        brand: product.brand,
        category: product.category,
        image: product.image,
        specification: product.specification,
        hsn: product.hsn || (product.category === 'Equipment & Machinery' ? '85167920' : '38089190'),
        price: defaultPrice,
        quantity: 1,
        gstRate: 18
      };
      setCartItems((prev) => [...prev, newItem]);
      showToast(`Added "${product.name}" to quote`);
    }
  };

  const handleAddToCartWithCustomDetails = (customItem) => {
    setCartItems((prev) => {
      const idx = prev.findIndex((it) => it.id === customItem.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], ...customItem };
        return copy;
      } else {
        return [...prev, customItem];
      }
    });
    showToast(`Updated "${customItem.name}" in quotation`);
  };

  const handleUpdateQuantity = (id, newQty) => {
    setCartItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, quantity: newQty } : it))
    );
  };

  const handleUpdatePrice = (id, newPrice) => {
    setCartItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, price: newPrice } : it))
    );
  };

  const handleUpdateGstRate = (id, newGst) => {
    setCartItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, gstRate: newGst } : it))
    );
  };

  const handleRemoveItem = (id) => {
    setCartItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleClearCart = () => {
    if (window.confirm('Are you sure you want to clear all items from the quotation cart?')) {
      setCartItems([]);
      showToast('Cleared quotation cart');
    }
  };

  const handleSelectAllFiltered = () => {
    const allIds = new Set(filteredProducts.map((p) => p.id));
    const allSelected = filteredProducts.every((p) =>
      cartItems.some((it) => it.id === p.id)
    );

    if (allSelected) {
      // Deselect visible
      setCartItems((prev) => prev.filter((it) => !allIds.has(it.id)));
      showToast(`Deselected ${filteredProducts.length} items`);
    } else {
      // Add all visible that are not yet added
      const newItems = filteredProducts
        .filter((p) => !cartItems.some((it) => it.id === p.id))
        .map((p) => ({
          id: p.id,
          sku: p.sku,
          name: p.name,
          brand: p.brand,
          category: p.category,
          image: p.image,
          specification: p.specification,
          hsn: p.hsn || (p.category === 'Equipment & Machinery' ? '85167920' : '38089190'),
          price: p.basePrice > 0 ? p.basePrice : 0,
          quantity: 1,
          gstRate: 18
        }));

      setCartItems((prev) => [...prev, ...newItems]);
      showToast(`Added ${newItems.length} items to quotation`);
    }
  };

  const areAllFilteredSelected =
    filteredProducts.length > 0 &&
    filteredProducts.every((p) => cartItems.some((it) => it.id === p.id));

  const handleUpdateQuoteMeta = (field, val) => {
    setQuoteMeta((prev) => ({
      ...prev,
      [field]: val
    }));
  };

  const handleClearFilters = () => {
    setSelectedCategory('All');
    setSelectedBrand('All');
    setSearchQuery('');
  };

  // Cart total calculations
  const totalCartCount = cartItems.reduce(
    (acc, it) => acc + (Number(it.quantity) || 1),
    0
  );
  const totalCartAmount = cartItems.reduce(
    (acc, it) => acc + Number(it.price || 0) * (Number(it.quantity) || 1),
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="no-print fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-2xl text-xs font-semibold flex items-center gap-2 border border-slate-700 animate-bounce">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main App Header */}
      <Header
        cartItems={cartItems}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenQuotation={() => setIsQuotationModalOpen(true)}
        totalProducts={allProducts.length}
        brandCount={brandsList.length}
      />

      {/* Filter and Search Bar */}
      <BrandFilterBar
        categories={categoriesList}
        selectedCategory={selectedCategory}
        onSelectCategory={(cat) => {
          setSelectedCategory(cat);
          setSelectedBrand('All');
        }}
        brands={brandsList}
        selectedBrand={selectedBrand}
        onSelectBrand={setSelectedBrand}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        groupBy={groupBy}
        onGroupByChange={setGroupBy}
        totalFilteredCount={filteredProducts.length}
        onSelectAllFiltered={handleSelectAllFiltered}
        areAllFilteredSelected={areAllFilteredSelected}
        onClearFilters={handleClearFilters}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Catalog Table */}
        <ProductTable
          groups={groupedProducts}
          cartItems={cartItems}
          onToggleItem={handleToggleItem}
          onOpenDetails={setActiveProductDetails}
          onPreviewImage={(src, name) => setActiveImagePreview({ src, title: name })}
        />
      </main>

      {/* Floating Bottom Cart Bar (Sticky when items exist) */}
      {cartItems.length > 0 && (
        <div className="no-print sticky bottom-4 z-30 max-w-2xl mx-auto w-full px-4">
          <div className="bg-slate-900/95 backdrop-blur-md text-white rounded-2xl shadow-2xl p-3 sm:p-4 border border-slate-700 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-harith-800 text-white flex items-center justify-center font-bold text-sm border border-emerald-600">
                {totalCartCount}
              </div>
              <div>
                <div className="text-xs text-slate-300 font-medium">
                  {cartItems.length} products selected
                </div>
                <div className="text-sm sm:text-base font-extrabold text-white">
                  {formatINR(totalCartAmount)}{' '}
                  <span className="text-[11px] text-emerald-400 font-normal">
                    (Taxable Subtotal)
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold border border-slate-600 transition"
              >
                Edit Cart &amp; Prices
              </button>
              <button
                type="button"
                onClick={() => setIsQuotationModalOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-harith-700 hover:bg-harith-800 text-white text-xs font-bold shadow-md transition active:scale-95"
              >
                <FileText className="w-3.5 h-3.5 text-emerald-300" />
                <span>View Quotation Bill</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="no-print bg-white border-t border-slate-200 mt-12 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p className="font-semibold text-slate-700">
            Harith Garden &amp; Pest Clinic • Technical Wholesale Portal &amp; Quotation Engine
          </p>
          <p>
            Catalog database comprises 275 items with integrated Flycutor &amp; Linnea specifications.
          </p>
          <p className="text-[11px] text-slate-400">
            © 2026 Harith Garden &amp; Pest Clinic. All rights reserved.
          </p>
        </div>
      </footer>

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQuantity={handleUpdateQuantity}
        onUpdatePrice={handleUpdatePrice}
        onUpdateGstRate={handleUpdateGstRate}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        quoteMeta={quoteMeta}
        onUpdateQuoteMeta={handleUpdateQuoteMeta}
        onGenerateQuotation={() => {
          setIsCartOpen(false);
          setIsQuotationModalOpen(true);
        }}
      />

      {/* Official Quotation Bill Modal */}
      <QuotationBillModal
        isOpen={isQuotationModalOpen}
        onClose={() => setIsQuotationModalOpen(false)}
        onEditCart={() => {
          setIsQuotationModalOpen(false);
          setIsCartOpen(true);
        }}
        cartItems={cartItems}
        quoteMeta={quoteMeta}
      />

      {/* Product Details Modal */}
      <ProductDetailsModal
        isOpen={Boolean(activeProductDetails)}
        onClose={() => setActiveProductDetails(null)}
        product={activeProductDetails}
        isInCart={cartItems.some((it) => it.id === activeProductDetails?.id)}
        cartItem={cartItems.find((it) => it.id === activeProductDetails?.id)}
        onAddToCart={handleAddToCartWithCustomDetails}
        onPreviewImage={(src, name) => setActiveImagePreview({ src, title: name })}
      />

      {/* Image Preview Modal (Lightbox) */}
      <ImagePreviewModal
        isOpen={Boolean(activeImagePreview)}
        onClose={() => setActiveImagePreview(null)}
        imageSrc={activeImagePreview?.src}
        title={activeImagePreview?.title}
      />
    </div>
  );
}

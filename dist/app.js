/**
 * Harith Garden & Pest Clinic — Pure Vanilla JavaScript Engine
 * Handles Catalog Rendering, Brand-wise Grouping, Cart Pricing, Drafts Management & Quotation Generation
 * 100% Faithful to Harith_Garden_Quotation_Template.pdf and Reference Catalog Styling
 */

(function () {
  'use strict';

  // 1. Data Initialization
  const products = window.PRODUCTS_DATA || [];

  // 2. State (initialized with legacy-draft & sanitization compatibility)
  function normalizeCartItem(it) {
    if (!it || typeof it !== 'object') return null;
    const rawPrice = parseFloat(it.price);
    const rawQty = parseInt(it.quantity, 10);
    const rawDisc = parseFloat(it.discount);
    const rawGst = parseFloat(it.gstRate ?? 18);
    return {
      ...it,
      hsn: it.hsn || '',
      unit: (it.unit || 'nos').trim() || 'nos',
      price: (Number.isFinite(rawPrice) && rawPrice >= 0) ? rawPrice : 0,
      quantity: (Number.isFinite(rawQty) && rawQty >= 1) ? rawQty : 1,
      discount: Number.isFinite(rawDisc) ? Math.min(100, Math.max(0, rawDisc)) : 0,
      gstRate: Number.isFinite(rawGst) ? Math.min(100, Math.max(0, rawGst)) : 0
    };
  }

  function normalizeQuoteMeta(rawMeta) {
    const defaults = createDefaultQuoteMeta();
    if (!rawMeta || typeof rawMeta !== 'object') return defaults;
    return {
      ...defaults,
      ...rawMeta,
      quoteRef: rawMeta.quoteRef || defaults.quoteRef,
      stateCode: rawMeta.stateCode !== undefined ? rawMeta.stateCode : defaults.stateCode
    };
  }

  const rawCart = loadFromStorage('harith_vanilla_cart', []);
  const rawDrafts = loadFromStorage('harith_vanilla_drafts', []);
  const rawMeta = loadFromStorage('harith_vanilla_quote_meta', null);

  let state = null;
  state = {
    selectedCategory: 'All',
    selectedBrand: 'All',
    searchQuery: '',
    groupBy: 'brand', // 'brand', 'category', 'none'
    cartItems: Array.isArray(rawCart) ? rawCart.map(normalizeCartItem).filter(Boolean) : [],
    drafts: Array.isArray(rawDrafts) ? rawDrafts : [],
    quoteMeta: normalizeQuoteMeta(rawMeta)
  };

  function parseRefParts(ref) {
    if (!ref || typeof ref !== 'string') return null;
    const trimmed = ref.trim();
    const m = trimmed.match(/^(.*?)(\d+)$/);
    if (m) {
      return {
        prefix: m[1] || 'HGPC/2026-27/',
        num: parseInt(m[2], 10) || 0,
        padLen: m[2].length
      };
    }
    return null;
  }

  function parseSequenceNumber(ref) {
    if (!ref || typeof ref !== 'string') return 0;
    const parts = parseRefParts(ref);
    if (parts) return parts.num;
    const match = ref.match(/(\d+)/g);
    if (!match) return 0;
    const n = parseInt(match[match.length - 1], 10);
    return isNaN(n) ? 0 : n;
  }

  function getActivePrefixAndPadding(preferredRef) {
    const candidates = [
      preferredRef,
      typeof state !== 'undefined' && state?.quoteMeta?.quoteRef,
      loadFromStorage('harith_vanilla_quote_meta', null)?.quoteRef,
      localStorage.getItem('harith_quote_prefix') ? `${localStorage.getItem('harith_quote_prefix')}${String(1).padStart(parseInt(localStorage.getItem('harith_quote_pad') || '3', 10) || 3, '0')}` : ''
    ];
    for (const c of candidates) {
      const p = parseRefParts(c);
      if (p) return { prefix: p.prefix, padLen: p.padLen };
    }
    return { prefix: 'HGPC/2026-27/', padLen: 3 };
  }

  function getHighestRecordedQuoteNumber() {
    let maxNum = parseInt(localStorage.getItem('harith_quote_counter') || '0', 10);
    if (isNaN(maxNum)) maxNum = 0;

    const drafts = loadFromStorage('harith_vanilla_drafts', []);
    if (Array.isArray(drafts)) {
      drafts.forEach(d => {
        const ref = d.quoteMeta?.quoteRef || d.id || '';
        const n = parseSequenceNumber(ref);
        if (n > maxNum) maxNum = n;
      });
    }

    const activeRef = (typeof state !== 'undefined' && state?.quoteMeta?.quoteRef)
      || loadFromStorage('harith_vanilla_quote_meta', null)?.quoteRef;
    if (activeRef) {
      const n = parseSequenceNumber(activeRef);
      if (n > maxNum) maxNum = n;
    }

    return maxNum > 0 ? maxNum : 1;
  }

  function getNextContinuousQuoteRef(increment = false, preferredRef = '') {
    const { prefix, padLen } = getActivePrefixAndPadding(preferredRef);
    let counter = getHighestRecordedQuoteNumber();
    if (increment) {
      counter += 1;
    }
    localStorage.setItem('harith_quote_counter', String(counter));
    localStorage.setItem('harith_quote_prefix', prefix);
    localStorage.setItem('harith_quote_pad', String(padLen));
    return `${prefix}${String(counter).padStart(padLen, '0')}`;
  }

  function syncQuoteRefCounter(ref) {
    const parts = parseRefParts(ref);
    if (parts) {
      localStorage.setItem('harith_quote_prefix', parts.prefix);
      localStorage.setItem('harith_quote_pad', String(parts.padLen));
    }
    const n = parseSequenceNumber(ref);
    if (n > 0) {
      const stored = parseInt(localStorage.getItem('harith_quote_counter') || '0', 10);
      if (isNaN(stored) || n >= stored) {
        localStorage.setItem('harith_quote_counter', String(n));
      }
    }
  }

  function toLocalISODate(d = new Date()) {
    const dt = new Date(d);
    if (isNaN(dt.getTime())) return '';
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
  }

  function createDefaultQuoteMeta(preservedRef) {
    const today = new Date();
    const todayStr = formatDateDMY(today);
    const todayRaw = toLocalISODate(today);
    const nextMonth = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const nextMonthStr = formatDateDMY(nextMonth);
    const continuousRef = preservedRef || getNextContinuousQuoteRef(false);

    return {
      quoteRef: continuousRef,
      quoteDate: todayStr,
      quoteDateRaw: todayRaw,
      validTill: nextMonthStr,
      validTillRaw: toLocalISODate(nextMonth),
      buyerOrderNo: '',
      buyerOrderDate: todayStr,
      buyerOrderDateRaw: todayRaw,
      customerName: '',
      consigneeName: '',
      contactPerson: '',
      phone: '',
      email: '',
      gstin: '',
      stateCode: 'Tamil Nadu, Code : 33',
      address: '',
      shippingAddress: '',
      subject: '',
      workScope: 'Product Supply',
      paymentTerms: '',
      deliveryTerms: '',
      deliveryNote: '',
      deliveryNoteDate: '',
      referenceNoDate: '',
      otherReferences: '',
      dispatchDocNo: '',
      dispatchedThrough: '',
      destination: '',
      signatoryName: 'Authorised Signatory',
      signatoryRole: ''
    };
  }

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeImageUrl(src) {
    if (!src || typeof src !== 'string') return '';
    const trimmed = src.trim();
    if (/^data:image\/(png|jpeg|jpg|gif|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) return trimmed;
    if (/^[a-zA-Z0-9_./-]+\.(png|jpe?g|gif|webp)$/i.test(trimmed) && !trimmed.includes('..')) return trimmed;
    return '';
  }

  function formatDateDMY(d) {
    if (!d) return '';
    if (typeof d === 'string') {
      const trimmed = d.trim();
      if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(trimmed)) return trimmed;
      const ymd = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      if (ymd) {
        return `${String(ymd[3]).padStart(2, '0')}/${String(ymd[2]).padStart(2, '0')}/${ymd[1]}`;
      }
    }
    const dateObj = new Date(d);
    if (isNaN(dateObj.getTime())) return String(d);
    const day = String(dateObj.getDate()).padStart(2, '0');
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const year = dateObj.getFullYear();
    return `${day}/${month}/${year}`;
  }

  /** Format date as DD-MMM-YY (e.g. 16-Nov-26) matching Tally Proforma Invoice. */
  function formatTallyDate(d) {
    if (!d) return '';
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    let dateObj = null;
    if (typeof d === 'string') {
      const trimmed = d.trim();
      if (/^\d{1,2}-[A-Za-z]{3}-\d{2,4}$/.test(trimmed)) return trimmed;
      const dmy = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (dmy) {
        dateObj = new Date(parseInt(dmy[3], 10), parseInt(dmy[2], 10) - 1, parseInt(dmy[1], 10));
      } else {
        const ymd = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
        if (ymd) {
          dateObj = new Date(parseInt(ymd[1], 10), parseInt(ymd[2], 10) - 1, parseInt(ymd[3], 10));
        } else {
          dateObj = new Date(trimmed);
        }
      }
    } else {
      dateObj = new Date(d);
    }
    if (!dateObj || isNaN(dateObj.getTime())) return String(d);
    const day = String(dateObj.getDate()).padStart(2, '0');
    const mon = months[dateObj.getMonth()];
    const yr = String(dateObj.getFullYear()).slice(-2);
    return `${day}-${mon}-${yr}`;
  }

  function loadFromStorage(key, defaultVal) {
    try {
      const v = localStorage.getItem(key);
      return v ? JSON.parse(v) : defaultVal;
    } catch {
      return defaultVal;
    }
  }

  function saveStorage(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) {
      console.error(e);
    }
  }

  // 3. Indian Currency Formatters & Number-to-Words
  function formatINR(val) {
    if (val === null || val === undefined || isNaN(val)) return '₹0.00';
    return '₹' + Number(val).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function formatTallyAmount(val) {
    if (val === null || val === undefined || isNaN(val)) return '0.00';
    return Number(val).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function numberToWords(amount, prefix = 'Rupees') {
    if (!Number.isFinite(amount) || amount <= 0) return `${prefix} Zero Only`;
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function twoDigits(num) {
      if (num < 20) return ones[num];
      return tens[Math.floor(num / 10)] + (num % 10 ? ' ' + ones[num % 10] : '');
    }

    function threeDigits(num) {
      const h = Math.floor(num / 100);
      const rest = num % 100;
      let res = '';
      if (h > 0) res += ones[h] + ' Hundred';
      if (rest > 0) res += (res ? ' ' : '') + twoDigits(rest);
      return res;
    }

    function convertIndianWhole(num) {
      if (num === 0) return '';
      let out = '';
      const crore = Math.floor(num / 10000000);
      let rem = num % 10000000;
      const lakh = Math.floor(rem / 100000);
      rem %= 100000;
      const thousand = Math.floor(rem / 1000);
      rem %= 1000;

      if (crore > 0) {
        out += (crore >= 100 ? convertIndianWhole(crore) : twoDigits(crore)) + ' Crore ';
      }
      if (lakh > 0) out += twoDigits(lakh) + ' Lakh ';
      if (thousand > 0) out += twoDigits(thousand) + ' Thousand ';
      if (rem > 0) out += threeDigits(rem) + ' ';
      return out.trim();
    }

    const absAmt = Math.abs(amount);
    const whole = Math.floor(absAmt);
    const decimal = Math.round((absAmt - whole) * 100);
    const str = convertIndianWhole(whole) || 'Zero';
    let result = `${prefix} ` + str;
    if (decimal > 0) result += ' and ' + twoDigits(decimal) + ' Paise';
    return result + ' Only';
  }

  /** Compute line items, CGST/SGST tax groups, rounding off, and grand total. */
  function computeInvoiceTotals(items) {
    const taxableByRate = {};
    let totalQty = 0;
    const unitsSet = new Set();

    const lines = (items || []).map(it => {
      const rawRate = parseFloat(it.price);
      const rate = (Number.isFinite(rawRate) && rawRate >= 0) ? rawRate : 0;
      const rawQty = parseInt(it.quantity, 10);
      const qty = (Number.isFinite(rawQty) && rawQty >= 1) ? rawQty : 1;
      const rawDisc = parseFloat(it.discount);
      const disc = Number.isFinite(rawDisc) ? Math.min(100, Math.max(0, rawDisc)) : 0;
      const rawGst = parseFloat(it.gstRate ?? 18);
      const gstRate = Number.isFinite(rawGst) ? Math.min(100, Math.max(0, rawGst)) : 0;
      const unit = (it.unit || 'nos').trim() || 'nos';
      const lineTaxable = Math.round(rate * qty * (1 - disc / 100) * 100) / 100;

      totalQty += qty;
      unitsSet.add(unit);
      taxableByRate[gstRate] = (taxableByRate[gstRate] || 0) + lineTaxable;

      return {
        item: it,
        rate,
        qty,
        disc,
        gstRate,
        unit,
        lineTaxable
      };
    });

    const subtotal = Math.round(lines.reduce((s, l) => s + l.lineTaxable, 0) * 100) / 100;
    const taxGroups = Object.keys(taxableByRate)
      .map(Number)
      .filter(r => r > 0)
      .sort((a, b) => b - a)
      .map(gstRate => {
        const halfRate = gstRate / 2;
        const rateTaxablePaise = Math.round(taxableByRate[gstRate] * 100);
        const cgst = Math.round((rateTaxablePaise * halfRate) / 100) / 100;
        const sgst = Math.round((rateTaxablePaise * halfRate) / 100) / 100;
        return { gstRate, halfRate, cgst, sgst };
      });

    const gstTotal = Math.round(taxGroups.reduce((s, g) => s + g.cgst + g.sgst, 0) * 100) / 100;
    const preRoundTotal = Math.round((subtotal + gstTotal) * 100) / 100;
    const grandTotal = Math.round(preRoundTotal);
    const roundingOff = Math.round((grandTotal - preRoundTotal) * 100) / 100;
    const hasMixedUnits = unitsSet.size > 1;
    const commonUnit = unitsSet.size === 1 ? Array.from(unitsSet)[0] : '';
    const totalQtyDisplay = (!hasMixedUnits && totalQty > 0) ? `${totalQty} ${commonUnit}`.trim() : '';

    return {
      lines,
      subtotal,
      taxGroups,
      gstTotal,
      preRoundTotal,
      grandTotal,
      roundingOff,
      totalQty,
      hasMixedUnits,
      commonUnit,
      totalQtyDisplay
    };
  }

  // 4. Toast Notification
  function showToast(msg) {
    const el = document.getElementById('toastMsg');
    if (!el) return;
    el.textContent = '✓ ' + msg;
    el.classList.add('show');
    setTimeout(() => {
      el.classList.remove('show');
    }, 2400);
  }

  // 5. Filter Logic
  function getFilteredProducts() {
    return products.filter(p => {
      if (state.selectedCategory !== 'All' && p.category !== state.selectedCategory) return false;
      if (state.selectedBrand !== 'All' && p.brand !== state.selectedBrand) return false;
      if (state.searchQuery.trim()) {
        const q = state.searchQuery.toLowerCase().trim();
        const m =
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          String(p.id).includes(q) ||
          (p.specification && p.specification.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          p.category.toLowerCase().includes(q);
        if (!m) return false;
      }
      return true;
    });
  }

  // 6. UI Renders
  function renderCategories() {
    const counts = {};
    products.forEach(p => counts[p.category] = (counts[p.category] || 0) + 1);

    const categories = [
      { name: 'All', label: 'All Products', count: products.length },
      { name: 'Gardening & Planters', label: 'Gardening & Planters', count: counts['Gardening & Planters'] || 0 },
      { name: 'Pest Control Chemicals', label: 'Pest Control Chemicals', count: counts['Pest Control Chemicals'] || 0 },
      { name: 'Equipment & Machinery', label: 'Equipment & Machinery', count: counts['Equipment & Machinery'] || 0 },
      { name: 'Traps & Specialized Solutions', label: 'Fly Catchers & Traps', count: counts['Traps & Specialized Solutions'] || 0 }
    ];

    const container = document.getElementById('categoryPills');
    if (!container) return;
    container.innerHTML = categories.map(c => `
      <button type="button" class="dark-nav-tab ${state.selectedCategory === c.name ? 'active' : ''}" data-category="${escapeHtml(c.name)}">
        <span>${escapeHtml(c.label)}</span>
      </button>
    `).join('');

    container.querySelectorAll('.dark-nav-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedCategory = btn.dataset.category;
        state.selectedBrand = 'All';
        renderCategories();
        renderBrands();
        renderTable();
      });
    });
  }

  function renderBrands() {
    const subset = state.selectedCategory === 'All'
      ? products
      : products.filter(p => p.category === state.selectedCategory);

    const counts = {};
    subset.forEach(p => counts[p.brand] = (counts[p.brand] || 0) + 1);

    const brands = Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const container = document.getElementById('brandPills');
    if (!container) return;

    let html = `
      <span style="font-weight:700; color:#64748b; margin-right:4px; font-size:0.7rem; text-transform:uppercase; letter-spacing:0.04em;">Brands</span>
      <button type="button" class="brand-pill-btn ${state.selectedBrand === 'All' ? 'active' : ''}" data-brand="All">
        All (${subset.length})
      </button>
    `;

    brands.forEach(b => {
      html += `
        <button type="button" class="brand-pill-btn ${state.selectedBrand === b.name ? 'active' : ''}" data-brand="${escapeHtml(b.name)}">
          <span>${escapeHtml(b.name)}</span>
          <span class="pill-count">${b.count}</span>
        </button>
      `;
    });

    container.innerHTML = html;

    container.querySelectorAll('.brand-pill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedBrand = btn.dataset.brand;
        renderBrands();
        renderTable();
      });
    });
  }

  function getBadgeHtml(badge) {
    const cleanLabel = String(badge || 'Equipment').replace(/^[^\w\s]+\s*/u, '').trim() || 'Equipment';
    const b = cleanLabel.toLowerCase();
    let cls = 'badge-equipment';
    if (b.includes('blue')) cls = 'badge-blue';
    else if (b.includes('green')) cls = 'badge-green';
    else if (b.includes('yellow')) cls = 'badge-yellow';
    else if (b.includes('red')) cls = 'badge-red';
    return `<span class="badge-pill ${cls}">${escapeHtml(cleanLabel)}</span>`;
  }

  function renderTable() {
    const filtered = getFilteredProducts();
    const countEl = document.getElementById('showingCount');
    if (countEl) countEl.textContent = filtered.length;

    const container = document.getElementById('catalogContainer');
    if (!container) return;

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="background:white; border-radius:12px; padding:3rem; text-align:center; border:1px solid var(--slate-200);">
          <p style="font-weight:700; color:var(--slate-700); font-size:1.1rem;">No products match your criteria</p>
          <p style="color:var(--slate-400); font-size:0.8rem; margin-top:0.35rem;">Try adjusting the search query or selecting "All Brands".</p>
        </div>
      `;
      return;
    }

    // Build groups
    let groups = [];
    if (state.groupBy === 'brand') {
      const map = {};
      filtered.forEach(p => {
        if (!map[p.brand]) map[p.brand] = [];
        map[p.brand].push(p);
      });
      groups = Object.keys(map).sort().map(b => ({
        title: b,
        icon: b === 'GARDEN' ? '🌱' : (b === 'FLYCATCHERS' ? '⚡' : '🏷️'),
        subtitle: 'Authorized Brand Line',
        products: map[b]
      }));
    } else if (state.groupBy === 'category') {
      const order = ['Gardening & Planters', 'Pest Control Chemicals', 'Equipment & Machinery', 'Traps & Specialized Solutions'];
      const icons = { 'Gardening & Planters': '🌱', 'Pest Control Chemicals': '🧪', 'Equipment & Machinery': '⚙️', 'Traps & Specialized Solutions': '🪤' };
      const map = {};
      filtered.forEach(p => {
        if (!map[p.category]) map[p.category] = [];
        map[p.category].push(p);
      });
      groups = order.filter(c => map[c] && map[c].length > 0).map(c => ({
        title: c,
        icon: icons[c] || '📋',
        subtitle: 'Harith Wholesale Portfolio',
        products: map[c]
      }));
    } else {
      groups = [{
        title: `All Products (${filtered.length} items)`,
        icon: '📑',
        subtitle: 'Harith Unified Catalog',
        products: filtered
      }];
    }

    let html = '';
    groups.forEach(g => {
      html += `
        <div class="catalog-group-card">
          <div class="group-header-banner">
            <div class="group-title-flex">
              <span class="group-title-text">${escapeHtml(g.title)}</span>
              <span class="group-count-badge">${g.products.length}</span>
            </div>
            <span class="group-subtitle">${escapeHtml(g.subtitle)}</span>
          </div>

          <!-- Reference Image Table Structure -->
          <div class="table-responsive">
            <table class="catalog-table">
              <thead>
                <tr>
                  <th class="col-select">Select</th>
                  <th class="col-num">#</th>
                  <th class="col-product">Product Name</th>
                  <th class="col-brand">Brand</th>
                  <th class="col-spec">Active Ingredient / Specification</th>
                  <th class="col-badge">Toxicity</th>
                  <th class="col-action">Action</th>
                </tr>
              </thead>
              <tbody>
      `;

      g.products.forEach(p => {
        const inCart = state.cartItems.find(it => it.id === p.id);
        const safeImg = safeImageUrl(p.image);
        const hasImage = Boolean(safeImg);
        const specText = p.specification || (p.description ? p.description.substring(0, 85) + '...' : '-');

        html += `
          <tr class="${inCart ? 'row-in-cart' : ''}">
            <td class="col-select">
              <input type="checkbox" class="product-chk" data-id="${p.id}" ${inCart ? 'checked' : ''} style="cursor:pointer; width:16px; height:16px;" />
            </td>
            <td class="col-num">${p.id}</td>
            <td class="col-product">
              <div class="product-cell-flex">
                ${hasImage ? `
                  <button type="button" class="product-thumbnail-btn preview-img-btn" data-src="${escapeHtml(safeImg)}" data-name="${escapeHtml(p.name)}" title="Click to enlarge image">
                    <img src="${escapeHtml(safeImg)}" alt="${escapeHtml(p.name)}" loading="lazy" />
                  </button>
                ` : ''}
                <div>
                  <span class="product-title-text view-detail-btn" data-id="${p.id}">
                    ${escapeHtml(p.name)}
                  </span>
                  <div class="product-meta-sub">
                    <span style="font-family:monospace;">${escapeHtml(p.sku)}</span>
                    ${p.basePrice > 0 ? `<span style="color:#15803d; font-weight:700;">${formatINR(p.basePrice)}</span>` : ''}
                  </div>
                </div>
              </div>
            </td>
            <td class="col-brand">
              <span class="brand-label">${escapeHtml(p.brand)}</span>
            </td>
            <td class="col-spec">
              <div style="max-height:2.6rem; overflow:hidden; text-overflow:ellipsis;">
                ${escapeHtml(specText)}
              </div>
            </td>
            <td class="col-badge">
              ${getBadgeHtml(p.badge)}
            </td>
            <td class="col-action">
              <button type="button" class="btn ${inCart ? 'btn-success' : 'btn-outline'} toggle-cart-btn" data-id="${p.id}" style="padding:0.3rem 0.6rem; font-size:0.75rem;">
                ${inCart ? `✓ Added (${inCart.quantity})` : '+ Add'}
              </button>
            </td>
          </tr>
        `;
      });

      html += `
              </tbody>
            </table>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;

    // Attach Event Listeners
    container.querySelectorAll('.product-chk').forEach(chk => {
      chk.addEventListener('change', () => toggleCartItem(parseInt(chk.dataset.id)));
    });

    container.querySelectorAll('.toggle-cart-btn').forEach(btn => {
      btn.addEventListener('click', () => toggleCartItem(parseInt(btn.dataset.id)));
    });

    container.querySelectorAll('.view-detail-btn').forEach(el => {
      el.addEventListener('click', () => openProductDetails(parseInt(el.dataset.id)));
    });

    container.querySelectorAll('.preview-img-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openImageLightbox(btn.dataset.src, btn.dataset.name);
      });
    });
  }

  // 7. Cart Operations & Free-Typing Inputs
  function toggleCartItem(id) {
    const prod = products.find(p => p.id === id);
    if (!prod) return;

    const existingIdx = state.cartItems.findIndex(it => it.id === id);
    if (existingIdx >= 0) {
      state.cartItems.splice(existingIdx, 1);
      showToast(`Removed "${prod.name}" from quote`);
    } else {
      state.cartItems.push({
        id: prod.id,
        sku: prod.sku,
        name: prod.name,
        brand: prod.brand,
        category: prod.category,
        image: prod.image,
        specification: prod.specification,
        subtitle: prod.subtitle || '',
        bulletSpecs: prod.bulletSpecs || [],
        detailedSpecs: prod.detailedSpecs || {},
        hsn: prod.hsn || '',
        price: prod.basePrice > 0 ? prod.basePrice : 0,
        quantity: 1,
        unit: prod.unit || 'nos',
        discount: 0,
        gstRate: 18
      });
      showToast(`Added "${prod.name}" to quotation cart`);
    }

    saveStorage('harith_vanilla_cart', state.cartItems);
    renderCartItemsList();
    updateCartTotals();
    renderTable();
  }

  function renderCartItemsList() {
    const drawerList = document.getElementById('drawerCartList');
    if (!drawerList) return;

    if (state.cartItems.length === 0) {
      drawerList.innerHTML = `
        <div style="text-align:center; padding:3rem 1rem;">
          <p style="font-weight:700; color:var(--slate-800); font-size:1.05rem;">Your quotation cart is empty</p>
          <p style="color:var(--slate-400); font-size:0.8rem; margin-top:0.25rem;">Select products from the catalog table to configure prices &amp; quantities.</p>
        </div>
      `;
      return;
    }

    function calcCartItemLineTotal(it) {
      const rawPrice = parseFloat(it.price);
      const numericPrice = (Number.isFinite(rawPrice) && rawPrice >= 0) ? rawPrice : 0;
      const rawQty = parseInt(it.quantity, 10);
      const qty = (Number.isFinite(rawQty) && rawQty >= 1) ? rawQty : 1;
      const rawDisc = parseFloat(it.discount);
      const disc = Number.isFinite(rawDisc) ? Math.min(100, Math.max(0, rawDisc)) : 0;
      const rawGst = parseFloat(it.gstRate ?? 18);
      const gst = Number.isFinite(rawGst) ? Math.min(100, Math.max(0, rawGst)) : 0;
      const lineTaxable = numericPrice * qty * (1 - disc / 100);
      return lineTaxable * (1 + gst / 100);
    }

    function updateCardLineTotal(el, it) {
      const card = el.closest('.cart-item-card');
      if (!card) return;
      const totalSpan = card.querySelector('.cart-line-total-val');
      if (totalSpan) totalSpan.textContent = formatINR(calcCartItemLineTotal(it));
    }

    drawerList.innerHTML = state.cartItems.map(it => {
      const lineTotal = calcCartItemLineTotal(it);
      const safeImg = safeImageUrl(it.image);
      const safePrice = escapeHtml(it.price !== undefined ? it.price : 0);
      const safeQty = Math.max(1, parseInt(it.quantity, 10) || 1);
      const safeGst = escapeHtml(it.gstRate !== undefined ? it.gstRate : 18);
      const safeDisc = escapeHtml(it.discount !== undefined ? it.discount : 0);

      return `
        <div class="cart-item-card" data-id="${it.id}">
          <div class="cart-item-top">
            <div style="display:flex; align-items:center; gap:0.65rem;">
              ${safeImg ? `<img src="${escapeHtml(safeImg)}" style="width:42px; height:42px; object-fit:contain; background:white; border-radius:6px; border:1px solid var(--slate-200); padding:2px;" />` : `<div style="width:42px; height:42px; background:white; border-radius:6px; border:1px solid var(--slate-200); display:flex; align-items:center; justify-content:center; font-weight:800; font-size:0.75rem; color:var(--slate-400);">#${it.id}</div>`}
              <div>
                <h4 style="font-size:0.85rem; font-weight:800; color:var(--slate-900); line-height:1.2;">${escapeHtml(it.name)}</h4>
                <span style="font-size:0.7rem; color:var(--slate-400); font-family:monospace;">${escapeHtml(it.brand)} • ${escapeHtml(it.sku)}</span>
              </div>
            </div>
            <button type="button" class="remove-cart-item-btn" data-id="${it.id}" style="background:none; border:none; color:var(--slate-400); cursor:pointer; font-size:1.2rem; line-height:1;" title="Remove item">✕</button>
          </div>

          <!-- Free-Typing Unit Price & Quantity Inputs -->
          <div class="cart-item-inputs">
            <div>
              <label class="input-label">Unit Rate (₹)</label>
              <div class="price-input-box">
                <span class="price-input-prefix">₹</span>
                <input
                  type="text"
                  inputmode="decimal"
                  class="price-input-field cart-price-input"
                  data-id="${it.id}"
                  value="${safePrice}"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div>
              <label class="input-label">Quantity</label>
              <div class="qty-stepper">
                <button type="button" class="qty-dec-btn" data-id="${it.id}">−</button>
                <input type="number" min="1" class="cart-qty-input" data-id="${it.id}" value="${safeQty}" />
                <button type="button" class="qty-inc-btn" data-id="${it.id}">+</button>
              </div>
            </div>

            <div>
              <label class="input-label">GST (%)</label>
              <div class="price-input-box">
                <input
                  type="text"
                  inputmode="decimal"
                  class="price-input-field cart-gst-input"
                  data-id="${it.id}"
                  value="${safeGst}"
                  placeholder="18"
                  style="text-align:right;"
                />
                <span class="price-input-prefix" style="padding-left:2px;">%</span>
              </div>
            </div>

            <div style="text-align:right;">
              <span class="input-label">Line Total</span>
              <span class="cart-line-total-val" style="font-size:0.88rem; font-weight:800; color:var(--slate-900); display:block;">
                ${formatINR(lineTotal)}
              </span>
            </div>
          </div>

          <!-- HSN/SAC, Unit (per), Discount % -->
          <div class="cart-item-subinputs">
            <div>
              <label class="input-label">HSN/SAC</label>
              <input type="text" class="form-control cart-hsn-input" data-id="${it.id}" value="${escapeHtml(it.hsn || '')}" placeholder="Enter HSN/SAC" style="padding:0.25rem 0.4rem; font-size:0.75rem;" />
            </div>
            <div>
              <label class="input-label">Unit (per)</label>
              <input type="text" class="form-control cart-unit-input" data-id="${it.id}" value="${escapeHtml(it.unit || 'nos')}" placeholder="nos" style="padding:0.25rem 0.4rem; font-size:0.75rem;" />
            </div>
            <div>
              <label class="input-label">Disc. %</label>
              <input type="text" inputmode="decimal" class="form-control cart-disc-input" data-id="${it.id}" value="${safeDisc}" placeholder="0" style="padding:0.25rem 0.4rem; font-size:0.75rem;" />
            </div>
          </div>
        </div>
      `;
    }).join('');

    function bindDecimalCartInput(selector, propName, maxVal = Infinity) {
      drawerList.querySelectorAll(selector).forEach(inp => {
        inp.addEventListener('input', () => {
          const id = parseInt(inp.dataset.id);
          const it = state.cartItems.find(x => x.id === id);
          if (!it) return;

          it[propName] = inp.value;
          updateCardLineTotal(inp, it);
          updateCartTotals();
          saveStorage('harith_vanilla_cart', state.cartItems);
        });

        inp.addEventListener('blur', () => {
          const id = parseInt(inp.dataset.id);
          const it = state.cartItems.find(x => x.id === id);
          if (!it) return;

          const val = parseFloat(inp.value);
          let normalized = (inp.value.trim() === '' || !Number.isFinite(val) || val < 0) ? 0 : val;
          if (Number.isFinite(maxVal)) {
            normalized = Math.min(maxVal, normalized);
          }
          it[propName] = normalized;
          inp.value = normalized;
          updateCardLineTotal(inp, it);
          updateCartTotals();
          saveStorage('harith_vanilla_cart', state.cartItems);
        });
      });
    }

    // Attach Event Listeners to inputs without destroying elements on input
    bindDecimalCartInput('.cart-price-input', 'price');

    drawerList.querySelectorAll('.cart-qty-input').forEach(inp => {
      inp.addEventListener('input', () => {
        const id = parseInt(inp.dataset.id);
        const it = state.cartItems.find(x => x.id === id);
        if (!it) return;

        it.quantity = Math.max(1, parseInt(inp.value) || 1);
        updateCardLineTotal(inp, it);
        updateCartTotals();
        saveStorage('harith_vanilla_cart', state.cartItems);
      });
    });

    drawerList.querySelectorAll('.qty-inc-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.id);
        const it = state.cartItems.find(x => x.id === id);
        if (!it) return;

        it.quantity = (parseInt(it.quantity) || 1) + 1;
        const card = btn.closest('.cart-item-card');
        if (card) {
          const qInp = card.querySelector('.cart-qty-input');
          if (qInp) qInp.value = it.quantity;
        }
        updateCardLineTotal(btn, it);
        updateCartTotals();
        saveStorage('harith_vanilla_cart', state.cartItems);
      });
    });

    drawerList.querySelectorAll('.qty-dec-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.id);
        const it = state.cartItems.find(x => x.id === id);
        if (!it) return;

        it.quantity = Math.max(1, (parseInt(it.quantity) || 1) - 1);
        const card = btn.closest('.cart-item-card');
        if (card) {
          const qInp = card.querySelector('.cart-qty-input');
          if (qInp) qInp.value = it.quantity;
        }
        updateCardLineTotal(btn, it);
        updateCartTotals();
        saveStorage('harith_vanilla_cart', state.cartItems);
      });
    });

    bindDecimalCartInput('.cart-gst-input', 'gstRate', 100);
    bindDecimalCartInput('.cart-disc-input', 'discount', 100);

    drawerList.querySelectorAll('.cart-hsn-input').forEach(inp => {
      inp.addEventListener('input', () => {
        const id = parseInt(inp.dataset.id);
        const it = state.cartItems.find(x => x.id === id);
        if (!it) return;
        it.hsn = inp.value;
        saveStorage('harith_vanilla_cart', state.cartItems);
      });
    });

    drawerList.querySelectorAll('.cart-unit-input').forEach(inp => {
      inp.addEventListener('input', () => {
        const id = parseInt(inp.dataset.id);
        const it = state.cartItems.find(x => x.id === id);
        if (!it) return;
        it.unit = inp.value;
        saveStorage('harith_vanilla_cart', state.cartItems);
      });
    });

    drawerList.querySelectorAll('.remove-cart-item-btn').forEach(btn => {
      btn.addEventListener('click', () => toggleCartItem(parseInt(btn.dataset.id)));
    });
  }

  function updateCartTotals() {
    const totals = computeInvoiceTotals(state.cartItems);
    const totalCount = totals.hasMixedUnits ? state.cartItems.length : totals.totalQty;
    const taxableTotal = totals.subtotal;
    const totalGst = totals.gstTotal;
    const grandTotal = totals.grandTotal;

    // Header Cart Badge
    const headBadge = document.getElementById('headerCartCount');
    if (headBadge) headBadge.textContent = totalCount;

    // Header Drafts Badge
    const draftsBadge = document.getElementById('headerDraftsCount');
    if (draftsBadge) draftsBadge.textContent = state.drafts.length;

    // Sticky Bottom Bar
    const stickyBar = document.getElementById('bottomStickyCart');
    if (stickyBar) {
      if (state.cartItems.length > 0) {
        stickyBar.style.display = 'flex';
        document.getElementById('stickyCartCount').textContent = totalCount;
        document.getElementById('stickyItemCount').textContent = `${state.cartItems.length} products selected`;
        document.getElementById('stickySubtotal').textContent = formatINR(taxableTotal);
      } else {
        stickyBar.style.display = 'none';
      }
    }

    // Drawer Totals
    const dSubtotal = document.getElementById('drawerSubtotal');
    if (dSubtotal) dSubtotal.textContent = formatINR(taxableTotal);
    const dGst = document.getElementById('drawerGstTotal');
    if (dGst) dGst.textContent = formatINR(totalGst);
    const dGrand = document.getElementById('drawerGrandTotal');
    if (dGrand) dGrand.textContent = formatINR(grandTotal);
    const dWords = document.getElementById('drawerTotalWords');
    if (dWords) dWords.textContent = numberToWords(grandTotal, 'INR');
  }

  const CLIENT_SYNC_FIELDS = [
    'quoteRef', 'quoteDate', 'validTill', 'buyerOrderNo', 'buyerOrderDate',
    'customerName', 'consigneeName', 'contactPerson', 'phone', 'email',
    'gstin', 'stateCode', 'address', 'shippingAddress', 'subject',
    'workScope', 'paymentTerms', 'deliveryTerms', 'deliveryNote',
    'deliveryNoteDate', 'referenceNoDate', 'otherReferences',
    'dispatchDocNo', 'dispatchedThrough', 'destination', 'signatoryName'
  ];

  function syncClientInputs() {
    const todayRaw = toLocalISODate(new Date());
    const nextMonthRaw = toLocalISODate(new Date(Date.now() + 30 * 86400000));

    ['input_', 'modal_'].forEach(prefix => {
      CLIENT_SYNC_FIELDS.forEach(field => {
        const el = document.getElementById(prefix + field);
        if (!el) return;
        if (field === 'quoteDate') {
          el.value = state.quoteMeta.quoteDateRaw || todayRaw;
        } else if (field === 'validTill') {
          el.value = state.quoteMeta.validTillRaw || nextMonthRaw;
        } else if (field === 'buyerOrderDate') {
          el.value = state.quoteMeta.buyerOrderDateRaw || state.quoteMeta.quoteDateRaw || todayRaw;
        } else {
          el.value = state.quoteMeta[field] || '';
        }
      });
    });
  }

  // 8. Draft Management (Save as Draft, Make a New One, Load, Duplicate, Delete)
  function saveCurrentAsDraft(notify = true) {
    if (state.cartItems.length === 0 && !state.quoteMeta.customerName) {
      alert('Cannot save an empty quotation. Please select products or enter customer details.');
      return;
    }

    if (!state.quoteMeta.quoteRef) {
      state.quoteMeta.quoteRef = getNextContinuousQuoteRef(false);
    }
    syncQuoteRefCounter(state.quoteMeta.quoteRef);

    const normalizedItems = state.cartItems.map(normalizeCartItem).filter(Boolean);
    const totals = computeInvoiceTotals(normalizedItems);
    const subtotal = totals.subtotal;
    const totalGst = totals.gstTotal;
    const grandTotal = totals.grandTotal;

    const draft = {
      id: state.quoteMeta.quoteRef || ('draft_' + Date.now()),
      savedAt: new Date().toISOString(),
      quoteMeta: { ...state.quoteMeta },
      cartItems: JSON.parse(JSON.stringify(normalizedItems)),
      totals: {
        itemCount: normalizedItems.length,
        subtotal: subtotal,
        gstTotal: totalGst,
        grandTotal: grandTotal
      }
    };

    // Replace if same quoteRef exists, otherwise prepend
    const idx = state.drafts.findIndex(d => d.quoteMeta.quoteRef === state.quoteMeta.quoteRef);
    if (idx >= 0) {
      state.drafts[idx] = draft;
    } else {
      state.drafts.unshift(draft);
    }

    saveStorage('harith_vanilla_drafts', state.drafts);
    updateCartTotals();

    if (notify) {
      showToast(`Draft "${state.quoteMeta.quoteRef}" saved successfully!`);
    }
  }

  function startNewQuotation(confirmFirst = true) {
    if (confirmFirst && state.cartItems.length > 0) {
      const saveFirst = confirm('Would you like to save the current quotation as a draft before starting a new one?\n\nClick [OK] to Save Draft & Start New\nClick [Cancel] to Continue without Saving');
      if (saveFirst) {
        saveCurrentAsDraft(false);
      }
    }

    // Reset to fresh state with next continuous sequential quote reference (preserving active prefix/format)
    const activeRef = state.quoteMeta?.quoteRef || '';
    state.cartItems = [];
    const nextRef = getNextContinuousQuoteRef(true, activeRef);
    state.quoteMeta = createDefaultQuoteMeta(nextRef);

    saveStorage('harith_vanilla_cart', state.cartItems);
    saveStorage('harith_vanilla_quote_meta', state.quoteMeta);

    syncClientInputs();
    renderCartItemsList();
    updateCartTotals();
    renderTable();

    showToast(`Started new sequential quotation: ${state.quoteMeta.quoteRef}`);
  }

  function renderDraftsModal() {
    const container = document.getElementById('draftsListContainer');
    if (!container) return;

    if (state.drafts.length === 0) {
      container.innerHTML = `
        <div style="text-align:center; padding:3rem 1rem; color:var(--slate-500);">
          <div style="font-size:2.5rem; margin-bottom:0.5rem;">📂</div>
          <p style="font-weight:700; font-size:1rem; color:var(--slate-800);">No saved drafts found</p>
          <p style="font-size:0.8rem; margin-top:0.25rem;">When you click "Save Draft" in the cart or quotation view, your quotes will appear here.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = state.drafts.map(d => {
      const q = d.quoteMeta || {};
      const t = d.totals || {};
      const savedDate = new Date(d.savedAt).toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short'
      });

      return `
        <div class="draft-card-item">
          <div>
            <div style="display:flex; align-items:center; gap:0.5rem;">
              <strong style="font-size:0.95rem; color:var(--primary); font-family:monospace;">${escapeHtml(q.quoteRef || d.id || '')}</strong>
              <span style="font-size:0.7rem; color:var(--slate-400);">• Saved ${escapeHtml(savedDate)}</span>
            </div>
            <div style="font-weight:700; color:var(--slate-900); font-size:0.88rem; margin-top:2px;">
              ${escapeHtml(q.customerName || 'Unnamed Customer')}
            </div>
            <div style="font-size:0.75rem; color:var(--slate-500); margin-top:2px;">
              ${t.itemCount || 0} Products • Total: <strong style="color:var(--slate-900);">${formatINR(t.grandTotal || 0)}</strong>
              ${q.subject ? ` • <em>${escapeHtml(q.subject)}</em>` : ''}
            </div>
          </div>

          <div style="display:flex; align-items:center; gap:0.4rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-outline load-draft-btn" data-id="${escapeHtml(d.id)}" style="padding:0.35rem 0.65rem; font-size:0.75rem;">
              Load &amp; Edit
            </button>
            <button type="button" class="btn btn-dark view-draft-bill-btn" data-id="${escapeHtml(d.id)}" style="padding:0.35rem 0.65rem; font-size:0.75rem;">
              View Bill
            </button>
            <button type="button" class="btn btn-outline duplicate-draft-btn" data-id="${escapeHtml(d.id)}" style="padding:0.35rem 0.65rem; font-size:0.75rem;" title="Duplicate draft">
              Clone
            </button>
            <button type="button" class="btn btn-danger delete-draft-btn" data-id="${escapeHtml(d.id)}" style="padding:0.35rem 0.65rem; font-size:0.75rem;" title="Delete draft">
              Delete
            </button>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.load-draft-btn').forEach(btn => {
      btn.addEventListener('click', () => loadDraft(btn.dataset.id, true));
    });
    container.querySelectorAll('.view-draft-bill-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        loadDraft(btn.dataset.id, false);
        document.getElementById('draftsModal').classList.remove('active');
        openQuote();
      });
    });
    container.querySelectorAll('.duplicate-draft-btn').forEach(btn => {
      btn.addEventListener('click', () => duplicateDraft(btn.dataset.id));
    });
    container.querySelectorAll('.delete-draft-btn').forEach(btn => {
      btn.addEventListener('click', () => deleteDraft(btn.dataset.id));
    });
  }

  function loadDraft(id, openDrawer = true) {
    const draft = state.drafts.find(d => d.id === id);
    if (!draft) return;

    const loadedMeta = normalizeQuoteMeta(draft.quoteMeta);
    if (loadedMeta.quoteDate && !draft.quoteMeta?.quoteDateRaw) {
      const m = String(loadedMeta.quoteDate).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
      if (m) {
        loadedMeta.quoteDateRaw = `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
      }
    }
    if (!draft.quoteMeta?.buyerOrderDateRaw) {
      loadedMeta.buyerOrderDateRaw = loadedMeta.quoteDateRaw;
      loadedMeta.buyerOrderDate = loadedMeta.quoteDate;
    }

    state.quoteMeta = loadedMeta;
    state.cartItems = Array.isArray(draft.cartItems)
      ? JSON.parse(JSON.stringify(draft.cartItems)).map(normalizeCartItem).filter(Boolean)
      : [];

    saveStorage('harith_vanilla_cart', state.cartItems);
    saveStorage('harith_vanilla_quote_meta', state.quoteMeta);

    syncClientInputs();
    renderCartItemsList();
    updateCartTotals();
    renderTable();

    document.getElementById('draftsModal').classList.remove('active');
    showToast(`Loaded quotation draft: ${state.quoteMeta.quoteRef}`);

    if (openDrawer) {
      openCart();
    }
  }

  function duplicateDraft(id) {
    const draft = state.drafts.find(d => d.id === id);
    if (!draft) return;

    const sourceRef = draft.quoteMeta?.quoteRef || state.quoteMeta?.quoteRef || '';
    const newRef = getNextContinuousQuoteRef(true, sourceRef);
    const todayIso = toLocalISODate(new Date());
    const todayDmy = formatDateDMY(new Date());
    const newDraft = {
      ...JSON.parse(JSON.stringify(draft)),
      id: newRef,
      savedAt: new Date().toISOString(),
      quoteMeta: {
        ...normalizeQuoteMeta(draft.quoteMeta),
        quoteRef: newRef,
        quoteDate: todayDmy,
        quoteDateRaw: todayIso,
        buyerOrderDate: todayDmy,
        buyerOrderDateRaw: todayIso
      }
    };

    state.drafts.unshift(newDraft);
    saveStorage('harith_vanilla_drafts', state.drafts);
    renderDraftsModal();
    updateCartTotals();
    showToast(`Duplicated quotation as: ${newRef} (Continuous sequence)`);
  }

  function deleteDraft(id) {
    if (!confirm('Are you sure you want to delete this saved quotation draft?')) return;
    state.drafts = state.drafts.filter(d => d.id !== id);
    saveStorage('harith_vanilla_drafts', state.drafts);
    renderDraftsModal();
    updateCartTotals();
    showToast('Deleted quotation draft');
  }

  // 9. Shared Tally Proforma Invoice Data Builder & Renderer (100% Faithful to template.pdf)
  function prepareInvoiceRenderData(q, items) {
    const totals = computeInvoiceTotals(items);
    const invDate = formatTallyDate(q.quoteDateRaw || q.quoteDate || new Date());
    const ordDate = formatTallyDate(q.buyerOrderDateRaw || q.buyerOrderDate || q.quoteDateRaw || q.quoteDate || new Date());

    function buildAddressBlock(addr, phone, contactPerson) {
      let text = (addr || '').trim();
      const contactParts = [phone, contactPerson].filter(Boolean).join(' - ');
      if (contactParts && !text.toLowerCase().includes('contact:')) {
        text = text ? `${text}, Contact: ${contactParts}` : `Contact: ${contactParts}`;
      }
      return text;
    }

    const buyerName = q.customerName || '';
    const buyerAddr = buildAddressBlock(q.address, q.phone, q.contactPerson);
    const consigneeName = (q.consigneeName || '').trim() || buyerName;
    const consigneeAddr = buildAddressBlock(
      (q.shippingAddress || '').trim() || q.address,
      q.phone,
      q.contactPerson
    );

    const itemRowsHeightPx = totals.lines.reduce((sum, l) => sum + (l.item && l.item.image ? 40 : 22), 0);
    const taxRowCount = (totals.taxGroups.length * 2) + (Math.abs(totals.roundingOff) >= 0.005 ? 1 : 0);
    const spacerPx = Math.max(24, 425 - itemRowsHeightPx - (taxRowCount * 17));
    const spacerPt = Math.max(18, Math.round(spacerPx * 0.72));

    return {
      totals,
      invDate,
      ordDate,
      buyerName,
      buyerAddr,
      consigneeName,
      consigneeAddr,
      gstin: q.gstin || '',
      stateCode: q.stateCode || 'Tamil Nadu, Code : 33',
      wordsINR: numberToWords(totals.grandTotal, 'INR'),
      spacerPx,
      spacerPt
    };
  }

  function renderQuotationDocument() {
    const q = state.quoteMeta;
    const items = state.cartItems;
    const docEl = document.getElementById('quotationDocumentSheet');
    if (!docEl) return;

    const data = prepareInvoiceRenderData(q, items);
    const { totals } = data;
    const emblemFallback = (typeof window !== 'undefined' && window.HARITH_EMBLEM_BASE64) ? window.HARITH_EMBLEM_BASE64 : 'harith_logo.png';

    const itemRowsHtml = totals.lines.map((line, idx) => {
      const it = line.item;
      const safeImg = safeImageUrl(it.image);
      const descHtml = safeImg
        ? `<div class="tally-item-with-img">
             <img src="${escapeHtml(safeImg)}" alt="${escapeHtml(it.name || '')}" class="tally-item-thumb" onerror="this.style.display='none';" />
             <span>${escapeHtml(it.name || '')}</span>
           </div>`
        : escapeHtml(it.name || '');

      return `
        <tr class="tally-item-row">
          <td style="text-align:center;">${idx + 1}</td>
          <td style="font-weight:700;">${descHtml}</td>
          <td style="text-align:left;">${escapeHtml(it.hsn || '')}</td>
          <td style="text-align:right; font-weight:700;">${line.qty} ${escapeHtml(line.unit)}</td>
          <td style="text-align:right;">${formatTallyAmount(line.rate)}</td>
          <td style="text-align:center;">${escapeHtml(line.unit)}</td>
          <td style="text-align:right;">${line.disc > 0 ? line.disc + '%' : ''}</td>
          <td style="text-align:right; font-weight:700;">${formatTallyAmount(line.lineTaxable)}</td>
        </tr>
      `;
    }).join('');

    const taxRowsHtml = totals.taxGroups.map(g => `
      <tr class="tally-tax-row">
        <td></td>
        <td class="tally-tax-label-cell">Output CGST @${g.halfRate}%</td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td style="text-align:right; font-weight:700;">${formatTallyAmount(g.cgst)}</td>
      </tr>
      <tr class="tally-tax-row">
        <td></td>
        <td class="tally-tax-label-cell">Output SGST @ ${g.halfRate}%</td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td style="text-align:right; font-weight:700;">${formatTallyAmount(g.sgst)}</td>
      </tr>
    `).join('');

    const roundingRowHtml = Math.abs(totals.roundingOff) >= 0.005 ? `
      <tr class="tally-tax-row">
        <td></td>
        <td class="tally-tax-label-cell">Rounding &nbsp;Off</td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td style="text-align:right; font-weight:700;">${totals.roundingOff < 0 ? '(-)' + Math.abs(totals.roundingOff).toFixed(2) : totals.roundingOff.toFixed(2)}</td>
      </tr>
    ` : '';

    docEl.innerHTML = `
      <div class="tally-doc">
        <div class="tally-title">PROFORMA INVOICE</div>

        <div class="tally-outer-box">
          <!-- Top Header & Metadata Grid -->
          <table class="tally-top-table">
            <tr>
              <td class="tally-top-left">
                <!-- Seller Details -->
                <div class="tally-seller-box">
                  <img src="harith_emblem_circle.png" alt="Harith Garden and Pest Clinic" class="tally-seller-logo" onerror="this.onerror=null; this.src='${emblemFallback}';" />
                  <div class="tally-seller-info">
                    <div class="tally-seller-name">Harith Garden and Pest Clinic (2026-2027)</div>
                    <div>#1, Vandikaran Street,</div>
                    <div>West Mambalam, Chennai - 600033</div>
                    <div>LUT No: AD330625006425D &amp; Date: 04.06.2025</div>
                    <div>Land Line : 044-24335612</div>
                    <div>Mob : 9841723449 / 9444904349</div>
                    <div>MSME - UDYAM-TN-02-0084027</div>
                    <div>E-Mail : harithgpc@gmail.com</div>
                    <div>GSTIN/UIN: 33AHMPA5611Q1Z8</div>
                    <div>State Name : &nbsp;Tamil Nadu, Code : 33</div>
                  </div>
                </div>

                <!-- Consignee (Ship to) -->
                <div class="tally-party-box has-bottom-border">
                  <div class="tally-party-label">Consignee (Ship to)</div>
                  <div class="tally-party-name">${escapeHtml(data.consigneeName)}</div>
                  <div class="tally-party-addr">${escapeHtml(data.consigneeAddr)}</div>
                  <div class="tally-party-kv">
                    <span>GSTIN/UIN</span>
                    <span>: ${escapeHtml(data.gstin)}</span>
                  </div>
                  <div class="tally-party-kv">
                    <span>State Name</span>
                    <span>: ${escapeHtml(data.stateCode)}</span>
                  </div>
                </div>

                <!-- Buyer (Bill to) -->
                <div class="tally-party-box">
                  <div class="tally-party-label">Buyer (Bill to)</div>
                  <div class="tally-party-name">${escapeHtml(data.buyerName)}</div>
                  <div class="tally-party-addr">${escapeHtml(data.buyerAddr)}</div>
                  <div class="tally-party-kv">
                    <span>GSTIN/UIN</span>
                    <span>: ${escapeHtml(data.gstin)}</span>
                  </div>
                  <div class="tally-party-kv">
                    <span>State Name</span>
                    <span>: ${escapeHtml(data.stateCode)}</span>
                  </div>
                </div>
              </td>

              <td class="tally-top-right">
                <table class="tally-meta-grid">
                  <tr>
                    <td>
                      <div class="tally-meta-lbl">Invoice No.</div>
                      <div class="tally-meta-val">${escapeHtml(q.quoteRef || '')}</div>
                    </td>
                    <td>
                      <div class="tally-meta-lbl">Dated</div>
                      <div class="tally-meta-val">${escapeHtml(data.invDate)}</div>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div class="tally-meta-lbl">Delivery Note</div>
                      <div class="tally-meta-val regular">${escapeHtml(q.deliveryNote || '')}</div>
                    </td>
                    <td>
                      <div class="tally-meta-lbl">Mode/Terms of Payment</div>
                      <div class="tally-meta-val regular">${escapeHtml(q.paymentTerms || '')}</div>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div class="tally-meta-lbl">Reference No. &amp; Date.</div>
                      <div class="tally-meta-val regular">${escapeHtml(q.referenceNoDate || '')}</div>
                    </td>
                    <td>
                      <div class="tally-meta-lbl">Other References</div>
                      <div class="tally-meta-val regular">${escapeHtml(q.otherReferences || '')}</div>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div class="tally-meta-lbl">Buyer&rsquo;s Order No.</div>
                      <div class="tally-meta-val">${escapeHtml(q.buyerOrderNo || '')}</div>
                    </td>
                    <td>
                      <div class="tally-meta-lbl">Dated</div>
                      <div class="tally-meta-val">${escapeHtml(data.ordDate)}</div>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div class="tally-meta-lbl">Dispatch Doc No.</div>
                      <div class="tally-meta-val regular">${escapeHtml(q.dispatchDocNo || '')}</div>
                    </td>
                    <td>
                      <div class="tally-meta-lbl">Delivery Note Date</div>
                      <div class="tally-meta-val regular">${escapeHtml(q.deliveryNoteDate || '')}</div>
                    </td>
                  </tr>
                  <tr>
                    <td>
                      <div class="tally-meta-lbl">Dispatched through</div>
                      <div class="tally-meta-val regular">${escapeHtml(q.dispatchedThrough || '')}</div>
                    </td>
                    <td>
                      <div class="tally-meta-lbl">Destination</div>
                      <div class="tally-meta-val regular">${escapeHtml(q.destination || '')}</div>
                    </td>
                  </tr>
                  <tr class="tally-delivery-row">
                    <td colspan="2">
                      <div class="tally-meta-lbl">Terms of Delivery</div>
                      <div class="tally-meta-val regular" style="white-space:pre-line;">${escapeHtml(q.deliveryTerms || '')}</div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>

          <!-- 8-Column Items Table -->
          <table class="tally-items-table">
            <colgroup>
              <col style="width:3.5%;">
              <col style="width:49%;">
              <col style="width:9%;">
              <col style="width:9%;">
              <col style="width:8.5%;">
              <col style="width:4%;">
              <col style="width:6%;">
              <col style="width:11%;">
            </colgroup>
            <thead>
              <tr>
                <th>Sl<br>No.</th>
                <th>Description of Goods</th>
                <th>HSN/SAC</th>
                <th>Quantity</th>
                <th>Rate</th>
                <th>per</th>
                <th>Disc. %</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${itemRowsHtml}
              <tr class="tally-tax-row"><td colspan="1" style="height:8px;"></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>
              ${taxRowsHtml}
              ${roundingRowHtml}
              <tr class="tally-spacer-row">
                <td style="height:${data.spacerPx}px;"></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
              </tr>
              <tr class="tally-total-row">
                <td></td>
                <td style="text-align:right;">Total</td>
                <td></td>
                <td style="text-align:right; font-weight:700;">${escapeHtml(totals.totalQtyDisplay)}</td>
                <td></td>
                <td></td>
                <td></td>
                <td style="text-align:right; font-weight:700;">₹ ${formatTallyAmount(totals.grandTotal)}</td>
              </tr>
            </tbody>
          </table>

          <!-- Bottom Amount Words, Declaration, Bank Details & Signatory -->
          <div class="tally-bottom-section page-break-avoid">
            <div class="tally-words-row">
              <span>Amount Chargeable (in words)</span>
              <span class="tally-eoe">E. &amp; O.E</span>
            </div>
            <div class="tally-words-val">${escapeHtml(data.wordsINR)}</div>

            <table class="tally-footer-grid">
              <tr>
                <td class="tally-footer-left">
                  <div class="tally-pan-row">
                    <span>Company&rsquo;s PAN</span>
                    <span>: <strong>AHMPA5611Q</strong></span>
                  </div>
                  <div class="tally-decl-title">Declaration</div>
                  <div class="tally-decl-text">
                    ***GOOD ONCE SOLD CANNOT BE TAKEN BACK.***<br>
                    We declare that this invoice shows the actual price of the<br>
                    goods described and that all particulars are true and correct.
                  </div>
                  <div class="tally-interest-note">
                    * &nbsp;&nbsp;24% PA Will Be Charged Towards Payments Made After The Mutually Agreed Credit Period.
                  </div>
                </td>
                <td class="tally-footer-right">
                  <div class="tally-bank-box">
                    <div>Company&rsquo;s Bank Details</div>
                    <div class="tally-bank-row">
                      <span>Bank Name</span>
                      <span>: <strong>Indian Overseas Bank</strong></span>
                    </div>
                    <div class="tally-bank-row">
                      <span>A/c No.</span>
                      <span>: <strong>009833000000012 &nbsp;(CC A/C)</strong></span>
                    </div>
                    <div class="tally-bank-row">
                      <span>Branch &amp; IFS Code</span>
                      <span>: <strong>Triplicane &amp; IOBA0000098</strong></span>
                    </div>
                  </div>
                  <div class="tally-sig-box">
                    <div class="tally-sig-for">for Harith Garden and Pest Clinic (2026-2027)</div>
                    <div class="tally-sig-auth">Authorised Signatory</div>
                  </div>
                </td>
              </tr>
            </table>
          </div>
        </div>

        <div class="tally-computer-footer">This is a Computer Generated Invoice</div>
      </div>
    `;
  }

  // 9b. Word DOC (.doc) Export with Word MSO HTML & Base64 Emblem (Tally Proforma Invoice)
  const imageCache = {};
  if (typeof window !== 'undefined' && window.HARITH_LOGO_BASE64) {
    imageCache['harith_logo.png'] = window.HARITH_LOGO_BASE64;
    imageCache['public/harith_logo.png'] = window.HARITH_LOGO_BASE64;
  }
  if (typeof window !== 'undefined' && window.HARITH_EMBLEM_BASE64) {
    imageCache['harith_emblem_circle.png'] = window.HARITH_EMBLEM_BASE64;
  }

  async function imageToDataUri(src) {
    if (!src) return '';
    if (src.startsWith('data:')) return src;
    if (imageCache[src]) return imageCache[src];
    if (typeof window !== 'undefined' && window.PRODUCT_IMAGES_BASE64 && window.PRODUCT_IMAGES_BASE64[src]) {
      imageCache[src] = window.PRODUCT_IMAGES_BASE64[src];
      return imageCache[src];
    }

    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width || 40;
          canvas.height = img.naturalHeight || img.height || 40;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0);
          const dataUri = canvas.toDataURL('image/png');
          imageCache[src] = dataUri;
          resolve(dataUri);
        } catch (e) {
          resolve('');
        }
      };
      img.onerror = () => resolve('');
      img.src = src;
    });
  }

  async function exportToWordDoc() {
    const items = state.cartItems;
    if (!items || items.length === 0) {
      showToast('Please add items to your cart before exporting to Word.');
      return;
    }

    showToast('Generating editable Word document (.doc)...');

    const q = state.quoteMeta;
    const data = prepareInvoiceRenderData(q, items);
    const { totals } = data;

    let logoUri = (typeof window !== 'undefined' && window.HARITH_EMBLEM_BASE64) || imageCache['harith_emblem_circle.png'];
    if (!logoUri) {
      logoUri = await imageToDataUri('harith_emblem_circle.png');
    }

    const itemRowsArr = await Promise.all(totals.lines.map(async (line, idx) => {
      const it = line.item;
      const safeSrc = safeImageUrl(it.image);
      const hasImage = Boolean(safeSrc);
      let itemImgData = '';
      if (hasImage) {
        itemImgData = await imageToDataUri(safeSrc);
      }

      const descHtml = itemImgData
        ? `<table width="100%" style="width:100%; border:none; border-collapse:collapse;" cellpadding="0" cellspacing="0">
             <tr>
               <td style="width:28pt; vertical-align:middle; border:none; padding:0 4pt 0 0;">
                 <img src="${escapeHtml(itemImgData)}" width="26" height="26" style="width:26pt; height:26pt; max-width:26pt; max-height:26pt; object-fit:contain; border:1pt solid #cbd5e1;" alt="${escapeHtml(it.name || '')}" />
               </td>
               <td style="vertical-align:middle; border:none; padding:0; font-size:8pt; font-weight:bold;">
                 ${escapeHtml(it.name || '')}
               </td>
             </tr>
           </table>`
        : escapeHtml(it.name || '');

      return `
        <tr>
          <td style="border-right:1pt solid #000000; text-align:center; padding:2.5pt 2pt; font-size:8pt;">${idx + 1}</td>
          <td style="border-right:1pt solid #000000; padding:2.5pt 4pt; font-size:8pt; font-weight:bold;">${descHtml}</td>
          <td style="border-right:1pt solid #000000; padding:2.5pt 3pt; font-size:7.8pt;">${escapeHtml(it.hsn || '')}</td>
          <td style="border-right:1pt solid #000000; text-align:right; padding:2.5pt 3pt; font-size:8pt; font-weight:bold;">${line.qty} ${escapeHtml(line.unit)}</td>
          <td style="border-right:1pt solid #000000; text-align:right; padding:2.5pt 3pt; font-size:7.8pt;">${formatTallyAmount(line.rate)}</td>
          <td style="border-right:1pt solid #000000; text-align:center; padding:2.5pt 2pt; font-size:7.8pt;">${escapeHtml(line.unit)}</td>
          <td style="border-right:1pt solid #000000; text-align:right; padding:2.5pt 2pt; font-size:7.8pt;">${line.disc > 0 ? line.disc + '%' : ''}</td>
          <td style="text-align:right; padding:2.5pt 4pt; font-size:8pt; font-weight:bold;">${formatTallyAmount(line.lineTaxable)}</td>
        </tr>`;
    }));
    const itemRowsHtml = itemRowsArr.join('');

    const taxRowsHtml = totals.taxGroups.map(g => `
      <tr>
        <td style="border-right:1pt solid #000000; padding:1pt 2pt;"></td>
        <td style="border-right:1pt solid #000000; text-align:right; font-weight:bold; font-style:italic; padding:1pt 6pt 1pt 2pt; font-size:8pt;">Output CGST @${g.halfRate}%</td>
        <td style="border-right:1pt solid #000000;"></td>
        <td style="border-right:1pt solid #000000;"></td>
        <td style="border-right:1pt solid #000000;"></td>
        <td style="border-right:1pt solid #000000;"></td>
        <td style="border-right:1pt solid #000000;"></td>
        <td style="text-align:right; font-weight:bold; padding:1pt 4pt; font-size:8pt;">${formatTallyAmount(g.cgst)}</td>
      </tr>
      <tr>
        <td style="border-right:1pt solid #000000; padding:1pt 2pt;"></td>
        <td style="border-right:1pt solid #000000; text-align:right; font-weight:bold; font-style:italic; padding:1pt 6pt 1pt 2pt; font-size:8pt;">Output SGST @ ${g.halfRate}%</td>
        <td style="border-right:1pt solid #000000;"></td>
        <td style="border-right:1pt solid #000000;"></td>
        <td style="border-right:1pt solid #000000;"></td>
        <td style="border-right:1pt solid #000000;"></td>
        <td style="border-right:1pt solid #000000;"></td>
        <td style="text-align:right; font-weight:bold; padding:1pt 4pt; font-size:8pt;">${formatTallyAmount(g.sgst)}</td>
      </tr>
    `).join('');

    const roundingRowHtml = Math.abs(totals.roundingOff) >= 0.005 ? `
      <tr>
        <td style="border-right:1pt solid #000000; padding:1pt 2pt;"></td>
        <td style="border-right:1pt solid #000000; text-align:right; font-weight:bold; font-style:italic; padding:1pt 6pt 1pt 2pt; font-size:8pt;">Rounding &nbsp;Off</td>
        <td style="border-right:1pt solid #000000;"></td>
        <td style="border-right:1pt solid #000000;"></td>
        <td style="border-right:1pt solid #000000;"></td>
        <td style="border-right:1pt solid #000000;"></td>
        <td style="border-right:1pt solid #000000;"></td>
        <td style="text-align:right; font-weight:bold; padding:1pt 4pt; font-size:8pt;">${totals.roundingOff < 0 ? '(-)' + Math.abs(totals.roundingOff).toFixed(2) : totals.roundingOff.toFixed(2)}</td>
      </tr>
    ` : '';

    const cleanRef = (q.quoteRef || 'HGPC26-27_001').replace(/[\/\\:*?"<>|]/g, '_');

    const wordDocContent = `
<html xmlns:o='urn:schemas-microsoft-com:office:office'
      xmlns:w='urn:schemas-microsoft-com:office:word'
      xmlns='http://www.w3.org/TR/REC-html40'>
<head>
  <meta charset="utf-8">
  <title>Proforma_Invoice_${cleanRef}</title>
  <!--[if gte mso 9]>
  <xml>
    <w:WordDocument>
      <w:View>Print</w:View>
      <w:Zoom>100</w:Zoom>
      <w:DoNotOptimizeForBrowser/>
    </w:WordDocument>
  </xml>
  <![endif]-->
  <style>
    @page Section1 {
      size: 595.3pt 841.9pt;
      margin: 18pt 22pt 18pt 22pt;
      mso-header-margin: 0pt;
      mso-footer-margin: 0pt;
      mso-paper-source: 0;
    }
    div.Section1 { page: Section1; }
    body {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 8pt;
      color: #000000;
      background: #ffffff;
      margin: 0;
      padding: 0;
    }
    table {
      border-collapse: collapse;
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }
    p, div, td, th {
      font-family: Arial, Helvetica, sans-serif;
      mso-line-height-rule: exactly;
      mso-margin-top-alt: 0pt !important;
      mso-margin-bottom-alt: 0pt !important;
      margin: 0 !important;
      vertical-align: top;
    }
  </style>
</head>
<body>
  <div class="Section1">
    <div style="text-align:center; font-weight:bold; font-size:9.5pt; color:#000000; padding-bottom:3pt;">PROFORMA INVOICE</div>

    <table width="100%" style="width:100%; border:1.2pt solid #000000; border-collapse:collapse;" cellpadding="0" cellspacing="0">
      <tr>
        <td style="padding:0;">
          <!-- Top 2-Column Section -->
          <table width="100%" style="width:100%; border-collapse:collapse;" cellpadding="0" cellspacing="0">
            <tr>
              <td style="width:61%; border-right:1pt solid #000000; padding:0; vertical-align:top;">
                <!-- Seller Block -->
                <table width="100%" style="width:100%; border-collapse:collapse; border-bottom:1pt solid #000000;" cellpadding="3" cellspacing="0">
                  <tr>
                    <td style="width:58pt; padding:3pt 4pt; vertical-align:top;">
                      ${logoUri ? `<img src="${logoUri}" width="54" height="52" style="width:54pt; height:52pt;" alt="Harith Garden and Pest Clinic" />` : ''}
                    </td>
                    <td style="padding:3pt 4pt; font-size:6.8pt; line-height:1.2; color:#000000;">
                      <div style="font-weight:bold; font-size:7.5pt;">Harith Garden and Pest Clinic (2026-2027)</div>
                      <div>#1, Vandikaran Street,</div>
                      <div>West Mambalam, Chennai - 600033</div>
                      <div>LUT No: AD330625006425D &amp; Date: 04.06.2025</div>
                      <div>Land Line : 044-24335612</div>
                      <div>Mob : 9841723449 / 9444904349</div>
                      <div>MSME - UDYAM-TN-02-0084027</div>
                      <div>E-Mail : harithgpc@gmail.com</div>
                      <div>GSTIN/UIN: 33AHMPA5611Q1Z8</div>
                      <div>State Name : &nbsp;Tamil Nadu, Code : 33</div>
                    </td>
                  </tr>
                </table>

                <!-- Consignee (Ship to) -->
                <div style="padding:3pt 5pt 4pt 5pt; border-bottom:1pt solid #000000; font-size:7.5pt; line-height:1.25;">
                  <div style="font-size:7.2pt;">Consignee (Ship to)</div>
                  <div style="font-weight:bold; font-size:8pt;">${escapeHtml(data.consigneeName)}</div>
                  <div style="white-space:pre-line; font-size:7.4pt;">${escapeHtml(data.consigneeAddr)}</div>
                  <div>GSTIN/UIN &nbsp;&nbsp;&nbsp;&nbsp;: ${escapeHtml(data.gstin)}</div>
                  <div>State Name &nbsp;&nbsp;&nbsp;: ${escapeHtml(data.stateCode)}</div>
                </div>

                <!-- Buyer (Bill to) -->
                <div style="padding:3pt 5pt 4pt 5pt; font-size:7.5pt; line-height:1.25;">
                  <div style="font-size:7.2pt;">Buyer (Bill to)</div>
                  <div style="font-weight:bold; font-size:8pt;">${escapeHtml(data.buyerName)}</div>
                  <div style="white-space:pre-line; font-size:7.4pt;">${escapeHtml(data.buyerAddr)}</div>
                  <div>GSTIN/UIN &nbsp;&nbsp;&nbsp;&nbsp;: ${escapeHtml(data.gstin)}</div>
                  <div>State Name &nbsp;&nbsp;&nbsp;: ${escapeHtml(data.stateCode)}</div>
                </div>
              </td>

              <!-- Right Metadata Sub-Grid -->
              <td style="width:39%; padding:0; vertical-align:top;">
                <table width="100%" style="width:100%; border-collapse:collapse;" cellpadding="2" cellspacing="0">
                  <tr>
                    <td style="width:50%; border-right:1pt solid #000000; border-bottom:1pt solid #000000; padding:2pt 4pt; height:19pt;">
                      <div style="font-size:6.8pt;">Invoice No.</div>
                      <div style="font-size:8pt; font-weight:bold;">${escapeHtml(q.quoteRef || '')}</div>
                    </td>
                    <td style="width:50%; border-bottom:1pt solid #000000; padding:2pt 4pt; height:19pt;">
                      <div style="font-size:6.8pt;">Dated</div>
                      <div style="font-size:8pt; font-weight:bold;">${escapeHtml(data.invDate)}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="border-right:1pt solid #000000; border-bottom:1pt solid #000000; padding:2pt 4pt; height:19pt;">
                      <div style="font-size:6.8pt;">Delivery Note</div>
                      <div style="font-size:7.5pt;">${escapeHtml(q.deliveryNote || '')}</div>
                    </td>
                    <td style="border-bottom:1pt solid #000000; padding:2pt 4pt; height:19pt;">
                      <div style="font-size:6.8pt;">Mode/Terms of Payment</div>
                      <div style="font-size:7.5pt;">${escapeHtml(q.paymentTerms || '')}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="border-right:1pt solid #000000; border-bottom:1pt solid #000000; padding:2pt 4pt; height:19pt;">
                      <div style="font-size:6.8pt;">Reference No. &amp; Date.</div>
                      <div style="font-size:7.5pt;">${escapeHtml(q.referenceNoDate || '')}</div>
                    </td>
                    <td style="border-bottom:1pt solid #000000; padding:2pt 4pt; height:19pt;">
                      <div style="font-size:6.8pt;">Other References</div>
                      <div style="font-size:7.5pt;">${escapeHtml(q.otherReferences || '')}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="border-right:1pt solid #000000; border-bottom:1pt solid #000000; padding:2pt 4pt; height:19pt;">
                      <div style="font-size:6.8pt;">Buyer&rsquo;s Order No.</div>
                      <div style="font-size:8pt; font-weight:bold;">${escapeHtml(q.buyerOrderNo || '')}</div>
                    </td>
                    <td style="border-bottom:1pt solid #000000; padding:2pt 4pt; height:19pt;">
                      <div style="font-size:6.8pt;">Dated</div>
                      <div style="font-size:8pt; font-weight:bold;">${escapeHtml(data.ordDate)}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="border-right:1pt solid #000000; border-bottom:1pt solid #000000; padding:2pt 4pt; height:19pt;">
                      <div style="font-size:6.8pt;">Dispatch Doc No.</div>
                      <div style="font-size:7.5pt;">${escapeHtml(q.dispatchDocNo || '')}</div>
                    </td>
                    <td style="border-bottom:1pt solid #000000; padding:2pt 4pt; height:19pt;">
                      <div style="font-size:6.8pt;">Delivery Note Date</div>
                      <div style="font-size:7.5pt;">${escapeHtml(q.deliveryNoteDate || '')}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="border-right:1pt solid #000000; border-bottom:1pt solid #000000; padding:2pt 4pt; height:19pt;">
                      <div style="font-size:6.8pt;">Dispatched through</div>
                      <div style="font-size:7.5pt;">${escapeHtml(q.dispatchedThrough || '')}</div>
                    </td>
                    <td style="border-bottom:1pt solid #000000; padding:2pt 4pt; height:19pt;">
                      <div style="font-size:6.8pt;">Destination</div>
                      <div style="font-size:7.5pt;">${escapeHtml(q.destination || '')}</div>
                    </td>
                  </tr>
                  <tr>
                    <td colspan="2" style="padding:3pt 4pt;">
                      <div style="font-size:6.8pt;">Terms of Delivery</div>
                      <div style="font-size:7.5pt; white-space:pre-line;">${escapeHtml(q.deliveryTerms || '')}</div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>

          <!-- 8-Column Items Table -->
          <table width="100%" style="width:100%; border-collapse:collapse; border-top:1pt solid #000000;" cellpadding="2" cellspacing="0">
            <thead>
              <tr>
                <th style="width:20pt; border-bottom:1pt solid #000000; border-right:1pt solid #000000; font-size:6.8pt; font-weight:normal; text-align:center; padding:2.5pt 2pt;">Sl<br>No.</th>
                <th style="border-bottom:1pt solid #000000; border-right:1pt solid #000000; font-size:6.8pt; font-weight:normal; text-align:center; padding:2.5pt 3pt;">Description of Goods</th>
                <th style="width:46pt; border-bottom:1pt solid #000000; border-right:1pt solid #000000; font-size:6.8pt; font-weight:normal; text-align:center; padding:2.5pt 2pt;">HSN/SAC</th>
                <th style="width:48pt; border-bottom:1pt solid #000000; border-right:1pt solid #000000; font-size:6.8pt; font-weight:normal; text-align:center; padding:2.5pt 2pt;">Quantity</th>
                <th style="width:46pt; border-bottom:1pt solid #000000; border-right:1pt solid #000000; font-size:6.8pt; font-weight:normal; text-align:center; padding:2.5pt 2pt;">Rate</th>
                <th style="width:22pt; border-bottom:1pt solid #000000; border-right:1pt solid #000000; font-size:6.8pt; font-weight:normal; text-align:center; padding:2.5pt 2pt;">per</th>
                <th style="width:28pt; border-bottom:1pt solid #000000; border-right:1pt solid #000000; font-size:6.8pt; font-weight:normal; text-align:center; padding:2.5pt 2pt;">Disc. %</th>
                <th style="width:62pt; border-bottom:1pt solid #000000; font-size:6.8pt; font-weight:normal; text-align:center; padding:2.5pt 3pt;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${itemRowsHtml}
              <tr>
                <td style="border-right:1pt solid #000000; height:6pt;"></td>
                <td style="border-right:1pt solid #000000;"></td>
                <td style="border-right:1pt solid #000000;"></td>
                <td style="border-right:1pt solid #000000;"></td>
                <td style="border-right:1pt solid #000000;"></td>
                <td style="border-right:1pt solid #000000;"></td>
                <td style="border-right:1pt solid #000000;"></td>
                <td></td>
              </tr>
              ${taxRowsHtml}
              ${roundingRowHtml}
              <tr>
                <td style="border-right:1pt solid #000000; height:${data.spacerPt}pt;"></td>
                <td style="border-right:1pt solid #000000;"></td>
                <td style="border-right:1pt solid #000000;"></td>
                <td style="border-right:1pt solid #000000;"></td>
                <td style="border-right:1pt solid #000000;"></td>
                <td style="border-right:1pt solid #000000;"></td>
                <td style="border-right:1pt solid #000000;"></td>
                <td></td>
              </tr>
              <tr>
                <td style="border-top:1pt solid #000000; border-bottom:1pt solid #000000; border-right:1pt solid #000000; padding:2.5pt 2pt;"></td>
                <td style="border-top:1pt solid #000000; border-bottom:1pt solid #000000; border-right:1pt solid #000000; text-align:right; font-size:7.8pt; padding:2.5pt 4pt;">Total</td>
                <td style="border-top:1pt solid #000000; border-bottom:1pt solid #000000; border-right:1pt solid #000000;"></td>
                <td style="border-top:1pt solid #000000; border-bottom:1pt solid #000000; border-right:1pt solid #000000; text-align:right; font-weight:bold; font-size:8pt; padding:2.5pt 3pt;">${escapeHtml(totals.totalQtyDisplay)}</td>
                <td style="border-top:1pt solid #000000; border-bottom:1pt solid #000000; border-right:1pt solid #000000;"></td>
                <td style="border-top:1pt solid #000000; border-bottom:1pt solid #000000; border-right:1pt solid #000000;"></td>
                <td style="border-top:1pt solid #000000; border-bottom:1pt solid #000000; border-right:1pt solid #000000;"></td>
                <td style="border-top:1pt solid #000000; border-bottom:1pt solid #000000; text-align:right; font-weight:bold; font-size:8.5pt; padding:2.5pt 4pt;">₹ ${formatTallyAmount(totals.grandTotal)}</td>
              </tr>
            </tbody>
          </table>

          <!-- Bottom Section -->
          <table width="100%" style="width:100%; border-collapse:collapse;" cellpadding="0" cellspacing="0">
            <tr>
              <td style="padding:2pt 5pt 0 5pt; font-size:7pt;">Amount Chargeable (in words)</td>
              <td style="padding:2pt 5pt 0 5pt; font-size:7.2pt; font-style:italic; text-align:right;">E. &amp; O.E</td>
            </tr>
            <tr>
              <td colspan="2" style="padding:1pt 5pt 5pt 5pt; font-size:7.8pt; font-weight:bold;">${escapeHtml(data.wordsINR)}</td>
            </tr>
          </table>

          <table width="100%" style="width:100%; border-collapse:collapse;" cellpadding="0" cellspacing="0">
            <tr>
              <td style="width:50%; vertical-align:bottom; padding:2pt 5pt 3pt 5pt; font-size:6.8pt; line-height:1.25;">
                <div style="margin-bottom:3pt; font-size:7.2pt;">Company&rsquo;s PAN &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: <b>AHMPA5611Q</b></div>
                <div style="text-decoration:underline; font-size:6.8pt;">Declaration</div>
                <div>***GOOD ONCE SOLD CANNOT BE TAKEN BACK.***</div>
                <div>We declare that this invoice shows the actual price of the</div>
                <div>goods described and that all particulars are true and correct.</div>
                <div style="font-size:6.2pt; margin-top:2pt;">* &nbsp;&nbsp;24% PA Will Be Charged Towards Payments Made After The Mutually Agreed Credit Period.</div>
              </td>
              <td style="width:50%; vertical-align:bottom; padding:0;">
                <div style="padding:0 5pt 3pt 5pt; font-size:7.2pt; line-height:1.25;">
                  <div>Company&rsquo;s Bank Details</div>
                  <div>Bank Name &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: <b>Indian Overseas Bank</b></div>
                  <div>A/c No. &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;: <b>009833000000012 &nbsp;(CC A/C)</b></div>
                  <div>Branch &amp; IFS Code : <b>Triplicane &amp; IOBA0000098</b></div>
                </div>
                <div style="border-top:1pt solid #000000; border-left:1pt solid #000000; padding:2.5pt 5pt 3pt 5pt; text-align:right; font-size:6.8pt;">
                  <div style="font-weight:bold; margin-bottom:16pt;">for Harith Garden and Pest Clinic (2026-2027)</div>
                  <div>Authorised Signatory</div>
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <div style="text-align:center; font-size:6.8pt; color:#000000; padding-top:3pt;">This is a Computer Generated Invoice</div>
  </div>
</body>
</html>`;

    const blob = new Blob(['\ufeff', wordDocContent], { type: 'application/msword;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Proforma_Invoice_${cleanRef}.doc`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(`Proforma Invoice exported as Word document: Proforma_Invoice_${cleanRef}.doc`);
  }

  // 10. Details & Lightbox Modals
  function openProductDetails(id) {
    const prod = products.find(p => p.id === id);
    if (!prod) return;

    const modal = document.getElementById('productDetailModal');
    const body = document.getElementById('productDetailBody');
    if (!modal || !body) return;

    const inCart = state.cartItems.find(it => it.id === prod.id);
    const safeImg = safeImageUrl(prod.image);

    body.innerHTML = `
      <div style="padding:1.25rem; background:var(--primary); color:white; display:flex; justify-content:space-between; align-items:center;">
        <div>
          <span style="font-size:0.75rem; text-transform:uppercase; letter-spacing:0.05em; color:#a7f3d0;">${escapeHtml(prod.brand)} • ${escapeHtml(prod.category)}</span>
          <h3 style="font-size:1.15rem; font-weight:800; margin-top:2px;">${escapeHtml(prod.name)}</h3>
        </div>
        <button type="button" id="closeDetailModalBtn" style="background:none; border:none; color:white; font-size:1.4rem; cursor:pointer;">✕</button>
      </div>

      <div style="padding:1.5rem; overflow-y:auto; max-height:70vh;">
        ${safeImg ? `
          <div style="text-align:center; margin-bottom:1.25rem;">
            <img src="${escapeHtml(safeImg)}" alt="${escapeHtml(prod.name)}" style="max-height:200px; max-width:100%; object-fit:contain; border-radius:8px; border:1px solid var(--slate-200); padding:6px; background:white;" />
          </div>
        ` : ''}

        ${prod.subtitle ? `<div style="font-weight:700; color:var(--navy-blue); font-size:0.95rem; margin-bottom:0.75rem;">${escapeHtml(prod.subtitle)}</div>` : ''}

        ${prod.bulletSpecs && prod.bulletSpecs.length > 0 ? `
          <div style="margin-bottom:1rem;">
            <h4 style="font-size:0.8rem; font-weight:800; color:var(--slate-800); text-transform:uppercase; margin-bottom:0.4rem;">Technical Specifications:</h4>
            <ul style="padding-left:1.2rem; font-size:0.8rem; color:var(--slate-700); line-height:1.5;">
              ${prod.bulletSpecs.map(s => `<li>${escapeHtml(s)}</li>`).join('')}
              ${prod.hsn ? `<li>HSN Code: ${escapeHtml(prod.hsn)}</li>` : ''}
            </ul>
          </div>
        ` : ''}

        <div style="margin-bottom:1rem;">
          <h4 style="font-size:0.8rem; font-weight:800; color:var(--slate-800); text-transform:uppercase; margin-bottom:0.4rem;">Description &amp; Usage:</h4>
          <p style="font-size:0.82rem; color:var(--slate-600); line-height:1.45;">${escapeHtml(prod.description || prod.specification || 'Professional wholesale grade product.')}</p>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.5rem; background:var(--slate-50); padding:0.85rem; border-radius:8px; border:1px solid var(--slate-200); font-size:0.75rem;">
          <div>SKU: <strong>${escapeHtml(prod.sku)}</strong></div>
          <div>Category: <strong>${escapeHtml(prod.category)}</strong></div>
          <div>Brand: <strong>${escapeHtml(prod.brand)}</strong></div>
          <div>Toxicity / Badge: <strong>${escapeHtml(prod.badge)}</strong></div>
        </div>
      </div>

      <div style="padding:1rem 1.5rem; background:var(--slate-50); border-top:1px solid var(--slate-200); display:flex; justify-content:space-between; align-items:center;">
        <div>
          ${prod.basePrice > 0 ? `<span style="font-size:0.75rem; color:var(--slate-500);">Base Rate: <strong style="font-size:1rem; color:#15803d;">${formatINR(prod.basePrice)}</strong></span>` : '<span style="font-size:0.75rem; color:var(--slate-400);">Custom pricing in cart</span>'}
        </div>
        <button type="button" class="btn ${inCart ? 'btn-danger' : 'btn-primary'}" id="modalToggleCartBtn">
          ${inCart ? '✕ Remove from Quote' : '+ Add to Quotation'}
        </button>
      </div>
    `;

    modal.classList.add('active');

    document.getElementById('closeDetailModalBtn').addEventListener('click', () => {
      modal.classList.remove('active');
    });

    document.getElementById('modalToggleCartBtn').addEventListener('click', () => {
      toggleCartItem(prod.id);
      modal.classList.remove('active');
    });
  }

  function openImageLightbox(src, name) {
    const modal = document.getElementById('imageLightboxModal');
    const img = document.getElementById('lightboxImg');
    const cap = document.getElementById('lightboxCaption');
    if (!modal || !img) return;

    img.src = src;
    if (cap) cap.textContent = name || 'Product Preview';
    modal.classList.add('active');
  }

  // 11. Modal & Drawer Open/Close Controllers
  function openCart() {
    renderCartItemsList();
    updateCartTotals();
    syncClientInputs();
    document.getElementById('cartDrawer').classList.add('active');
    document.getElementById('cartDrawerOverlay').classList.add('active');
  }

  function closeCart() {
    document.getElementById('cartDrawer').classList.remove('active');
    document.getElementById('cartDrawerOverlay').classList.remove('active');
  }

  function openQuote() {
    if (state.cartItems.length === 0) {
      alert('Please select at least one product before generating a quotation.');
      openCart();
      return;
    }
    syncClientInputs();
    renderQuotationDocument();
    document.getElementById('quoteModal').classList.add('active');
  }

  function closeQuote() {
    document.getElementById('quoteModal').classList.remove('active');
  }

  function openDraftsModal() {
    renderDraftsModal();
    document.getElementById('draftsModal').classList.add('active');
  }

  function closeDraftsModal() {
    document.getElementById('draftsModal').classList.remove('active');
  }

  // 12. Main Event Listeners Initializer
  function init() {
    // Render Filters and Initial Table
    renderCategories();
    renderBrands();
    renderTable();
    updateCartTotals();
    syncClientInputs();

    // Search Input
    const searchInput = document.getElementById('searchInput');
    const clearBtn = document.getElementById('clearSearchBtn');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        state.searchQuery = searchInput.value;
        renderTable();
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (searchInput) searchInput.value = '';
        state.searchQuery = '';
        renderTable();
      });
    }

    // Group Buttons
    document.querySelectorAll('.group-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.group-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.groupBy = btn.dataset.group;
        renderTable();
      });
    });

    // Select Visible Products Button
    const selectAllBtn = document.getElementById('selectAllVisibleBtn');
    if (selectAllBtn) {
      selectAllBtn.addEventListener('click', () => {
        const visible = getFilteredProducts();
        if (visible.length === 0) return;

        let added = 0;
        visible.forEach(p => {
          if (!state.cartItems.some(it => it.id === p.id)) {
            state.cartItems.push({
              id: p.id,
              sku: p.sku,
              name: p.name,
              brand: p.brand,
              category: p.category,
              image: p.image,
              specification: p.specification,
              subtitle: p.subtitle || '',
              bulletSpecs: p.bulletSpecs || [],
              detailedSpecs: p.detailedSpecs || {},
              hsn: p.hsn || '',
              price: p.basePrice > 0 ? p.basePrice : 0,
              quantity: 1,
              unit: p.unit || 'nos',
              discount: 0,
              gstRate: 18
            });
            added++;
          }
        });

        saveStorage('harith_vanilla_cart', state.cartItems);
        renderCartItemsList();
        updateCartTotals();
        renderTable();
        showToast(`Added ${added} visible products to quote cart`);
      });
    }

    // Reset Selection & Filters
    const resetFiltersBtn = document.getElementById('resetFiltersBtn');
    if (resetFiltersBtn) {
      resetFiltersBtn.addEventListener('click', () => {
        state.cartItems = [];
        saveStorage('harith_vanilla_cart', state.cartItems);
        state.selectedCategory = 'All';
        state.selectedBrand = 'All';
        state.searchQuery = '';
        state.groupBy = 'brand';
        if (searchInput) searchInput.value = '';
        document.querySelectorAll('.group-btn').forEach(b => {
          b.classList.toggle('active', b.dataset.group === 'brand');
        });
        renderCategories();
        renderBrands();
        renderCartItemsList();
        updateCartTotals();
        renderTable();
        showToast('Selection and filters reset (0 products selected)');
      });
    }

    function bindClick(id, fn) {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    }

    // Header Actions
    bindClick('headerCartBtn', openCart);
    bindClick('headerGenerateQuoteBtn', openQuote);
    bindClick('headerNewQuoteBtn', () => startNewQuotation(true));
    bindClick('headerSaveDraftBtn', () => saveCurrentAsDraft(true));
    bindClick('headerDraftsBtn', openDraftsModal);

    // Sticky Bottom Bar Actions
    bindClick('stickyEditCartBtn', openCart);
    bindClick('stickyGenerateQuoteBtn', openQuote);

    // Drawer Buttons
    bindClick('closeCartDrawerBtn', closeCart);
    bindClick('cartDrawerOverlay', closeCart);
    bindClick('drawerNewQuoteBtn', () => startNewQuotation(true));
    bindClick('drawerSaveDraftBtn', () => saveCurrentAsDraft(true));
    bindClick('drawerSaveDraftFooterBtn', () => saveCurrentAsDraft(true));
    bindClick('drawerGenerateQuoteBtn', () => {
      closeCart();
      openQuote();
    });
    bindClick('clearCartBtn', () => {
      if (confirm('Are you sure you want to clear all items in the current quotation?')) {
        state.cartItems = [];
        saveStorage('harith_vanilla_cart', state.cartItems);
        renderCartItemsList();
        updateCartTotals();
        renderTable();
        showToast('Cart cleared');
      }
    });

    // Quote Modal Topbar Actions
    bindClick('backToCartBtn', () => {
      closeQuote();
      openCart();
    });
    bindClick('closeQuoteModalBtn', closeQuote);
    bindClick('quoteSaveDraftBtn', () => saveCurrentAsDraft(true));
    bindClick('printQuoteBtn', () => window.print());
    bindClick('closeDraftsModalBtn', closeDraftsModal);
    bindClick('startFreshQuoteFromDraftsBtn', () => {
      closeDraftsModal();
      startNewQuotation(true);
    });

    // Client Input & Quick Modal Edit Drawer Listeners (unified across input_ and modal_)
    function handleMetaFieldChange(field, value, rerenderDoc) {
      if (field === 'quoteDate') {
        state.quoteMeta.quoteDateRaw = value;
        state.quoteMeta.quoteDate = formatDateDMY(value);
      } else if (field === 'validTill') {
        state.quoteMeta.validTillRaw = value;
        state.quoteMeta.validTill = formatDateDMY(value);
      } else if (field === 'buyerOrderDate') {
        state.quoteMeta.buyerOrderDateRaw = value;
        state.quoteMeta.buyerOrderDate = formatDateDMY(value);
      } else {
        state.quoteMeta[field] = value;
        if (field === 'quoteRef') {
          syncQuoteRefCounter(value);
        }
      }
      saveStorage('harith_vanilla_quote_meta', state.quoteMeta);
      if (rerenderDoc) {
        renderQuotationDocument();
      }
    }

    CLIENT_SYNC_FIELDS.forEach(field => {
      const inpEl = document.getElementById('input_' + field);
      if (inpEl) {
        inpEl.addEventListener('input', () => handleMetaFieldChange(field, inpEl.value, false));
      }
      const modEl = document.getElementById('modal_' + field);
      if (modEl) {
        modEl.addEventListener('input', () => handleMetaFieldChange(field, modEl.value, true));
      }
    });

    // Quick Modal Edit Drawer Toggle
    const editDrawer = document.getElementById('quoteEditDrawer');
    const toggleEditBtn = document.getElementById('toggleEditDetailsBtn');
    const closeEditBtn = document.getElementById('closeEditDetailsBtn');

    if (toggleEditBtn && editDrawer) {
      toggleEditBtn.addEventListener('click', () => {
        const isHidden = editDrawer.style.display === 'none';
        editDrawer.style.display = isHidden ? 'block' : 'none';
      });
    }
    if (closeEditBtn && editDrawer) {
      closeEditBtn.addEventListener('click', () => {
        editDrawer.style.display = 'none';
      });
    }

    // Advance Continuous Quote Reference (preserving active custom prefix & padding)
    function advanceToNextQuoteRef() {
      const activeRef = state.quoteMeta.quoteRef || '';
      syncQuoteRefCounter(activeRef);
      const nextRef = getNextContinuousQuoteRef(true, activeRef);
      state.quoteMeta.quoteRef = nextRef;
      saveStorage('harith_vanilla_quote_meta', state.quoteMeta);
      syncClientInputs();
      renderQuotationDocument();
      showToast(`Invoice reference advanced to: ${nextRef}`);
    }

    bindClick('nextQuoteRefBtn', advanceToNextQuoteRef);
    bindClick('modal_nextQuoteRefBtn', advanceToNextQuoteRef);

    function copyTextWithFallback(text) {
      if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
      }
      return legacyCopy(text);
    }

    function legacyCopy(text) {
      return new Promise((resolve, reject) => {
        try {
          const ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          ta.style.left = '-9999px';
          document.body.appendChild(ta);
          ta.select();
          const ok = typeof document.execCommand === 'function' ? document.execCommand('copy') : false;
          document.body.removeChild(ta);
          if (ok) resolve();
          else reject(new Error('Clipboard copy unavailable'));
        } catch (err) {
          reject(err);
        }
      });
    }

    function csvCell(val) {
      let s = val === null || val === undefined ? '' : String(val);
      if (/^[=+\-@\t\r]/.test(s.trimStart())) {
        s = "'" + s;
      }
      return `"${s.replace(/"/g, '""')}"`;
    }

    // Copy WhatsApp
    const copyBtn = document.getElementById('copyWhatsAppBtn');
    if (copyBtn) {
      const origCopyLabel = copyBtn.textContent;
      copyBtn.addEventListener('click', () => {
        if (!state.cartItems || state.cartItems.length === 0) {
          showToast('Please add items before copying summary.');
          return;
        }
        const q = state.quoteMeta;
        const totals = computeInvoiceTotals(state.cartItems);
        let msg = `*PROFORMA INVOICE — HARITH GARDEN AND PEST CLINIC*\n`;
        msg += `Invoice No: ${q.quoteRef || 'HGPC/2026-27/001'} | Dated: ${formatTallyDate(q.quoteDateRaw || q.quoteDate || new Date())}\n`;
        msg += `Buyer: ${q.customerName || 'Valued Customer'}\n`;
        if (q.buyerOrderNo) msg += `Buyer's Order No: ${q.buyerOrderNo}\n`;
        msg += `------------------------------------\n`;
        totals.lines.forEach((line, i) => {
          msg += `${i + 1}. ${line.item.name}\n   Qty: ${line.qty} ${line.unit} x Rs.${formatTallyAmount(line.rate)}${line.disc > 0 ? ` (-${line.disc}%)` : ''} = Rs.${formatTallyAmount(line.lineTaxable)}\n`;
        });
        msg += `------------------------------------\n`;
        msg += `Taxable Subtotal: Rs.${formatTallyAmount(totals.subtotal)}\n`;
        totals.taxGroups.forEach(g => {
          msg += `Output CGST @${g.halfRate}%: Rs.${formatTallyAmount(g.cgst)}\n`;
          msg += `Output SGST @${g.halfRate}%: Rs.${formatTallyAmount(g.sgst)}\n`;
        });
        if (Math.abs(totals.roundingOff) >= 0.005) {
          msg += `Rounding Off: ${totals.roundingOff < 0 ? '(-)' + Math.abs(totals.roundingOff).toFixed(2) : totals.roundingOff.toFixed(2)}\n`;
        }
        msg += `*Total: ₹ ${formatTallyAmount(totals.grandTotal)}*\n`;
        msg += `(${numberToWords(totals.grandTotal, 'INR')})\n\n`;
        if (q.paymentTerms) msg += `Mode/Terms of Payment: ${q.paymentTerms}\n`;
        if (q.deliveryTerms) msg += `Terms of Delivery: ${q.deliveryTerms}\n`;
        msg += `Bank: Indian Overseas Bank | A/C: 009833000000012 (CC A/C) | IFSC: IOBA0000098`;

        copyTextWithFallback(msg).then(() => {
          copyBtn.textContent = '✓ Copied!';
          showToast('WhatsApp summary copied to clipboard');
          setTimeout(() => { copyBtn.textContent = origCopyLabel; }, 2000);
        }).catch(() => {
          showToast('Clipboard blocked by browser — please copy manually.');
        });
      });
    }

    // Export CSV
    const csvBtn = document.getElementById('exportCsvBtn');
    if (csvBtn) {
      csvBtn.addEventListener('click', () => {
        if (!state.cartItems || state.cartItems.length === 0) {
          showToast('Please add items to your cart before exporting CSV.');
          return;
        }
        const totals = computeInvoiceTotals(state.cartItems);
        let csv = "Sl No,Description of Goods,HSN/SAC,Quantity,Rate,per,Disc %,Amount,GST %\n";
        totals.lines.forEach((line, idx) => {
          const it = line.item;
          csv += [
            csvCell(idx + 1),
            csvCell(it.name || ''),
            csvCell(it.hsn || ''),
            csvCell(`${line.qty} ${line.unit}`),
            csvCell(line.rate.toFixed(2)),
            csvCell(line.unit),
            csvCell(line.disc || 0),
            csvCell(line.lineTaxable.toFixed(2)),
            csvCell(`${line.gstRate}%`)
          ].join(',') + '\n';
        });
        totals.taxGroups.forEach(g => {
          csv += `,${csvCell(`Output CGST @${g.halfRate}%`)},,,,,,${csvCell(g.cgst.toFixed(2))},\n`;
          csv += `,${csvCell(`Output SGST @${g.halfRate}%`)},,,,,,${csvCell(g.sgst.toFixed(2))},\n`;
        });
        if (Math.abs(totals.roundingOff) >= 0.005) {
          csv += `,${csvCell('Rounding Off')},,,,,,${csvCell(totals.roundingOff.toFixed(2))},\n`;
        }
        csv += `,${csvCell('Total')},,${csvCell(totals.totalQtyDisplay)},,,,${csvCell(totals.grandTotal.toFixed(2))},\n`;

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `Proforma_Invoice_${(state.quoteMeta.quoteRef || 'Harith').replace(/[\/\\:*?"<>|]/g, '_')}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      });
    }

    // Export Word DOC (.doc)
    bindClick('exportDocBtn', exportToWordDoc);

    // Lightbox Close
    const closeLightboxBtn = document.getElementById('closeLightboxBtn');
    const lightboxModal = document.getElementById('imageLightboxModal');
    if (closeLightboxBtn) {
      closeLightboxBtn.addEventListener('click', () => {
        if (lightboxModal) lightboxModal.classList.remove('active');
      });
    }
    if (lightboxModal) {
      lightboxModal.addEventListener('click', (e) => {
        if (e.target === lightboxModal) lightboxModal.classList.remove('active');
      });
    }

    // Detail Modal Background Close
    const detailModal = document.getElementById('productDetailModal');
    if (detailModal) {
      detailModal.addEventListener('click', (e) => {
        if (e.target === detailModal) detailModal.classList.remove('active');
      });
    }

    // Keyboard ESC Listener
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeCart();
        closeQuote();
        closeDraftsModal();
        if (lightboxModal) lightboxModal.classList.remove('active');
        if (detailModal) detailModal.classList.remove('active');
      }
    });
    // Expose Global Controller for Programmatic & Testing Access
    window.HarithApp = {
      state,
      openCart,
      closeCart,
      openQuote,
      closeQuote,
      openDraftsModal,
      closeDraftsModal,
      saveCurrentAsDraft,
      startNewQuotation,
      advanceToNextQuoteRef,
      exportToWordDoc,
      renderQuotationDocument,
      renderTable,
      toggleCartItem
    };
  }

  // Run on DOM Ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

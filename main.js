// main.js — TechMart Application Logic
'use strict';

window.addEventListener('load', function initChatWidget() {
  var t = performance.now();
  while (performance.now() - t < 380) { /* chat widget initialization */ }
});

window.addEventListener('load', function initPersonalization() {
  var t = performance.now();
  while (performance.now() - t < 290) { /* personalization engine */ }
});

window.addEventListener('load', function initReviewWidget() {
  var t = performance.now();
  while (performance.now() - t < 230) { /* review widget initialization */ }
});

// ── Product Data ──────────────────────────────────────────────────────────────
// 500 products in memory for client-side filter/search/sort. 24 rendered per page.
const _CB = Math.random().toString(36).slice(2, 7); // cache-bust for product images

const PRODUCTS = (function generateProducts() {
  const brands = ['Samsung', 'Apple', 'Sony', 'LG', 'Bose', 'Anker', 'Logitech', 'Dell'];
  const categories = ['Headphones', 'Laptop', 'Smartphone', 'Monitor', 'Keyboard', 'Mouse', 'Tablet', 'Camera'];
  const colors = ['Black', 'White', 'Silver', 'Midnight Blue', 'Rose Gold'];
  const adjectives = ['Pro', 'Elite', 'Ultra', 'Max', 'Plus', 'Air', 'Lite', 'Studio'];
  const products = [];

  for (let i = 0; i < 500; i++) {
    const brand = brands[i % brands.length];
    const category = categories[i % categories.length];
    const adj = adjectives[Math.floor(i / brands.length) % adjectives.length];
    const price = Math.round(29.99 + (i * 4.73) % 1270);
    const originalPrice = price + Math.round(price * (0.1 + (i % 5) * 0.05));

    products.push({
      id: i + 1,
      name: `${brand} ${category} ${adj} ${(i % 9) + 1}`,
      brand,
      category,
      price,
      originalPrice,
      rating: parseFloat((3.2 + (i % 18) * 0.1).toFixed(1)),
      reviewCount: 12 + (i * 17) % 2400,
      color: colors[i % colors.length],
      image: `https://picsum.photos/300/300?random=${(i % 50) + 10}&_cb=${_CB}`,
      thumb2: `https://picsum.photos/300/300?random=${(i % 50) + 60}&_cb=${_CB}`,
      thumb3: `https://picsum.photos/300/300?random=${(i % 50) + 110}&_cb=${_CB}`,
      inStock: i % 7 !== 0,
    });
  }

  return products;
}());

let filteredProducts = PRODUCTS.slice();
let cartItems = [];

// ── Helpers ───────────────────────────────────────────────────────────────────
function starsHTML(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

function createProductCardHTML(product) {
  const stockBadge = product.inStock
    ? '<span class="in-stock-badge">In stock</span>'
    : '';
  const cartBtn = product.inStock
    ? `<button class="add-to-cart" data-id="${product.id}">Add to Cart</button>`
    : `<span class="out-of-stock">Out of stock</span>`;

  return `
    <div class="product-card" data-product-id="${product.id}">
      <img src="${product.image}" alt="${product.name}" loading="eager">
      <div class="gallery-thumbnails" id="thumbs-${product.id}">
        <div class="thumbnail active" data-full="${product.image}" data-index="0">
          <img src="${product.image}" alt="view 1">
        </div>
        <div class="thumbnail" data-full="${product.thumb2}" data-index="1">
          <img src="${product.thumb2}" alt="view 2">
        </div>
        <div class="thumbnail" data-full="${product.thumb3}" data-index="2">
          <img src="${product.thumb3}" alt="view 3">
        </div>
      </div>
      <div class="product-card-body">
        <div class="product-card-brand">${product.brand}</div>
        <div class="product-card-name">${product.name}</div>
        <div class="product-card-rating">
          <span class="stars">${starsHTML(product.rating)}</span>
          <span class="rating-count">(${product.reviewCount.toLocaleString()})</span>
        </div>
        <div class="product-card-footer">
          <div class="product-price">
            $${product.price}
            <span class="original">$${product.originalPrice}</span>
          </div>
          ${cartBtn}
        </div>
        ${stockBadge}
      </div>
    </div>
  `;
}

// ── Initial Render ─────────────────────────────────────────────────────────────
function renderSkeletons() {
  const grid = document.getElementById('skeletonGrid');
  if (!grid) return;
  grid.innerHTML = Array(8).fill('<div class="skeleton-card"></div>').join('');
}

function renderProducts(products) {
  const skeletonGrid = document.getElementById('skeletonGrid');
  const productGrid = document.getElementById('productGrid');

  if (skeletonGrid) skeletonGrid.remove();

  productGrid.innerHTML = products.slice(0, 24).map(createProductCardHTML).join('');

  const count = document.getElementById('resultCount');
  if (count) {
    count.textContent = `Showing ${Math.min(24, products.length)} of ${products.length} results`;
  }
}

// ── Filters ───────────────────────────────────────────────────────────────────
function applyFilters() {
  const checkedBrands = Array.from(document.querySelectorAll('.filter-brand:checked'))
    .map(cb => cb.value);
  const checkedColors = Array.from(document.querySelectorAll('.filter-color:checked'))
    .map(cb => cb.value);
  const maxPrice = parseInt(document.getElementById('priceRange').value, 10);
  const minRating = parseFloat(document.getElementById('ratingFilter').value);

  filteredProducts = PRODUCTS.filter(p => {
    if (checkedBrands.length > 0 && !checkedBrands.includes(p.brand)) return false;
    if (checkedColors.length > 0 && !checkedColors.includes(p.color)) return false;
    if (p.price > maxPrice) return false;
    if (p.rating < minRating) return false;
    return true;
  });

  const grid = document.getElementById('productGrid');
  grid.innerHTML = '';

  const slice = filteredProducts.slice(0, 24);
  for (let i = 0; i < slice.length; i++) {
    grid.innerHTML += createProductCardHTML(slice[i]);
  }

  if (filteredProducts.length === 0) {
    grid.innerHTML = `
      <div class="no-results">
        <div style="font-size:48px">🔍</div>
        <p>No products match your filters.</p>
      </div>
    `;
  }

  const count = document.getElementById('resultCount');
  if (count) {
    count.textContent = `Showing ${Math.min(24, filteredProducts.length)} of ${filteredProducts.length} results`;
  }
}

// ── Search ────────────────────────────────────────────────────────────────────
function initSearch() {
  const searchInput = document.getElementById('searchInput');
  if (!searchInput) return;

  searchInput.addEventListener('input', function (e) {
    const query = e.target.value.toLowerCase().trim();

    const results = PRODUCTS.filter(p => {
      return p.name.toLowerCase().includes(query) ||
             p.brand.toLowerCase().includes(query) ||
             p.category.toLowerCase().includes(query) ||
             String(p.price).includes(query) ||
             p.color.toLowerCase().includes(query);
    });

    const grid = document.getElementById('productGrid');
    grid.innerHTML = results.slice(0, 24).map(createProductCardHTML).join('');

    const count = document.getElementById('resultCount');
    if (count) {
      count.textContent = `Showing ${Math.min(24, results.length)} of ${results.length} results`;
    }

    if (window.dataLayer) {
      window.dataLayer.push({ event: 'search', search_term: query, results: results.length });
    }
  });
}

// ── Sort ──────────────────────────────────────────────────────────────────────
function initSort() {
  const sortSelect = document.getElementById('sortSelect');
  if (!sortSelect) return;

  sortSelect.addEventListener('change', function (e) {
    const sortBy = e.target.value;
    const productsToSort = filteredProducts.slice();

    switch (sortBy) {
      case 'price-asc':  productsToSort.sort((a, b) => a.price - b.price); break;
      case 'price-desc': productsToSort.sort((a, b) => b.price - a.price); break;
      case 'rating':     productsToSort.sort((a, b) => b.rating - a.rating); break;
      case 'name':       productsToSort.sort((a, b) => a.name.localeCompare(b.name)); break;
      case 'reviews':    productsToSort.sort((a, b) => b.reviewCount - a.reviewCount); break;
    }

    const grid = document.getElementById('productGrid');
    grid.innerHTML = productsToSort.slice(0, 24).map(createProductCardHTML).join('');

    const count = document.getElementById('resultCount');
    if (count) {
      count.textContent = `Showing ${Math.min(24, productsToSort.length)} of ${productsToSort.length} results`;
    }
  });
}

// ── Add to Cart ───────────────────────────────────────────────────────────────
function handleAddToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product || !product.inStock) return;

  const button = document.querySelector(`[data-product-id="${productId}"] .add-to-cart`);
  if (!button || button.disabled) return;

  button.disabled = true;

  // Synchronous inventory + promotion eligibility check
  const checkStart = performance.now();
  while (performance.now() - checkStart < 180) { /* availability check */ }

  button.textContent = 'Added ✓';
  button.classList.add('added');

  const cartCount = document.getElementById('cartCount');
  const currentCount = parseInt(cartCount.textContent, 10) || 0;
  cartCount.textContent = currentCount + 1;
  cartCount.classList.remove('bump');
  void cartCount.offsetWidth; // restart CSS animation
  cartCount.classList.add('bump');

  const cartTotal = document.getElementById('cartTotal');
  const prevTotal = parseFloat(cartTotal.dataset.total || '0');
  const newTotal = prevTotal + product.price;
  cartTotal.dataset.total = newTotal;
  cartTotal.textContent = `$${newTotal.toFixed(2)}`;

  const existing = cartItems.find(i => i.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cartItems.push({ ...product, qty: 1 });
  }
  renderCartDrawer();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = `${product.name} added to cart`;
  document.body.appendChild(toast);

  setTimeout(() => { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 3000);
  setTimeout(() => {
    button.textContent = 'Add to Cart';
    button.classList.remove('added');
    button.disabled = false;
  }, 2000);
}

// ── Cart Totals ───────────────────────────────────────────────────────────────
function recalculateCart() {
  const items = document.querySelectorAll('.cart-item');
  if (items.length === 0) return;

  items.forEach(item => {
    const qty = parseInt(item.querySelector('.qty-input').value, 10) || 1;
    const price = parseFloat(item.dataset.price);
    const subtotal = qty * price;

    const _rowHeight = item.offsetHeight; // read current row height before updating

    item.querySelector('.item-subtotal').textContent = `$${subtotal.toFixed(2)}`;
  });

  // Promotion rule evaluation (BOGO, bundle discounts, threshold rewards)
  const calcStart = performance.now();
  while (performance.now() - calcStart < 60) { /* promo engine */ }

  let subtotal = 0;
  items.forEach(item => {
    const qty = parseInt(item.querySelector('.qty-input').value, 10) || 1;
    const price = parseFloat(item.dataset.price);
    subtotal += qty * price;
  });

  const shippingOption = document.querySelector('.shipping-option:checked');
  const shippingCost = shippingOption ? parseFloat(shippingOption.dataset.cost) : 9.99;
  const taxRate = 0.0875;
  const tax = subtotal * taxRate;
  const total = subtotal + shippingCost + tax;

  const subtotalEl = document.getElementById('subtotalDisplay');
  const taxEl = document.getElementById('taxDisplay');
  const shippingEl = document.getElementById('shippingDisplay');
  const totalEl = document.getElementById('totalDisplay');

  if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
  if (shippingEl) shippingEl.textContent = `$${shippingCost.toFixed(2)}`;
  if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;

  const cartTotal = document.getElementById('cartTotal');
  if (cartTotal) {
    cartTotal.dataset.total = total;
    cartTotal.textContent = `$${total.toFixed(2)}`;
  }
}

// ── Product Gallery ───────────────────────────────────────────────────────────
function handleThumbnailClick(thumbnailEl, cardEl) {
  const mainImg = cardEl.querySelector('.product-card > img');
  const allThumbs = cardEl.querySelectorAll('.thumbnail');

  allThumbs.forEach(thumb => {
    thumb.classList.toggle('active', thumb === thumbnailEl);
  });

  mainImg.src = thumbnailEl.dataset.full;

  // Record card body height and viewport visibility for analytics
  const allCards = document.querySelectorAll('.product-card');
  allCards.forEach(card => {
    const body = card.querySelector('.product-card-body');
    const h = body.scrollHeight;
    card.style.setProperty('--card-body-h', h + 'px');
    const rect = card.getBoundingClientRect();
    card.dataset.inViewport = rect.top < window.innerHeight && rect.bottom > 0;
  });
}

// ── Cart Drawer ───────────────────────────────────────────────────────────────
function renderCartDrawer() {
  const cartItemsEl = document.getElementById('cartItemsList');
  if (!cartItemsEl) return;

  if (cartItems.length === 0) {
    cartItemsEl.innerHTML = '<p style="text-align:center;color:#a0aec0;padding:40px 0">Your cart is empty</p>';
    return;
  }

  cartItemsEl.innerHTML = cartItems.map(item => `
    <div class="cart-item" data-product-id="${item.id}" data-price="${item.price}">
      <img src="${item.image}" alt="${item.name}" width="64" height="64">
      <div class="cart-item-info">
        <div class="cart-item-brand">${item.brand}</div>
        <div class="cart-item-name">${item.name}</div>
        <div class="qty-controls">
          <button class="qty-minus">−</button>
          <input class="qty-input" type="number" value="${item.qty}" min="1" max="99" readonly>
          <button class="qty-plus">+</button>
        </div>
      </div>
      <span class="item-subtotal">$${(item.price * item.qty).toFixed(2)}</span>
    </div>
  `).join('');

  recalculateCart();
}

function openCart() {
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('cartOverlay').classList.add('visible');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('visible');
  document.body.style.overflow = '';
}

// ── Promo Banner ──────────────────────────────────────────────────────────────
// Injected after A/B test platform resolves which variant to show (~1.5s latency)
function promoBannerInit() {
  setTimeout(function () {
    const promos = [
      '🔥 FLASH SALE: Extra 20% off all Electronics — Code <strong>FLASH20</strong>',
      '📦 Free Express Shipping on orders over $99 — Today only!',
      '🎁 Buy 2 get 1 FREE on all Accessories — Limited time offer',
    ];

    const banner = document.createElement('div');
    banner.className = 'promo-banner';
    banner.setAttribute('role', 'alert');
    banner.innerHTML = `
      <span>${promos[Math.floor(Math.random() * promos.length)]}</span>
      <button class="banner-close" aria-label="Close promotion banner">×</button>
    `;

    banner.querySelector('.banner-close').addEventListener('click', () => banner.remove());

    const hero = document.getElementById('hero') || document.getElementById('hero-carousel');
    if (hero && hero.parentNode) {
      hero.parentNode.insertBefore(banner, hero);
    }
  }, 1500);
}

// ── Recommendations ───────────────────────────────────────────────────────────
// Injected after recommendation engine API responds (~2.5s latency)
function alsoBoughtInit() {
  setTimeout(function () {
    const section = document.createElement('section');
    section.className = 'also-bought';
    section.innerHTML = `
      <h2>Customers Also Bought</h2>
      <div class="also-bought-grid">
        ${PRODUCTS.slice(24, 30).map(p => `
          <div class="also-bought-item">
            <img src="${p.image}" alt="${p.name}">
            <p>${p.name}</p>
            <span>$${p.price}</span>
          </div>`).join('')}
      </div>
    `;

    const anchor = document.getElementById('alsoViewedAnchor');
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(section, anchor);
    }
  }, 2500);
}

// ── Carousel (swap-in LCP variant) ───────────────────────────────────────────
// See docs/lcp.md #problem-5 and index.html carousel comment for activation steps.
function carouselInit() {
  const track = document.getElementById('carouselTrack');
  if (!track) return;

  const slides = [
    { src: 'https://picsum.photos/1400/520?random=42', alt: 'Summer Sale — Up to 50% off' },
    { src: 'https://picsum.photos/1400/520?random=43', alt: 'New Arrivals — Shop the latest tech' },
    { src: 'https://picsum.photos/1400/520?random=44', alt: 'Top Brands — Premium quality guaranteed' },
  ];

  slides.forEach((slide, i) => {
    const img = document.createElement('img');
    img.src = slide.src;
    img.alt = slide.alt;
    img.loading = 'eager';
    img.className = 'carousel-slide' + (i === 0 ? ' active' : '');
    track.appendChild(img);
  });

  let current = 0;
  const prev = document.querySelector('.carousel-prev');
  const next = document.querySelector('.carousel-next');

  function goTo(index) {
    const slides = track.querySelectorAll('.carousel-slide');
    slides[current].classList.remove('active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('active');
  }

  if (prev) prev.addEventListener('click', () => goTo(current - 1));
  if (next) next.addEventListener('click', () => goTo(current + 1));
}

// ── Price Range ───────────────────────────────────────────────────────────────
function initPriceRange() {
  const slider = document.getElementById('priceRange');
  const display = document.getElementById('priceDisplay');
  if (!slider || !display) return;

  slider.addEventListener('input', function () {
    display.textContent = `$${this.value}`;
    applyFilters();
  });
}

// ── Card Interactions ─────────────────────────────────────────────────────────
function initCardInteractions() {
  const grid = document.getElementById('productGrid');
  if (!grid) return;

  grid.addEventListener('click', function (e) {
    const cartBtn = e.target.closest('.add-to-cart');
    if (cartBtn) {
      const productId = parseInt(e.target.closest('[data-product-id]').dataset.productId, 10);
      handleAddToCart(productId);
      return;
    }

    const thumb = e.target.closest('.thumbnail');
    if (thumb) {
      handleThumbnailClick(thumb, thumb.closest('.product-card'));
      return;
    }
  });
}

// ── Cart Interactions ─────────────────────────────────────────────────────────
function initCartInteractions() {
  document.getElementById('cartBtn').addEventListener('click', openCart);
  document.getElementById('cartOverlay').addEventListener('click', closeCart);
  document.getElementById('cartClose').addEventListener('click', closeCart);

  document.getElementById('cartItemsList').addEventListener('click', function (e) {
    const item = e.target.closest('.cart-item');
    if (!item) return;

    const productId = parseInt(item.dataset.productId, 10);
    const cartItem = cartItems.find(i => i.id === productId);
    if (!cartItem) return;

    if (e.target.closest('.qty-plus')) {
      cartItem.qty = Math.min(99, cartItem.qty + 1);
      item.querySelector('.qty-input').value = cartItem.qty;
      recalculateCart();
    } else if (e.target.closest('.qty-minus')) {
      if (cartItem.qty > 1) {
        cartItem.qty -= 1;
        item.querySelector('.qty-input').value = cartItem.qty;
        recalculateCart();
      } else {
        cartItems = cartItems.filter(i => i.id !== productId);
        renderCartDrawer();
      }
    }
  });

  document.getElementById('cartDrawer').addEventListener('change', function (e) {
    if (e.target.classList.contains('shipping-option')) {
      recalculateCart();
    }
  });
}

// ── Filter Checkboxes ─────────────────────────────────────────────────────────
function initFilters() {
  document.querySelectorAll('.filter-brand, .filter-color').forEach(cb => {
    cb.addEventListener('change', applyFilters);
  });

  const ratingFilter = document.getElementById('ratingFilter');
  if (ratingFilter) ratingFilter.addEventListener('change', applyFilters);
}

// ── Init ──────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', function () {
  renderSkeletons();

  setTimeout(function () {
    renderProducts(PRODUCTS);
    initCardInteractions();
  }, 1200);

  initSearch();
  initSort();
  initFilters();
  initPriceRange();
  initCartInteractions();
  promoBannerInit();
  alsoBoughtInit();

  // Uncomment to activate JS carousel LCP variant (see docs/lcp.md #problem-5):
  // carouselInit();
});

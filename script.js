/**
 * ElectroNova - Store interactivity
 * - Product catalog rendering
 * - Category/search filtering
 * - Cart (add, remove, quantity, total) persisted in localStorage
 * - Mobile nav, contact form, newsletter, toast, back-to-top
 */

(() => {
  'use strict';

  // ---------- Data ----------
  const PRODUCTS = [
    {
      id: 'p1',
      name: 'NovaBook Pro 15"',
      category: 'laptops',
      categoryLabel: 'Laptops',
      price: 1039,
      oldPrice: 1299,
      rating: 4.8,
      reviews: 124,
      badge: 'Oferta',
      badgeClass: 'badge-sale',
      description: 'Rendimiento potente para trabajo y estudio, con pantalla nítida y diseño elegante.',
      icon: 'laptop'
    },
    {
      id: 'p2',
      name: 'SmartPhone X10',
      category: 'smartphones',
      categoryLabel: 'Smartphones',
      price: 799,
      oldPrice: null,
      rating: 4.7,
      reviews: 98,
      badge: 'Nuevo',
      badgeClass: 'badge-new',
      description: 'Cámara increíble, batería de larga duración y velocidad para todo tu día.',
      icon: 'phone'
    },
    {
      id: 'p3',
      name: 'Auriculares Sonic Pro',
      category: 'audio',
      categoryLabel: 'Audio',
      price: 149,
      oldPrice: 199,
      rating: 4.9,
      reviews: 210,
      badge: 'Top',
      badgeClass: 'badge-hot',
      description: 'Sonido envolvente con cancelación de ruido y comodidad todo el día.',
      icon: 'headphones'
    },
    {
      id: 'p4',
      name: 'SmartWatch Fit 3',
      category: 'accesorios',
      categoryLabel: 'Accesorios',
      price: 189,
      oldPrice: null,
      rating: 4.6,
      reviews: 76,
      badge: 'Nuevo',
      badgeClass: 'badge-new',
      description: 'Monitorea tu salud y notificaciones con un diseño moderno y ligero.',
      icon: 'watch'
    },
    {
      id: 'p5',
      name: 'Tablet Air 11"',
      category: 'laptops',
      categoryLabel: 'Laptops',
      price: 599,
      oldPrice: 699,
      rating: 4.7,
      reviews: 64,
      badge: 'Oferta',
      badgeClass: 'badge-sale',
      description: 'Perfecta para creatividad y entretenimiento con pantalla vibrante.',
      icon: 'tablet'
    },
    {
      id: 'p6',
      name: 'Parlante Boom Mini',
      category: 'audio',
      categoryLabel: 'Audio',
      price: 89,
      oldPrice: null,
      rating: 4.5,
      reviews: 143,
      badge: null,
      badgeClass: '',
      description: 'Potente, portátil y resistente. Lleva tu música a todas partes.',
      icon: 'speaker'
    },
    {
      id: 'p7',
      name: 'Cámara Vision 4K',
      category: 'accesorios',
      categoryLabel: 'Accesorios',
      price: 349,
      oldPrice: 399,
      rating: 4.8,
      reviews: 52,
      badge: 'Oferta',
      badgeClass: 'badge-sale',
      description: 'Captura cada momento con calidad 4K y gran estabilidad.',
      icon: 'camera'
    },
    {
      id: 'p8',
      name: 'Teclado Mecánico RGB',
      category: 'accesorios',
      categoryLabel: 'Accesorios',
      price: 119,
      oldPrice: null,
      rating: 4.7,
      reviews: 88,
      badge: 'Popular',
      badgeClass: 'badge-hot',
      description: 'Precisión y estilo para gaming o trabajo con iluminación personalizable.',
      icon: 'keyboard'
    }
  ];

  // ---------- State ----------
  let activeFilter = 'all';
  let searchQuery = '';
  let cart = loadCart();

  // ---------- Elements ----------
  const productsGrid = document.getElementById('productsGrid');
  const noResults = document.getElementById('noResults');
  const searchInput = document.getElementById('searchInput');
  const searchBtn = document.getElementById('searchBtn');
  const cartBtn = document.getElementById('cartBtn');
  const cartOverlay = document.getElementById('cartOverlay');
  const closeCartBtn = document.getElementById('closeCart');
  const cartItemsEl = document.getElementById('cartItems');
  const cartTotalEl = document.getElementById('cartTotal');
  const cartCountEl = document.getElementById('cartCount');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const navToggle = document.getElementById('navToggle');
  const mainNav = document.getElementById('mainNav');
  const toastEl = document.getElementById('toast');
  const backToTop = document.getElementById('backToTop');
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  const newsletterForm = document.getElementById('newsletterForm');
  const newsletterFeedback = document.getElementById('newsletterFeedback');
  const promoAudioBtn = document.getElementById('promoAudioBtn');

  // ---------- Utilities ----------
  function formatPrice(value) {
    return '$' + Number(value).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toastEl.classList.remove('show'), 2600);
  }

  function loadCart() {
    try {
      const raw = localStorage.getItem('electronova_cart');
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveCart() {
    localStorage.setItem('electronova_cart', JSON.stringify(cart));
  }

  function cartItemCount() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function cartTotal() {
    return cart.reduce((sum, item) => {
      const product = PRODUCTS.find(p => p.id === item.id);
      return sum + (product ? product.price * item.qty : 0);
    }, 0);
  }

  // ---------- Icons (inline SVG) ----------
  function productIcon(type) {
    const icons = {
      laptop: `
        <svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="20" y="18" rx="8" width="160" height="100" fill="#334155"/>
          <rect x="30" y="28" rx="3" width="140" height="80" fill="#60a5fa"/>
          <rect x="55" y="48" rx="4" width="90" height="8" fill="rgba(255,255,255,0.55)"/>
          <rect x="65" y="64" rx="4" width="70" height="6" fill="rgba(255,255,255,0.35)"/>
          <rect x="72" y="78" rx="4" width="56" height="6" fill="rgba(255,255,255,0.25)"/>
          <path d="M5 118 L195 118 L182 145 L18 145 Z" fill="#475569"/>
          <rect x="82" y="124" width="36" height="5" rx="2" fill="#64748b"/>
        </svg>`,
      phone: `
        <svg viewBox="0 0 140 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="25" y="10" rx="18" width="90" height="180" fill="#1e293b"/>
          <rect x="32" y="28" rx="8" width="76" height="136" fill="#3b82f6"/>
          <circle cx="70" cy="52" r="16" fill="rgba(255,255,255,0.2)" />
          <circle cx="70" cy="52" r="10" fill="rgba(255,255,255,0.25)" />
          <rect x="48" y="92" rx="4" width="44" height="6" fill="rgba(255,255,255,0.55)"/>
          <rect x="52" y="106" rx="4" width="36" height="5" fill="rgba(255,255,255,0.35)"/>
          <rect x="56" y="132" rx="10" width="28" height="18" fill="rgba(255,255,255,0.25)"/>
          <rect x="58" y="18" rx="3" width="24" height="4" fill="#475569"/>
        </svg>`,
      headphones: `
        <svg viewBox="0 0 200 180" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M45 95 C45 45 70 25 100 25 C130 25 155 45 155 95" fill="none" stroke="#334155" stroke-width="12" stroke-linecap="round"/>
          <rect x="28" y="90" rx="14" width="34" height="58" fill="#2563eb"/>
          <rect x="138" y="90" rx="14" width="34" height="58" fill="#2563eb"/>
          <rect x="36" y="100" rx="8" width="18" height="38" fill="#60a5fa"/>
          <rect x="146" y="100" rx="8" width="18" height="38" fill="#60a5fa"/>
        </svg>`,
      watch: `
        <svg viewBox="0 0 160 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="58" y="10" rx="8" width="44" height="40" fill="#475569"/>
          <rect x="58" y="150" rx="8" width="44" height="40" fill="#475569"/>
          <rect x="30" y="45" rx="26" width="100" height="110" fill="#1e293b"/>
          <rect x="40" y="55" rx="18" width="80" height="90" fill="#0ea5e9"/>
          <circle cx="80" cy="100" r="26" fill="none" stroke="rgba(255,255,255,0.7)" stroke-width="2"/>
          <line x1="80" y1="100" x2="80" y2="82" stroke="white" stroke-width="2.5" stroke-linecap="round"/>
          <line x1="80" y1="100" x2="96" y2="108" stroke="white" stroke-width="2" stroke-linecap="round"/>
          <circle cx="80" cy="100" r="3" fill="white"/>
        </svg>`,
      tablet: `
        <svg viewBox="0 0 180 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="20" y="15" rx="14" width="140" height="170" fill="#334155"/>
          <rect x="30" y="30" rx="6" width="120" height="135" fill="#38bdf8"/>
          <circle cx="90" cy="148" r="3" fill="#64748b"/>
          <rect x="50" y="60" rx="6" width="80" height="40" fill="rgba(255,255,255,0.25)"/>
          <rect x="50" y="110" rx="3" width="55" height="6" fill="rgba(255,255,255,0.5)"/>
          <rect x="50" y="122" rx="3" width="40" height="6" fill="rgba(255,255,255,0.35)"/>
        </svg>`,
      speaker: `
        <svg viewBox="0 0 160 190" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="35" y="15" rx="20" width="90" height="160" fill="#334155"/>
          <rect x="42" y="22" rx="14" width="76" height="146" fill="#475569"/>
          <circle cx="80" cy="70" r="26" fill="#1e293b"/>
          <circle cx="80" cy="70" r="16" fill="#2563eb"/>
          <circle cx="80" cy="70" r="6" fill="#93c5fd"/>
          <circle cx="80" cy="135" r="18" fill="#1e293b"/>
          <circle cx="80" cy="135" r="10" fill="#334155"/>
          <circle cx="80" cy="135" r="4" fill="#60a5fa"/>
        </svg>`,
      camera: `
        <svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="20" y="45" rx="16" width="160" height="100" fill="#334155"/>
          <rect x="55" y="28" rx="6" width="40" height="22" fill="#475569"/>
          <rect x="145" y="58" rx="4" width="20" height="10" fill="#60a5fa"/>
          <circle cx="100" cy="95" r="38" fill="#1e293b"/>
          <circle cx="100" cy="95" r="28" fill="#475569"/>
          <circle cx="100" cy="95" r="20" fill="#3b82f6"/>
          <circle cx="100" cy="95" r="10" fill="#93c5fd"/>
          <circle cx="108" cy="86" r="4" fill="rgba(255,255,255,0.7)"/>
        </svg>`,
      keyboard: `
        <svg viewBox="0 0 220 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <rect x="10" y="25" rx="12" width="200" height="95" fill="#334155"/>
          <rect x="20" y="38" rx="4" width="22" height="16" fill="#60a5fa"/>
          <rect x="46" y="38" rx="4" width="22" height="16" fill="#475569"/>
          <rect x="72" y="38" rx="4" width="22" height="16" fill="#475569"/>
          <rect x="98" y="38" rx="4" width="22" height="16" fill="#475569"/>
          <rect x="124" y="38" rx="4" width="22" height="16" fill="#475569"/>
          <rect x="150" y="38" rx="4" width="22" height="16" fill="#475569"/>
          <rect x="176" y="38" rx="4" width="24" height="16" fill="#a78bfa"/>
          <rect x="20" y="60" rx="4" width="30" height="16" fill="#475569"/>
          <rect x="54" y="60" rx="4" width="22" height="16" fill="#475569"/>
          <rect x="80" y="60" rx="4" width="22" height="16" fill="#475569"/>
          <rect x="106" y="60" rx="4" width="22" height="16" fill="#475569"/>
          <rect x="132" y="60" rx="4" width="22" height="16" fill="#475569"/>
          <rect x="158" y="60" rx="4" width="42" height="16" fill="#22d3ee"/>
          <rect x="20" y="82" rx="4" width="40" height="16" fill="#475569"/>
          <rect x="64" y="82" rx="4" width="92" height="16" fill="#64748b"/>
          <rect x="160" y="82" rx="4" width="40" height="16" fill="#475569"/>
        </svg>`
    };
    return icons[type] || icons.laptop;
  }

  // ---------- Render products ----------
  function getFilteredProducts() {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter(p => {
      const matchesFilter = activeFilter === 'all' || p.category === activeFilter;
      const haystack = (p.name + ' ' + p.categoryLabel + ' ' + p.description).toLowerCase();
      const matchesSearch = !q || haystack.includes(q);
      return matchesFilter && matchesSearch;
    });
  }

  function renderProducts() {
    const items = getFilteredProducts();
    productsGrid.innerHTML = items.map(p => `
      <article class="product-card" data-category="${escapeHtml(p.category)}">
        <div class="product-media">
          ${p.badge ? `<span class="product-badge ${p.badgeClass}">${escapeHtml(p.badge)}</span>` : ''}
          <div class="product-visual">${productIcon(p.icon)}</div>
        </div>
        <div class="product-body">
          <p class="product-category">${escapeHtml(p.categoryLabel)}</p>
          <h3 class="product-name">${escapeHtml(p.name)}</h3>
          <p class="product-desc">${escapeHtml(p.description)}</p>
          <div class="product-rating">
            <span class="stars" aria-label="${p.rating} de 5 estrellas">★★★★★</span>
            <span class="rating-count">${p.rating} (${p.reviews})</span>
          </div>
          <div class="product-bottom">
            <p class="product-price">
              ${formatPrice(p.price)}
              ${p.oldPrice ? `<span class="old">${formatPrice(p.oldPrice)}</span>` : ''}
            </p>
            <button class="add-cart-btn" data-id="${escapeHtml(p.id)}" aria-label="Agregar ${escapeHtml(p.name)} al carrito">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              <span>Agregar</span>
            </button>
          </div>
        </div>
      </article>
    `).join('');

    noResults.hidden = items.length !== 0;
  }

  // ---------- Filtering ----------
  function setFilter(filter) {
    activeFilter = filter;

    document.querySelectorAll('.category-card[data-filter]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    document.querySelectorAll('.pill[data-filter]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });

    renderProducts();
  }

  function handleFilterClick(e) {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    setFilter(btn.dataset.filter);

    // If click came from a category card, scroll to products for convenience
    if (btn.classList.contains('category-card')) {
      const productsSection = document.getElementById('productos');
      if (productsSection) {
        const headerOffset = 90;
        const top = productsSection.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }
  }

  // ---------- Search ----------
  function handleSearch() {
    searchQuery = searchInput.value;
    renderProducts();
    if (searchQuery.trim()) {
      const productsSection = document.getElementById('productos');
      if (productsSection) {
        const headerOffset = 90;
        const top = productsSection.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }
  }

  // ---------- Cart ----------
  function addToCart(productId) {
    const product = PRODUCTS.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: productId, qty: 1 });
    }

    saveCart();
    renderCart();
    bumpCartCount();
    showToast(`"${product.name}" se agregó al carrito.`);
  }

  function updateQty(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter(i => i.id !== productId);
    }
    saveCart();
    renderCart();
  }

  function removeFromCart(productId) {
    cart = cart.filter(i => i.id !== productId);
    saveCart();
    renderCart();
  }

  function renderCart() {
    if (cart.length === 0) {
      cartItemsEl.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon">🛒</div>
          <p><strong>Tu carrito está vacío</strong></p>
          <p>Agrega productos para comenzar tu compra.</p>
        </div>`;
    } else {
      cartItemsEl.innerHTML = cart.map(item => {
        const product = PRODUCTS.find(p => p.id === item.id);
        if (!product) return '';
        return `
          <div class="cart-item">
            <div class="cart-item-img">${productIcon(product.icon)}</div>
            <div class="cart-item-info">
              <p class="cart-item-name">${escapeHtml(product.name)}</p>
              <p class="cart-item-price">${formatPrice(product.price)}</p>
              <div class="cart-item-controls">
                <button class="qty-btn" data-action="decrease" data-id="${escapeHtml(item.id)}" aria-label="Disminuir cantidad">−</button>
                <span class="qty" aria-label="Cantidad">${item.qty}</span>
                <button class="qty-btn" data-action="increase" data-id="${escapeHtml(item.id)}" aria-label="Aumentar cantidad">+</button>
                <button class="remove-item" data-action="remove" data-id="${escapeHtml(item.id)}" aria-label="Eliminar ${escapeHtml(product.name)}">Eliminar</button>
              </div>
            </div>
          </div>`;
      }).join('');
    }

    cartTotalEl.textContent = formatPrice(cartTotal());
    cartCountEl.textContent = String(cartItemCount());
  }

  function bumpCartCount() {
    cartCountEl.classList.remove('pop');
    // force reflow to restart animation
    void cartCountEl.offsetWidth;
    cartCountEl.classList.add('pop');
  }

  function openCart() {
    cartOverlay.classList.add('open');
    cartOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartOverlay.classList.remove('open');
    cartOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // ---------- Mobile nav ----------
  function toggleNav() {
    const isOpen = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  }

  function closeNav() {
    mainNav.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  }

  // ---------- Forms ----------
  function handleContactSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('name');
    const email = document.getElementById('email');
    const message = document.getElementById('message');
    const fields = [name, email, message];

    let valid = true;
    fields.forEach(f => {
      const empty = !f.value.trim();
      f.classList.toggle('input-error', empty);
      if (empty) valid = false;
    });

    // Basic email check
    const emailVal = email.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);
    if (emailVal && !emailOk) {
      email.classList.add('input-error');
      valid = false;
      formFeedback.textContent = 'Por favor ingresa un correo válido.';
      formFeedback.className = 'form-feedback error';
      return;
    }

    if (!valid) {
      formFeedback.textContent = 'Por favor completa todos los campos.';
      formFeedback.className = 'form-feedback error';
      return;
    }

    formFeedback.textContent = '¡Gracias! Tu mensaje fue enviado (demo). Te responderemos pronto.';
    formFeedback.className = 'form-feedback success';
    contactForm.reset();
    fields.forEach(f => f.classList.remove('input-error'));
    showToast('Mensaje enviado correctamente.');
  }

  function handleNewsletterSubmit(e) {
    e.preventDefault();
    const input = document.getElementById('newsletterEmail');
    const value = input.value.trim();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    if (!ok) {
      newsletterFeedback.textContent = 'Ingresa un correo válido.';
      newsletterFeedback.className = 'form-feedback error';
      return;
    }

    newsletterFeedback.textContent = '¡Listo! Te has suscrito (demo).';
    newsletterFeedback.className = 'form-feedback success';
    newsletterForm.reset();
    showToast('Suscripción registrada.');
  }

  // ---------- Active nav link on scroll ----------
  function updateActiveNav() {
    const sections = ['inicio', 'categorias', 'productos', 'ofertas', 'contacto'];
    const offset = 140;
    let current = 'inicio';

    sections.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const top = el.offsetTop - offset;
      if (window.scrollY >= top) current = id;
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === '#' + current);
    });
  }

  // ---------- Back to top ----------
  function handleScroll() {
    const show = window.scrollY > 500;
    backToTop.classList.toggle('show', show);
    updateActiveNav();
  }

  // ---------- Events ----------
  function bindEvents() {
    // Filters (category cards + pills) via delegation
    document.addEventListener('click', handleFilterClick);

    // Search
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderProducts();
    });
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSearch();
      }
    });

    // Add to cart (delegation)
    productsGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('.add-cart-btn');
      if (!btn) return;
      addToCart(btn.dataset.id);
    });

    // Cart drawer
    cartBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', (e) => {
      if (e.target === cartOverlay) closeCart();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeCart();
        closeNav();
      }
    });

    // Cart item controls (delegation)
    cartItemsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === 'increase') updateQty(id, 1);
      if (action === 'decrease') updateQty(id, -1);
      if (action === 'remove') removeFromCart(id);
    });

    // Checkout (demo)
    checkoutBtn.addEventListener('click', () => {
      if (cart.length === 0) {
        showToast('Tu carrito está vacío.');
        return;
      }
      const total = formatPrice(cartTotal());
      cart = [];
      saveCart();
      renderCart();
      closeCart();
      showToast(`¡Gracias por tu compra! Total: ${total} (demostración).`);
    });

    // Mobile nav
    navToggle.addEventListener('click', toggleNav);
    mainNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeNav);
    });

    // Forms
    contactForm.addEventListener('submit', handleContactSubmit);
    newsletterForm.addEventListener('submit', handleNewsletterSubmit);

    // Promo button filters to audio
    promoAudioBtn.addEventListener('click', (e) => {
      e.preventDefault();
      setFilter('audio');
      const productsSection = document.getElementById('productos');
      if (productsSection) {
        const headerOffset = 90;
        const top = productsSection.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });

    // Back to top
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Scroll
    window.addEventListener('scroll', handleScroll, { passive: true });

    // Clear field error on input
    contactForm.querySelectorAll('input, textarea').forEach(field => {
      field.addEventListener('input', () => field.classList.remove('input-error'));
    });
  }

  // ---------- Init ----------
  function init() {
    document.getElementById('year').textContent = String(new Date().getFullYear());
    renderProducts();
    renderCart();
    bindEvents();
    handleScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

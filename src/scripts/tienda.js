/* tienda.js
   Carrito compartido con localStorage + pestañas + añadir productos.
*/

// -------- selectores --------
const cartCount = document.getElementById('cart-count');
const cartItemsEl = document.getElementById('cart-items');
const cartModal = document.getElementById('cart-modal');
const cartIcon = document.getElementById('cart-icon');
const closeCartBtn = document.getElementById('close-cart');
const clearCartBtn = document.getElementById('clear-cart');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout');

const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobile-menu');
const mobileCartLink = document.getElementById('mobile-cart-link');
const shopBtn = document.getElementById('shop-btn');

// pestañas
const tabs = Array.from(document.querySelectorAll('.tab'));
const panels = Array.from(document.querySelectorAll('.tab-panel'));

// para formateo ARS
function formatARS(n) {
  try {
    return Number(n).toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
  } catch (e) {
    return '$' + n;
  }
}

// -------- estado del carrito (se guarda en localStorage) --------
let cart = []; // items: { title, image, price, quantity }

// cargar desde localStorage
function loadCart() {
  try {
    const raw = localStorage.getItem('petalo_cart_v1');
    cart = raw ? JSON.parse(raw) : [];
  } catch (e) {
    cart = [];
  }
}
function saveCart() {
  localStorage.setItem('petalo_cart_v1', JSON.stringify(cart));
}

// -------- render carrito --------
function renderCart() {
  // contador (sumar cantidades)
  const totalItems = cart.reduce((s, it) => s + it.quantity, 0);
  cartCount.textContent = totalItems;

  cartItemsEl.innerHTML = '';
  if (cart.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-msg';
    li.textContent = 'Tu carrito está vacío 🌸';
    cartItemsEl.appendChild(li);
    cartTotalEl.textContent = formatARS(0);
    return;
  }

  cart.forEach((item, idx) => {
    const li = document.createElement('li');

    li.innerHTML = `
      <img src="${item.image}" alt="${item.title}" class="cart-item-img">
      <div style="display:flex;flex-direction:column;gap:6px;flex:1">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div class="cart-item-title">${item.title}</div>
          <div class="cart-item-price">${formatARS(item.price)}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px;margin-top:4px;">
          <div class="cart-controls">
            <button class="qty-btn decrease" data-index="${idx}">−</button>
            <span class="cart-quantity">${item.quantity}</span>
            <button class="qty-btn increase" data-index="${idx}">+</button>
          </div>
          <button class="remove-btn" data-index="${idx}">❌</button>
        </div>
      </div>
    `;

    cartItemsEl.appendChild(li);
  });

  // listeners per item
  cartItemsEl.querySelectorAll('.increase').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const i = Number(e.currentTarget.dataset.index);
      cart[i].quantity++;
      saveCart();
      renderCart();
    });
  });
  cartItemsEl.querySelectorAll('.decrease').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const i = Number(e.currentTarget.dataset.index);
      if (cart[i].quantity > 1) cart[i].quantity--;
      else cart.splice(i, 1);
      saveCart();
      renderCart();
    });
  });
  cartItemsEl.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const i = Number(e.currentTarget.dataset.index);
      cart.splice(i, 1);
      saveCart();
      renderCart();
    });
  });

  // total dinero
  const totalMoney = cart.reduce((s, it) => s + (it.price * it.quantity), 0);
  cartTotalEl.textContent = formatARS(totalMoney);
}

// -------- añadir producto (desde cualquier add-cart) --------
document.querySelectorAll('.add-cart').forEach(button => {
  button.addEventListener('click', (ev) => {
    const productEl = ev.target.closest('.producto');
    if (!productEl) return;

    const title = (productEl.querySelector('.product-title')?.innerText || '').trim();
    const img = productEl.querySelector('img')?.src || '';
    // price del data-price del article
    const priceRaw = productEl.dataset.price || productEl.querySelector('.price')?.innerText?.replace(/[^0-9]/g,'') || '0';
    const price = Number(String(priceRaw).replace(/\D/g,'')) || 0;

    // agregar sin duplicados
    const existing = cart.find(i => i.title === title);
    if (existing) existing.quantity++;
    else cart.push({ title, image: img, price: Number(price), quantity: 1 });

    saveCart();
    renderCart();
    openCart(); // feedback
  });
});

// -------- pestañas (tabs) --------
function showTab(key) {
  panels.forEach(panel => {
    if (panel.dataset.panel === key) {
      panel.hidden = false;
      panel.style.opacity = 1;
    } else {
      panel.hidden = true;
      panel.style.opacity = 0;
    }
  });
}

// inicialización: mostrar solo la pestaña activa al cargar
const defaultActive = document.querySelector('.tab.active');
if (defaultActive) {
  showTab(defaultActive.dataset.tab);
}

// evento al hacer click en las pestañas
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const key = tab.dataset.tab;
    showTab(key);

    // pequeña animación
    const el = document.querySelector('.tabs-content');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

// -------- modal carrito abrir/cerrar --------
function openCart() {
  cartModal.classList.add('show');
  cartModal.setAttribute('aria-hidden', 'false');
}
function closeCart() {
  cartModal.classList.remove('show');
  cartModal.setAttribute('aria-hidden', 'true');
}

cartIcon.addEventListener('click', () => { loadCart(); renderCart(); openCart(); });
closeCartBtn.addEventListener('click', closeCart);
cartModal.addEventListener('click', (e) => { if (e.target === cartModal) closeCart(); });

clearCartBtn.addEventListener('click', () => {
  cart = [];
  saveCart();
  renderCart();
  closeCart();
});

// checkout
checkoutBtn.addEventListener('click', () => {
  if (cart.length === 0) {
    alert('Tu carrito está vacío 🌸');
    return;
  }
  alert('Gracias por tu compra — total: ' + cartTotalEl.textContent);
  cart = [];
  saveCart();
  renderCart();
  closeCart();
});

// burger mobile menu
burger.addEventListener('click', () => mobileMenu.classList.toggle('show'));
document.addEventListener('click', (e) => {
  if (!burger.contains(e.target) && !mobileMenu.contains(e.target)) {
    mobileMenu.classList.remove('show');
  }
});
mobileCartLink.addEventListener('click', (ev) => { ev.preventDefault(); loadCart(); renderCart(); openCart(); mobileMenu.classList.remove('show'); });

// shop button scroll
if (shopBtn) shopBtn.addEventListener('click', (e) => {
  e.preventDefault();
  const el = document.getElementById('productos');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

// init
loadCart();
renderCart();

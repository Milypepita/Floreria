// ====== Estado del carrito ======
let cart = []; // { id(title), title, image, price, quantity }

// Selectores
const cartCount = document.getElementById('cart-count');
const cartItemsEl = document.getElementById('cart-items');
const cartModal = document.getElementById('cart-modal');
const cartIcon = document.getElementById('cart-icon');
const closeCartBtn = document.getElementById('close-cart');
const clearCartBtn = document.getElementById('clear-cart');
const cartTotalEl = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout');

// menu / botones
const burger = document.getElementById('burger');
const mobileMenu = document.getElementById('mobile-menu');
const mobileCartLink = document.getElementById('mobile-cart-link');
const shopBtn = document.getElementById('shop-btn');
const heroShopBtn = document.getElementById('hero-shop');

// util: formatea número a moneda ARS
function formatARS(n) {
  try {
    return Number(n).toLocaleString('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
  } catch (e) {
    return '$' + n;
  }
}

// ====== Abrir / cerrar menú mobile (pequeño desplegable) ======
burger.addEventListener('click', () => {
  mobileMenu.classList.toggle('show');
});
document.addEventListener('click', (e) => {
  // cerrar mobile menu al clickear fuera (pero no si clickeás el burger)
  if (!burger.contains(e.target) && !mobileMenu.contains(e.target)) {
    mobileMenu.classList.remove('show');
  }
});
// link del mobile abre modal carrito
mobileCartLink.addEventListener('click', (ev) => {
  ev.preventDefault();
  openCart();
  mobileMenu.classList.remove('show');
});

// smooth scroll "Ir a la tienda"
function scrollToProducts() {
  const el = document.getElementById('productos');
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
if (shopBtn) shopBtn.addEventListener('click', scrollToProducts);
if (heroShopBtn) heroShopBtn.addEventListener('click', scrollToProducts);

// ====== Añadir al carrito ======
document.querySelectorAll('.add-cart').forEach(button => {
  button.addEventListener('click', (ev) => {
    const productEl = ev.target.closest('.producto');
    if (!productEl) return;

    const title = (productEl.querySelector('.product-title')?.innerText || '').trim();
    const img = productEl.querySelector('img')?.src || '';
    const priceRaw = productEl.dataset.price || productEl.querySelector('.price')?.innerText?.replace(/[^0-9]/g,'') || '0';
    // priceRaw puede venir como string '3200' o '3.200' -> sanear
    const price = Number(String(priceRaw).replace(/\D/g,'')) || 0;

    addToCart({ title, image: img, price });
    openCart(); // pequeño feedback: abre modal para ver producto agregado
  });
});

// función para agregar (sin duplicados)
function addToCart({ title, image, price }) {
  if (!title) return;
  const existing = cart.find(i => i.title === title);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ title, image, price: Number(price), quantity: 1 });
  }
  renderCart();
}

// ====== renderizar carrito ======
function renderCart() {
  // actualizar contador (suma cantidades)
  const totalItems = cart.reduce((s, it) => s + it.quantity, 0);
  cartCount.textContent = totalItems;

  // limpiar lista
  cartItemsEl.innerHTML = '';

  if (cart.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty-msg';
    li.textContent = 'Tu carrito está vacío 🌸';
    cartItemsEl.appendChild(li);
    cartTotalEl.textContent = formatARS(0);
    return;
  }

  // poblar items
  cart.forEach((item, idx) => {
    const li = document.createElement('li');

    li.innerHTML = `
      <img src="${item.image}" alt="${item.title}" class="cart-item-img">
      <div style="display:flex;flex-direction:column;gap:6px;flex:1">
        <div style="display:flex;align-items:center;gap:8px;">
          <div class="cart-item-title">${item.title}</div>
          <div class="cart-item-price">${formatARS(item.price)}</div>
        </div>
        <div style="display:flex;align-items:center;justify-content:flex-start;gap:8px;margin-top:4px;">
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

  // asignar listeners (delegación sería posible, pero este método es claro)
  cartItemsEl.querySelectorAll('.increase').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const i = Number(e.currentTarget.dataset.index);
      cart[i].quantity++;
      renderCart();
    });
  });

  cartItemsEl.querySelectorAll('.decrease').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const i = Number(e.currentTarget.dataset.index);
      if (cart[i].quantity > 1) {
        cart[i].quantity--;
      } else {
        cart.splice(i, 1);
      }
      renderCart();
    });
  });

  cartItemsEl.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const i = Number(e.currentTarget.dataset.index);
      cart.splice(i, 1);
      renderCart();
    });
  });

  // total dinero
  const totalMoney = cart.reduce((s, it) => s + (it.price * it.quantity), 0);
  cartTotalEl.textContent = formatARS(totalMoney);
}

// ====== abrir / cerrar modal carrito ======
function openCart() {
  cartModal.classList.add('show');
  cartModal.setAttribute('aria-hidden', 'false');
}
function closeCart() {
  cartModal.classList.remove('show');
  cartModal.setAttribute('aria-hidden', 'true');
}

cartIcon.addEventListener('click', openCart);
closeCartBtn.addEventListener('click', closeCart);
clearCartBtn.addEventListener('click', () => {
  cart = [];
  renderCart();
  closeCart();
});

// cerrar al clickear fuera del contenido
cartModal.addEventListener('click', (e) => {
  if (e.target === cartModal) closeCart();
});

// checkout (solo feedback por ahora)
checkoutBtn.addEventListener('click', () => {
  if (cart.length === 0) {
    alert('Tu carrito está vacío 🌸');
    return;
  }
  // aquí podrías redirigir al checkout real
  alert('Gracias por tu compra — total: ' + cartTotalEl.textContent);
  // limpiar carrito
  cart = [];
  renderCart();
  closeCart();
});

// init: render vacío
renderCart();

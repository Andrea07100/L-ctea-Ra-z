// Carrito en localStorage - versión mejorada
document.addEventListener('DOMContentLoaded', () => {
  const addButtons = Array.from(document.querySelectorAll('.add-to-cart'));
  const cartButton = document.getElementById('cart-button');
  const cartSidebar = document.getElementById('cart-sidebar');
  const cartOverlay = document.getElementById('cart-overlay');
  const cartItemsContainer = document.querySelector('.cart-items');
  const cartCount = document.getElementById('cart-count');
  const cartTotal = document.getElementById('cart-total');
  const btnClear = document.getElementById('btn-clear');
  const btnCheckout = document.getElementById('btn-checkout');
  const btnCloseCart = document.getElementById('close-cart');

  const STORAGE_KEY = 'cart_lactea';

  function formatPrice(num) {
    return '$' + Number(num).toLocaleString('es-CO');
  }

  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch (e) { cart = []; }

  function saveCart() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    renderCart();
  }

  function openSidebar() {
    if (cartSidebar) cartSidebar.classList.add('open');
    if (cartOverlay) { cartOverlay.classList.remove('hidden'); cartOverlay.classList.add('open'); }
  }
  function closeSidebar() {
    if (cartSidebar) cartSidebar.classList.remove('open');
    if (cartOverlay) { cartOverlay.classList.remove('open'); /* keep element visible with hidden class or remove */ setTimeout(() => cartOverlay && cartOverlay.classList.add('hidden'), 220); }
  }

  function renderCart() {
    if (!cartItemsContainer) return;
    cartItemsContainer.innerHTML = '';
    let total = 0;
    cart.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <div class="meta">
          <strong class="cart-name">${item.name}</strong>
          <div class="cart-size">${item.size || ''}</div>
        </div>
        <div class="cart-right">
          <div class="cart-price">${formatPrice(item.price)}</div>
          <div class="cart-qty">
            <button class="btn-small" data-action="dec" data-idx="${idx}">−</button>
            <span class="qty">${item.qty}</span>
            <button class="btn-small" data-action="inc" data-idx="${idx}">+</button>
            <button class="btn-small" data-action="rem" data-idx="${idx}" title="Eliminar">✕</button>
          </div>
        </div>
      `;
      cartItemsContainer.appendChild(row);
      total += item.price * item.qty;
    });
    if (cartCount) {
      const newCount = cart.reduce((s, i) => s + i.qty, 0);
      cartCount.textContent = newCount;
      // pequeño bump animation
      cartCount.classList.add('bump');
      setTimeout(() => cartCount.classList.remove('bump'), 300);
    }
    if (cartTotal) cartTotal.textContent = formatPrice(total);
    if (cartSidebar) cartSidebar.setAttribute('aria-hidden', cart.length === 0 ? 'true' : 'false');

    // si carrito vacío, cerrar sidebar y overlay
    if (cart.length === 0) { closeSidebar(); }
  }

  function findPhoneFromNav() {
    const contact = document.querySelector('.nav-contact');
    if (!contact) return 'TUNUMERO';
    const href = contact.getAttribute('href') || '';
    const digits = href.replace(/\D/g, '');
    return digits || 'TUNUMERO';
  }

  function showToast(text) {
    const t = document.createElement('div');
    t.className = 'cart-toast';
    t.textContent = text;
    document.body.appendChild(t);
    requestAnimationFrame(() => t.classList.add('visible'));
    setTimeout(() => { t.classList.remove('visible'); setTimeout(() => t.remove(), 250); }, 1200);
  }

  function pulseCart() {
    if (!cartButton) return;
    cartButton.classList.add('pop');
    setTimeout(() => cartButton.classList.remove('pop'), 350);
  }

  function addToCart(name, size, price) {
    price = Number(price) || 0;
    const existing = cart.find(i => i.name === name && i.size === size);
    if (existing) existing.qty += 1;
    else cart.push({ name, size, price, qty: 1 });
    saveCart();
    pulseCart();
    showToast(`${name} ${size ? '(' + size + ')' : ''} agregado`);
  }

  // Attach add-to-cart handlers
  addButtons.forEach(btn => btn.addEventListener('click', () => {
    const name = btn.dataset.name || '';
    const size = btn.dataset.size || '';
    const price = btn.dataset.price || 0;
    addToCart(name, size, price);
    openSidebar();
  }));

  if (cartButton && cartSidebar) {
    cartButton.addEventListener('click', () => {
      if (cartSidebar.classList.contains('open')) closeSidebar(); else openSidebar();
    });
  }

  if (btnCloseCart) {
    btnCloseCart.addEventListener('click', () => closeSidebar());
  }

  if (cartOverlay) {
    cartOverlay.addEventListener('click', () => closeSidebar());
  }

  if (cartItemsContainer) {
    cartItemsContainer.addEventListener('click', (e) => {
      const action = e.target.dataset.action;
      const idx = Number(e.target.dataset.idx);
      if (!action || isNaN(idx)) return;
      if (action === 'inc') {
        cart[idx].qty += 1;
        saveCart();
      } else if (action === 'dec') {
        cart[idx].qty -= 1;
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
        saveCart();
      } else if (action === 'rem') {
        cart.splice(idx, 1);
        saveCart();
      }
    });
  }

  if (btnClear) { btnClear.addEventListener('click', () => { cart = []; saveCart(); }); }

  if (btnCheckout) {
    btnCheckout.addEventListener('click', () => {
      if (cart.length === 0) return alert('Tu carrito está vacío.');
      const phone = findPhoneFromNav();
      let text = 'Hola! Me gustaría hacer el siguiente pedido:%0A';
      cart.forEach(item => {
        text += `- ${item.qty} x ${item.name} ${item.size ? '(' + item.size + ')' : ''} - ${formatPrice(item.price)}%0A`;
      });
      const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
      text += `%0ATotal: ${formatPrice(total)}`;
      const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
      // Abrir en nueva pestaña y mostrar mensaje
      try {
        window.open(url, '_blank');
        showToast('Abriendo WhatsApp...');
      } catch (e) {
        alert('No se pudo abrir WhatsApp desde aquí. Copia el pedido y envíalo manualmente.');
      }
    });
  }

  // cerrar con ESC
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSidebar();
  });

  // initial render
  renderCart();
});

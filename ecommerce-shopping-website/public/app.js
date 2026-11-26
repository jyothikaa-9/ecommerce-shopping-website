const API = "/api";
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const cartPanel = document.getElementById("cartPanel");
const overlay = document.getElementById("overlay");
const cartItemsEl = document.getElementById("cartItems");
let products = [];
let cart = JSON.parse(localStorage.getItem("shopease-cart") || "{}");
let activeCategory = "All";
let toastTimer;

const money = value => "₹" + Number(value).toLocaleString("en-IN");

async function loadProducts() {
  const params = new URLSearchParams({ search: searchInput.value.trim(), category: activeCategory });
  try {
    const response = await fetch(`${API}/products?${params}`);
    if (!response.ok) throw new Error("Could not load products");
    products = await response.json();
    renderProducts();
  } catch (error) {
    productGrid.innerHTML = '<p class="empty-state">Unable to load products. Please start the server and refresh.</p>';
  }
}

function renderProducts() {
  document.getElementById("resultCount").textContent = `${products.length} products`;
  if (!products.length) {
    productGrid.innerHTML = '<p class="empty-state">No products found. Try another search.</p>';
    return;
  }
  productGrid.innerHTML = products.map(p => `
    <article class="product-card">
      <div class="product-visual">${p.emoji}</div>
      <p class="product-category">${p.category}</p>
      <h3>${escapeHTML(p.name)}</h3>
      <p class="product-description">${escapeHTML(p.description)}</p>
      <div class="product-bottom"><span class="price">${money(p.price)}</span>
      <button class="add-button" data-add="${p.id}">+ Add</button></div>
    </article>`).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
}

function saveCart() {
  localStorage.setItem("shopease-cart", JSON.stringify(cart));
  renderCart();
}

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart();
  showToast("Product added to cart");
}

function renderCart() {
  const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
  const count = entries.reduce((sum, [, qty]) => sum + qty, 0);
  document.getElementById("cartCount").textContent = count;
  const subtotal = entries.reduce((sum, [id, qty]) => {
    const product = products.find(p => p.id === Number(id));
    return sum + (product ? product.price * qty : 0);
  }, 0);
  document.getElementById("cartSubtotal").textContent = money(subtotal);

  if (!entries.length) {
    cartItemsEl.innerHTML = '<div class="empty-state">Your cart is empty.<br>Explore our products and add something you love.</div>';
    return;
  }

  cartItemsEl.innerHTML = entries.map(([id, qty]) => {
    const p = products.find(item => item.id === Number(id));
    if (!p) return "";
    return `<div class="cart-row">
      <div class="cart-emoji">${p.emoji}</div>
      <div><div class="cart-name">${escapeHTML(p.name)}</div><div class="cart-price">${money(p.price)} each</div>
        <div class="quantity"><button data-change="${id}" data-delta="-1" aria-label="Decrease quantity">−</button><strong>${qty}</strong><button data-change="${id}" data-delta="1" aria-label="Increase quantity">+</button></div>
      </div>
      <button class="remove-button" data-remove="${id}">Remove</button>
    </div>`;
  }).join("");
}

function changeQuantity(id, delta) {
  cart[id] = (cart[id] || 0) + delta;
  if (cart[id] <= 0) delete cart[id];
  saveCart();
}

function openCart() {
  cartPanel.classList.add("open");
  overlay.classList.add("show");
}
function closeCart() {
  cartPanel.classList.remove("open");
  overlay.classList.remove("show");
}
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

async function generateBill() {
  const items = Object.entries(cart).map(([id, quantity]) => ({ id: Number(id), quantity }));
  if (!items.length) return showToast("Your cart is empty");
  const customerName = prompt("Enter your name for the bill:") || "Guest";
  try {
    const response = await fetch(`${API}/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, customerName })
    });
    const bill = await response.json();
    if (!response.ok) throw new Error(bill.message || "Could not generate bill");
    showBill(bill);
    cart = {};
    saveCart();
    closeCart();
  } catch (error) {
    showToast(error.message);
  }
}

function showBill(bill) {
  const rows = bill.items.map(item => `<tr><td>${escapeHTML(item.name)}</td><td>${item.quantity}</td><td>${money(item.price)}</td><td>${money(item.amount)}</td></tr>`).join("");
  document.getElementById("billContent").innerHTML = `
    <div class="eyebrow">SHOPEASE • PAYMENT SUMMARY</div>
    <h2 class="bill-title" id="billTitle">Your shopping bill</h2>
    <p class="bill-sub">Thank you for shopping with us.</p>
    <div class="bill-meta"><strong>Order ID:</strong> ${escapeHTML(bill.orderId)}<br>
      <strong>Customer:</strong> ${escapeHTML(bill.customerName)}<br>
      <strong>Date:</strong> ${escapeHTML(bill.date)}</div>
    <table class="bill-table"><thead><tr><th>Product</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead><tbody>${rows}</tbody></table>
    <div class="bill-totals"><div><span>Subtotal</span><strong>${money(bill.subtotal)}</strong></div>
      <div><span>Tax (5%)</span><strong>${money(bill.tax)}</strong></div>
      <div class="grand"><span>Total</span><strong>${money(bill.grandTotal)}</strong></div></div>
    <p class="bill-thanks">✓ Bill generated successfully</p>`;
  document.getElementById("billModal").classList.add("show");
}

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});
cartItemsEl.addEventListener("click", event => {
  const change = event.target.closest("[data-change]");
  const remove = event.target.closest("[data-remove]");
  if (change) changeQuantity(change.dataset.change, Number(change.dataset.delta));
  if (remove) { delete cart[remove.dataset.remove]; saveCart(); }
});
searchInput.addEventListener("input", loadProducts);
document.querySelectorAll(".filter").forEach(button => button.addEventListener("click", () => {
  document.querySelector(".filter.active").classList.remove("active");
  button.classList.add("active");
  activeCategory = button.dataset.category;
  loadProducts();
}));
document.getElementById("cartButton").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.getElementById("checkoutButton").addEventListener("click", generateBill);
document.getElementById("closeBill").addEventListener("click", () => document.getElementById("billModal").classList.remove("show"));
document.getElementById("doneButton").addEventListener("click", () => document.getElementById("billModal").classList.remove("show"));
document.getElementById("printBill").addEventListener("click", () => window.print());

loadProducts().then(renderCart);
(function () {
  const STORE = {
    cart: "athithya_mart_cart_v2",
    wishlist: "athithya_mart_wishlist_v2",
    buyer: "athithya_mart_buyer_v2",
    seller: "athithya_mart_seller_v2",
    orders: "athithya_mart_local_orders_v2"
  };

  function safeParse(raw, fallback) {
    try { return JSON.parse(raw); } catch { return fallback; }
  }

  function getStore(key, fallback) {
    return safeParse(localStorage.getItem(key), fallback);
  }

  function setStore(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function updateBadges() {
    const cart = getStore(STORE.cart, {});
    const wishlist = getStore(STORE.wishlist, []);
    const cartCount = Object.values(cart).reduce((n, qty) => n + Number(qty || 0), 0);
    document.querySelectorAll("[data-cart-count]").forEach((el) => el.textContent = String(cartCount));
    document.querySelectorAll("[data-wishlist-count]").forEach((el) => el.textContent = String(wishlist.length));
  }

  function bindNavToggle() {
    const btn = document.getElementById("nav-toggle");
    const nav = document.getElementById("main-nav-inner");
    if (!btn || !nav) return;
    btn.addEventListener("click", () => nav.classList.toggle("open"));
  }

  function bindAuthForms() {
    const buyerLogin = document.getElementById("buyer-login-form");
    if (buyerLogin) {
      buyerLogin.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(buyerLogin);
        const email = String(fd.get("email") || "").trim();
        const name = String(fd.get("name") || "Buyer").trim() || "Buyer";
        if (!email) return alert("Enter email");
        setStore(STORE.buyer, { name, email, role: "buyer" });
        alert("Buyer login successful");
        location.href = "ecom.html";
      });
    }

    const registerForm = document.getElementById("buyer-register-form");
    if (registerForm) {
      registerForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(registerForm);
        const name = String(fd.get("name") || "").trim();
        const email = String(fd.get("email") || "").trim();
        if (!name || !email) return alert("Fill required fields");
        setStore(STORE.buyer, { name, email, role: "buyer" });
        alert("Registration complete");
        location.href = "ecom.html";
      });
    }

    const sellerLogin = document.getElementById("seller-login-form");
    if (sellerLogin) {
      sellerLogin.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(sellerLogin);
        const storeName = String(fd.get("store") || "").trim();
        const email = String(fd.get("email") || "").trim();
        if (!storeName || !email) return alert("Enter store and email");
        setStore(STORE.seller, { storeName, email, role: "seller" });
        alert("Seller login successful");
        location.href = "ecom-seller-dashboard.html";
      });
    }
  }

  function expandCatalog(base) {
    const categoryDefs = [
      "Phones", "Laptops", "Audio", "Gaming", "Wearables", "Home", "Fashion", "Beauty", "Books", "Groceries",
      "Sports", "Toys", "Furniture", "Automotive", "Pet Care", "Baby", "Health", "Office", "Kitchen", "Travel"
    ];
    const brands = ["Athithya", "NovaCore", "PixelWave", "UrbanLeaf", "ZenKart", "Skyline", "Orbit", "CoreNest", "PrimeLux", "Voltix"];

    const list = [];
    const total = 2400;

    for (let i = 0; i < total; i += 1) {
      const seed = base[i % base.length] || {};
      const category = categoryDefs[i % categoryDefs.length];
      const basePrice = Number(seed.price || seed.priceINR || 2999);
      const price = Math.max(899, Math.round(basePrice * (0.75 + ((i % 15) * 0.07))));
      const rating = Number((3.6 + ((i % 14) * 0.1)).toFixed(1));

      list.push({
        id: 100000 + i,
        name: `${seed.name || category + " Product"} ${String(i + 1).padStart(4, "0")}`,
        category,
        brand: brands[i % brands.length],
        price,
        stock: 8 + ((i * 7) % 300),
        sellerId: `SLR-${String((i % 120) + 1).padStart(3, "0")}`,
        rating,
        image: seed.image || "../images/shopping.jpg"
      });
    }

    return list;
  }

  async function loadProducts() {
    try {
      const r = await fetch("products.json");
      if (!r.ok) throw new Error("load fail");
      const base = await r.json();
      return expandCatalog(base.length ? base : [{ name: "Athithya Smart Device", price: 2999 }]);
    } catch {
      return expandCatalog([{ name: "Athithya Smart Device", price: 2999 }]);
    }
  }

  function addToCart(id) {
    const cart = getStore(STORE.cart, {});
    cart[id] = (cart[id] || 0) + 1;
    setStore(STORE.cart, cart);
    updateBadges();
  }

  function addToWishlist(id) {
    const wishlist = getStore(STORE.wishlist, []);
    if (!wishlist.includes(id)) wishlist.push(id);
    setStore(STORE.wishlist, wishlist);
    updateBadges();
  }

  function bindQuickActions() {
    document.addEventListener("click", (e) => {
      const cartId = e.target.getAttribute("data-add-cart");
      const wishId = e.target.getAttribute("data-add-wishlist");
      if (cartId) {
        addToCart(Number(cartId));
        alert("Added to cart");
      }
      if (wishId) {
        addToWishlist(Number(wishId));
        alert("Added to wishlist");
      }
    });
  }

  async function renderWishlistPage() {
    const wrap = document.getElementById("wishlist-list");
    if (!wrap) return;
    const products = await loadProducts();
    const wishlist = getStore(STORE.wishlist, []);
    const items = products.filter((p) => wishlist.includes(p.id));
    wrap.innerHTML = items.length
      ? items.map((p) => `<div class="feature-item"><strong>${p.name}</strong><p class="muted">INR ${p.price.toLocaleString("en-IN")}</p></div>`).join("")
      : "<p>No wishlist items yet.</p>";
  }

  async function renderCheckoutSummary() {
    const wrap = document.getElementById("checkout-summary");
    if (!wrap) return;
    const products = await loadProducts();
    const cart = getStore(STORE.cart, {});
    const entries = Object.entries(cart).map(([id, qty]) => {
      const product = products.find((p) => p.id === Number(id));
      return product ? { product, qty: Number(qty) } : null;
    }).filter(Boolean);

    const subtotal = entries.reduce((sum, e) => sum + e.product.price * e.qty, 0);
    const shipping = subtotal > 5000 || subtotal === 0 ? 0 : 150;
    const tax = subtotal * 0.18;
    const total = subtotal + shipping + tax;

    wrap.innerHTML = `
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>Item</th><th>Qty</th><th>Price</th></tr></thead>
          <tbody>
            ${entries.map((e) => `<tr><td>${e.product.name}</td><td>${e.qty}</td><td>INR ${(e.product.price * e.qty).toLocaleString("en-IN")}</td></tr>`).join("") || "<tr><td colspan='3'>Cart is empty</td></tr>"}
          </tbody>
        </table>
      </div>
      <p><strong>Subtotal:</strong> INR ${subtotal.toLocaleString("en-IN")}</p>
      <p><strong>Shipping:</strong> INR ${shipping.toLocaleString("en-IN")}</p>
      <p><strong>Tax:</strong> INR ${tax.toLocaleString("en-IN")}</p>
      <p><strong>Total:</strong> INR ${total.toLocaleString("en-IN")}</p>
    `;

    const form = document.getElementById("checkout-form");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!entries.length) return alert("Cart is empty");
        const localOrders = getStore(STORE.orders, []);
        const orderId = `AM-${Date.now()}`;
        localOrders.unshift({ orderId, total, status: "Placed", createdAt: new Date().toISOString().slice(0, 10) });
        setStore(STORE.orders, localOrders);
        setStore(STORE.cart, {});
        updateBadges();
        alert(`Order placed: ${orderId}`);
        location.href = "ecom-orders.html";
      });
    }
  }

  async function renderOrdersPage() {
    const tbody = document.getElementById("orders-body");
    if (!tbody) return;
    let serverOrders = [];
    try {
      const r = await fetch("orders.json");
      if (r.ok) serverOrders = await r.json();
    } catch {}
    const localOrders = getStore(STORE.orders, []);
    const all = [...localOrders, ...serverOrders];

    tbody.innerHTML = all.map((o) => `<tr><td>${o.orderId}</td><td>${o.createdAt}</td><td>${o.status}</td><td>INR ${Number(o.total).toLocaleString("en-IN")}</td></tr>`).join("") || "<tr><td colspan='4'>No orders yet</td></tr>";
  }

  function renderSellerProfile() {
    const box = document.getElementById("seller-profile");
    if (!box) return;
    const seller = getStore(STORE.seller, null);
    box.innerHTML = seller
      ? `<p><strong>Store:</strong> ${seller.storeName}</p><p><strong>Email:</strong> ${seller.email}</p><p><strong>Status:</strong> Active Seller</p>`
      : `<p>No seller session. <a href="ecom-seller-login.html">Login as seller</a>.</p>`;
  }

  async function renderSellerProducts() {
    const tbody = document.getElementById("seller-products-body");
    if (!tbody) return;
    const products = await loadProducts();
    tbody.innerHTML = products.map((p) => `<tr><td>${p.id}</td><td>${p.name}</td><td>${p.category}</td><td>INR ${p.price.toLocaleString("en-IN")}</td><td>${p.stock}</td></tr>`).join("");
  }

  async function renderHomeFeatures() {
    const list = document.getElementById("feature-list");
    if (!list) return;
    try {
      const r = await fetch("features.json");
      const features = r.ok ? await r.json() : [];
      list.innerHTML = features.map((f) => `<article class="feature-item">${f}</article>`).join("");
    } catch {
      list.innerHTML = "";
    }
  }
  
  function mountConstructionTape() {
    if (document.querySelector(".site-tape-layer")) return;

    const layer = document.createElement("div");
    layer.className = "site-tape-layer";
    layer.innerHTML = `
      <div class="site-tape tape-a"><span>UNDER CONSTRUCTION</span></div>
      <div class="site-tape tape-b"><span>UNDER CONSTRUCTION</span></div>
      <div class="site-tape tape-c"><span>UNDER CONSTRUCTION</span></div>
    `;

    document.body.appendChild(layer);
    document.body.classList.add("site-construction-mode");
  }
  function initIncompleteGate() {
    const GATE_KEY = "athithya_mart_preview_unlocked";
    const unlocked = sessionStorage.getItem(GATE_KEY) === "1";
    if (unlocked) {
      mountConstructionTape();
      return;
    }

    document.body.classList.add("site-incomplete");

    const overlay = document.createElement("section");
    overlay.className = "site-incomplete-overlay";
    overlay.innerHTML = `
      <div class="site-incomplete-card">
        <p>Athithya Mart Status</p>
        <h2>Website Not Completed Yet</h2>
        <p>This is an in-progress build. You can preview this page, or view other works.</p>
        <div class="overlay-actions">
          <a class="btn primary overlay-work-btn" href="../index.html#work">View Other Works</a>
          <button class="btn overlay-preview-btn" type="button" id="site-preview-btn">View Anyway</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    const btn = document.getElementById("site-preview-btn");
    if (!btn) return;

    btn.addEventListener("click", () => {
      document.body.classList.remove("site-incomplete");
      overlay.remove();
      sessionStorage.setItem(GATE_KEY, "1");
      mountConstructionTape();
    });
  }
  initIncompleteGate();
  bindNavToggle();
  bindAuthForms();
  bindQuickActions();
  updateBadges();
  renderWishlistPage();
  renderCheckoutSummary();
  renderOrdersPage();
  renderSellerProfile();
  renderSellerProducts();
  renderHomeFeatures();
})();








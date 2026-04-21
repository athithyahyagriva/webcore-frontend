(function () {
  const root = document.getElementById("product-list");
  if (!root) return;

  const filterCategory = document.getElementById("filter-category");
  const filterPrice = document.getElementById("filter-price");
  const filterSort = document.getElementById("filter-sort");
  const searchInput = document.getElementById("search-input");
  const activeTags = document.getElementById("active-tags");
  const resultMeta = document.getElementById("result-meta");
  const kpiProducts = document.getElementById("kpi-products");
  const kpiSellers = document.getElementById("kpi-sellers");
  const kpiCategories = document.getElementById("kpi-categories");
  const kpiValue = document.getElementById("kpi-value");
  const categoryGrid = document.getElementById("category-grid");
  const adMarquee = document.getElementById("ad-marquee");
  const loadMoreBtn = document.getElementById("load-more-btn");
  const loader = document.getElementById("page-loader");

  let products = [];
  let visibleCount = 60;

  const CATEGORY_DEFS = [
    ["Phones", "PH"], ["Laptops", "LP"], ["Audio", "AU"], ["Gaming", "GM"], ["Wearables", "WR"],
    ["Home", "HM"], ["Fashion", "FS"], ["Beauty", "BT"], ["Books", "BK"], ["Groceries", "GR"],
    ["Sports", "SP"], ["Toys", "TY"], ["Furniture", "FR"], ["Automotive", "AT"], ["Pet Care", "PC"],
    ["Baby", "BB"], ["Health", "HL"], ["Office", "OF"], ["Kitchen", "KT"], ["Travel", "TR"]
  ];

  const BRAND_POOL = ["Athithya", "NovaCore", "PixelWave", "UrbanLeaf", "ZenKart", "Skyline", "Orbit", "CoreNest", "PrimeLux", "Voltix"];
  const AD_IMAGES = ["../images/shopping.jpg", "../images/hotel.jpg", "../images/it.jpeg", "../images/sigweb.png", "../images/bank.jpg"];

  function stars(rating) {
    const f = Math.round(rating);
    return `${"*".repeat(f)}${".".repeat(5 - f)}`;
  }

  function randomFrom(arr, idx) {
    return arr[idx % arr.length];
  }

  function formatINR(value) {
    return `INR ${Math.round(value).toLocaleString("en-IN")}`;
  }

  function buildLargeCatalog(base) {
    const list = [];
    const total = 2400;

    for (let i = 0; i < total; i += 1) {
      const seed = base[i % base.length] || {};
      const category = CATEGORY_DEFS[i % CATEGORY_DEFS.length][0];
      const brand = randomFrom(BRAND_POOL, i + 3);
      const basePrice = Number(seed.price || seed.priceINR || 2999);
      const price = Math.max(899, Math.round(basePrice * (0.75 + ((i % 15) * 0.07))));
      const rating = Number((3.6 + ((i % 14) * 0.1)).toFixed(1));
      const stock = 8 + ((i * 7) % 300);
      const sellerId = `SLR-${String((i % 120) + 1).padStart(3, "0")}`;
      const image = seed.image || "../images/shopping.jpg";
      const nameCore = seed.name || `${category} Product`;

      list.push({
        id: 100000 + i,
        name: `${nameCore} ${String(i + 1).padStart(4, "0")}`,
        category,
        brand,
        price,
        rating,
        stock,
        sellerId,
        image,
        badge: i % 9 === 0 ? "Mega Deal" : i % 7 === 0 ? "Top Pick" : "Trending",
        createdRank: i
      });
    }

    return list;
  }

  function renderLoader() {
    if (!loader) return;
    window.setTimeout(() => loader.classList.add("hide"), 900);
  }

  function setupRevealAnimations() {
    const nodes = document.querySelectorAll(".reveal");
    if (!nodes.length) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    nodes.forEach((n) => io.observe(n));
  }

  function renderAdMarquee() {
    if (!adMarquee) return;

    const ads = [
      "Lightning Phone Fest", "Laptop Carnival", "Audio Mania", "Home Mega Saver", "Fashion Flash Week",
      "Kitchen Essentials Drive", "Gaming Arena Sale", "Travel Smart Picks"
    ];

    const cards = ads.map((title, idx) => `
      <article class="ad-card">
        <img src="${AD_IMAGES[idx % AD_IMAGES.length]}" alt="${title}" loading="lazy">
        <div class="ad-copy">
          <strong>${title}</strong>
          <small>Temporary ad creative - Limited campaign</small>
          <span class="btn">Explore</span>
        </div>
      </article>
    `).join("");

    adMarquee.innerHTML = `<div class="ad-track">${cards}${cards}</div>`;
  }

  function renderCategoryGrid() {
    if (!categoryGrid) return;

    categoryGrid.innerHTML = CATEGORY_DEFS.map(([name, icon], idx) => `
      <article class="category-card cat-c${(idx % 10) + 1}" data-category-jump="${name}">
        <div class="category-icon">${icon}</div>
        <h3>${name}</h3>
        <p>Explore top ${name.toLowerCase()} collections</p>
      </article>
    `).join("");

    categoryGrid.querySelectorAll("[data-category-jump]").forEach((card) => {
      card.addEventListener("click", () => {
        const cat = card.getAttribute("data-category-jump") || "all";
        if (filterCategory) {
          filterCategory.value = cat;
          render();
          document.getElementById("mega-catalog")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  function renderKPIs() {
    const categories = new Set(products.map((p) => p.category));
    const sellers = new Set(products.map((p) => p.sellerId));
    const value = products.reduce((sum, p) => sum + p.price, 0);

    if (kpiProducts) kpiProducts.textContent = products.length.toLocaleString("en-IN");
    if (kpiSellers) kpiSellers.textContent = sellers.size.toLocaleString("en-IN");
    if (kpiCategories) kpiCategories.textContent = categories.size.toLocaleString("en-IN");
    if (kpiValue) kpiValue.textContent = formatINR(value);
  }

  function filtered() {
    const s = String(searchInput?.value || "").trim().toLowerCase();
    const cat = String(filterCategory?.value || "all");
    const max = Number(filterPrice?.value || 300000);
    const sort = String(filterSort?.value || "featured");

    let list = products.filter((p) => p.price <= max);

    if (cat !== "all") list = list.filter((p) => p.category === cat);
    if (s) {
      list = list.filter((p) =>
        p.name.toLowerCase().includes(s) ||
        p.brand.toLowerCase().includes(s) ||
        p.category.toLowerCase().includes(s)
      );
    }

    if (sort === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sort === "rating-desc") list.sort((a, b) => b.rating - a.rating);
    if (sort === "new") list.sort((a, b) => a.createdRank - b.createdRank);

    return { list, s, cat, max, sort };
  }

  function renderTags(ctx) {
    if (!activeTags) return;
    const tags = [];
    if (ctx.s) tags.push(`Search: ${ctx.s}`);
    if (ctx.cat !== "all") tags.push(`Category: ${ctx.cat}`);
    if (ctx.max < 300000) tags.push(`Max: ${formatINR(ctx.max)}`);
    if (ctx.sort !== "featured") tags.push(`Sort: ${ctx.sort}`);
    activeTags.innerHTML = tags.map((t) => `<span class="tag">${t}</span>`).join("");
  }

  function card(p) {
    const stockClass = p.stock < 20 ? "low" : "ok";
    return `
      <article class="product-card reveal slide-up">
        <img src="${p.image}" alt="${p.name}" loading="lazy" onerror="this.src='../images/shopping.jpg'">
        <div class="product-body">
          <h3 class="product-name">${p.name}</h3>
          <div class="product-meta"><span>${p.brand}</span><span>${stars(p.rating)} ${p.rating}</span></div>
          <div class="price">${formatINR(p.price)}</div>
          <div class="product-meta"><span class="stock ${stockClass}">${p.stock} in stock</span><span>${p.category}</span></div>
          <div class="action-row">
            <button class="btn" data-add-wishlist="${p.id}">Wishlist</button>
            <button class="btn primary" data-add-cart="${p.id}">Add Cart</button>
          </div>
        </div>
      </article>
    `;
  }

  function render() {
    const ctx = filtered();
    const shown = ctx.list.slice(0, visibleCount);
    root.innerHTML = shown.map(card).join("");

    if (resultMeta) {
      resultMeta.textContent = `${shown.length.toLocaleString("en-IN")} shown of ${ctx.list.length.toLocaleString("en-IN")} products`;
    }

    renderTags(ctx);

    if (loadMoreBtn) {
      loadMoreBtn.style.display = shown.length < ctx.list.length ? "inline-flex" : "none";
    }

    setupRevealAnimations();
  }

  function bindFilterEvents() {
    [filterCategory, filterPrice, filterSort, searchInput].forEach((el) => {
      if (!el) return;
      const fn = () => {
        visibleCount = 60;
        render();
      };
      el.addEventListener("input", fn);
      el.addEventListener("change", fn);
    });

    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", () => {
        visibleCount += 80;
        render();
      });
    }
  }

  async function init() {
    let base = [];
    try {
      const r = await fetch("products.json");
      base = r.ok ? await r.json() : [];
    } catch {
      base = [];
    }

    if (!base.length) {
      base = [{ name: "Athithya Smart Device", price: 2999, image: "../images/shopping.jpg" }];
    }

    products = buildLargeCatalog(base);

    if (filterCategory) {
      filterCategory.innerHTML = `<option value="all">All Categories</option>${CATEGORY_DEFS.map(([c]) => `<option value="${c}">${c}</option>`).join("")}`;
    }

    renderAdMarquee();
    renderCategoryGrid();
    renderKPIs();
    bindFilterEvents();
    render();
    setupRevealAnimations();
    renderLoader();
  }

  init();
})();

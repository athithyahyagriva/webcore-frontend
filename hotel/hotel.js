const menuToggle = document.getElementById("menu-toggle");
const mainNav = document.getElementById("main-nav");

const heroStats = document.getElementById("hero-stats");
const roomsGrid = document.getElementById("rooms-grid");
const bookingRoomGrid = document.getElementById("booking-room-grid");
const packageGrid = document.getElementById("package-grid");
const destinationGrid = document.getElementById("destinations-grid");
const bookingHotelGrid = document.getElementById("booking-hotel-grid");
const homeGalleryGrid = document.getElementById("home-gallery-grid");
const menuHotelCards = document.getElementById("menu-hotel-cards");
const roomChoice = document.getElementById("room-choice");
const packageChoice = document.getElementById("package-choice");
const propertyType = document.getElementById("property-type");

const menuFilters = document.getElementById("menu-filters");
const menuGrid = document.getElementById("menu-grid");
const menuHotelFilter = document.getElementById("menu-hotel-filter");
const menuMealFilter = document.getElementById("menu-meal-filter");
const menuCuisineFilter = document.getElementById("menu-cuisine-filter");
const orderLines = document.getElementById("order-lines");
const foodTotal = document.getElementById("food-total");

const faqList = document.getElementById("faq-list");

const bookingForm = document.getElementById("booking-form");
const bookingStatus = document.getElementById("booking-status");
const foodOrderForm = document.getElementById("food-order-form");
const foodStatus = document.getElementById("food-status");

const availabilityForm = document.getElementById("availability-form");
const availabilityStatus = document.getElementById("availability-status");
const availabilityResult = document.getElementById("availability-result");
const availabilityList = document.getElementById("availability-list");

let db = null;
let activeFoodType = "All";
let activeHotelId = "all";
let activeMeal = "All";
let activeCuisine = "All";
const cart = [];

const currency = (value) => `INR ${Number(value || 0).toLocaleString("en-IN")}`;

const setStatus = (el, text, color = "#1e8a5b") => {
  if (!el) return;
  el.textContent = text;
  el.style.color = color;
};

const setDateMins = () => {
  const today = new Date();
  const dateValue = today.toISOString().slice(0, 10);
  document.querySelectorAll('input[type="date"]').forEach((input) => {
    input.min = dateValue;
  });
};

const renderHeroStats = () => {
  if (!heroStats || !db?.kpis?.length) return;
  heroStats.innerHTML = db.kpis.slice(0, 3).map((item) => `
    <article class="stat-card">
      <strong>${item.value}</strong>
      <span>${item.label}</span>
    </article>
  `).join("");
};

const createRoomMarkup = (room) => `
  <article class="room-card">
    <img src="${room.image}" alt="${room.name}" loading="lazy" />
    <div class="room-body">
      <h3 class="room-title">${room.name}</h3>
      <p class="room-price">${currency(room.price)} / night</p>
      <div class="room-meta">
        <span>${room.capacity}</span>
        <span>${room.size}</span>
        <span>${room.view}</span>
      </div>
      <p class="room-amenities">${room.amenities.join(" | ")}</p>
      <p class="room-action"><a href="hotel-booking.html">Book this room</a></p>
    </div>
  </article>
`;

const populateRoomAndPackageSelects = () => {
  if (roomChoice) {
    roomChoice.innerHTML = `<option value="">Select Room</option>${db.rooms
      .map((room) => `<option value="${room.id}">${room.name} - ${currency(room.price)}</option>`)
      .join("")}`;
  }

  if (packageChoice) {
    packageChoice.innerHTML = `<option value="">Select Package</option>${db.packages
      .map((pkg) => `<option value="${pkg.name}">${pkg.name} - ${currency(pkg.price)}</option>`)
      .join("")}`;
  }
};

const renderRooms = () => {
  if (!db?.rooms?.length) return;
  if (roomsGrid) roomsGrid.innerHTML = db.rooms.slice(0, 8).map(createRoomMarkup).join("");
  if (bookingRoomGrid) bookingRoomGrid.innerHTML = db.rooms.map(createRoomMarkup).join("");
  populateRoomAndPackageSelects();
};

const renderPackages = () => {
  if (!packageGrid || !db?.packages?.length) return;
  packageGrid.innerHTML = db.packages.map((pkg) => `
    <article class="destination-card">
      <h3>${pkg.name}</h3>
      <p><strong>${currency(pkg.price)}</strong> | ${pkg.nights}</p>
      <p>${pkg.includes}</p>
      <a href="hotel-booking.html">Book this package</a>
    </article>
  `).join("");
};

const getHotelById = (id) => db?.hotels?.find((hotel) => hotel.id === id);

const renderDestinationCards = () => {
  if (!destinationGrid || !db?.hotels?.length) return;

  destinationGrid.innerHTML = db.hotels.map((hotel) => `
    <a class="destination-card card-link" href="hotel-booking.html?destination=${encodeURIComponent(hotel.id)}">
      <img src="${hotel.image}" alt="${hotel.name}" loading="lazy" />
      <h3>${hotel.name}</h3>
      <p class="destination-location"><strong>Location:</strong> ${hotel.location}</p>
      <p>${hotel.description}</p>
      <span class="card-cta">Book this hotel</span>
    </a>
  `).join("");
};

const renderHomeGallery = () => {
  if (!homeGalleryGrid || !db?.hotels?.length) return;

  homeGalleryGrid.innerHTML = db.hotels.map((hotel) => {
    const preview = (hotel.gallery || []).slice(0, 2).map((img) => `<img src="${img}" alt="${hotel.name} photo" loading="lazy" />`).join("");
    return `
      <a class="destination-card card-link" href="hotel-booking.html?destination=${encodeURIComponent(hotel.id)}">
        <img src="${hotel.image}" alt="${hotel.name}" loading="lazy" />
        <h3>${hotel.name}</h3>
        <p class="destination-location"><strong>${hotel.location}</strong></p>
        <div class="hotel-thumbs">${preview}</div>
        <span class="card-cta">View photos and book</span>
      </a>
    `;
  }).join("");
};

const renderBookingHotels = () => {
  if (!bookingHotelGrid || !db?.hotels?.length) return;

  bookingHotelGrid.innerHTML = db.hotels.map((hotel) => {
    const thumbs = (hotel.gallery || []).slice(0, 3).map((img) => `<img src="${img}" alt="${hotel.name} preview" loading="lazy" />`).join("");
    return `
      <article class="destination-card booking-hotel-card">
        <img src="${hotel.image}" alt="${hotel.name}" loading="lazy" />
        <h3>${hotel.name}</h3>
        <p class="destination-location"><strong>Location:</strong> ${hotel.location}</p>
        <p>${hotel.description}</p>
        <div class="hotel-thumbs">${thumbs}</div>
        <button type="button" class="btn btn-solid" data-pick-hotel="${hotel.id}" data-hotel-name="${hotel.name}">Select & Book</button>
      </article>
    `;
  }).join("");
};

const renderMenuHotelCards = () => {
  if (!menuHotelCards || !db?.hotels?.length) return;

  menuHotelCards.innerHTML = db.hotels.map((hotel) => `
    <button type="button" class="destination-card menu-hotel-pick ${activeHotelId === hotel.id ? "is-selected" : ""}" data-menu-hotel="${hotel.id}">
      <img src="${hotel.image}" alt="${hotel.name}" loading="lazy" />
      <h3>${hotel.name}</h3>
      <p class="destination-location">${hotel.location}</p>
      <span class="card-cta">Show menu</span>
    </button>
  `).join("");
};

const allMeals = () => ["All", ...Array.from(new Set((db?.foodMenu || []).map((item) => item.meal)))];
const allCuisines = () => ["All", ...Array.from(new Set((db?.foodMenu || []).map((item) => item.cuisine)))];

const renderMenuControlOptions = () => {
  if (menuHotelFilter && db?.hotels?.length) {
    menuHotelFilter.innerHTML = `<option value="all">All Hotels</option>${db.hotels.map((hotel) => `<option value="${hotel.id}">${hotel.name}</option>`).join("")}`;
    menuHotelFilter.value = activeHotelId;
  }

  if (menuMealFilter) {
    menuMealFilter.innerHTML = allMeals().map((meal) => `<option value="${meal}">${meal}</option>`).join("");
    menuMealFilter.value = activeMeal;
  }

  if (menuCuisineFilter) {
    menuCuisineFilter.innerHTML = allCuisines().map((cuisine) => `<option value="${cuisine}">${cuisine}</option>`).join("");
    menuCuisineFilter.value = activeCuisine;
  }
};

const baseMenuFiltered = () => (db?.foodMenu || []).filter((item) => {
  const hotelMatch = activeHotelId === "all" || item.hotelIds?.includes(activeHotelId);
  const mealMatch = activeMeal === "All" || item.meal === activeMeal;
  const cuisineMatch = activeCuisine === "All" || item.cuisine === activeCuisine;
  return hotelMatch && mealMatch && cuisineMatch;
});

const renderMenuFilters = () => {
  if (!menuFilters) return;
  const types = ["All", ...Array.from(new Set(baseMenuFiltered().map((item) => item.type)))];
  if (!types.includes(activeFoodType)) activeFoodType = "All";

  menuFilters.innerHTML = types.map((type) => `
    <button type="button" class="filter-btn ${type === activeFoodType ? "is-active" : ""}" data-food-filter="${type}">${type}</button>
  `).join("");
};

const renderMenu = () => {
  if (!menuGrid || !db?.foodMenu?.length) return;

  const selectedHotelName = activeHotelId === "all" ? "All Hotels" : (getHotelById(activeHotelId)?.name || "Selected Hotel");
  const filtered = baseMenuFiltered().filter((item) => activeFoodType === "All" || item.type === activeFoodType);

  if (!filtered.length) {
    menuGrid.innerHTML = `<article class="menu-item menu-item-royal"><p class="menu-item-kicker">No Match</p><h4>No dishes found</h4><p>Try changing hotel, meal slot, cuisine, or type filter.</p><p class="menu-price">Current: ${selectedHotelName}</p></article>`;
    return;
  }

  menuGrid.innerHTML = filtered.map((item) => {
    const hotelNames = (item.hotelIds || []).map((id) => getHotelById(id)?.name).filter(Boolean).slice(0, 2).join(" / ");
    return `
      <article class="menu-item menu-item-royal">
        <div class="menu-item-top">
          <p class="menu-item-kicker">${item.meal}</p>
          <p class="menu-item-cuisine">${item.cuisine}</p>
        </div>
        <h4>${item.title}</h4>
        <div class="menu-tags">
          <span>${item.type}</span>
          <span>${hotelNames || selectedHotelName}</span>
        </div>
        <div class="menu-item-bottom">
          <p class="menu-price">${currency(item.price)}</p>
          <button type="button" class="btn btn-outline" data-add-food="${item.id}">Add to Basket</button>
        </div>
      </article>
    `;
  }).join("");
};

const renderFaq = () => {
  if (!faqList || !db?.faq?.length) return;
  faqList.innerHTML = db.faq.map((entry, index) => `
    <article class="faq-item">
      <button class="faq-toggle" type="button" data-faq-index="${index}" aria-expanded="false">${entry.q}</button>
      <div class="faq-body" hidden>${entry.a}</div>
    </article>
  `).join("");
};

const renderCart = () => {
  if (!orderLines || !foodTotal) return;

  if (!cart.length) {
    orderLines.innerHTML = "<p>No dishes added yet.</p>";
    foodTotal.textContent = currency(0);
    return;
  }

  orderLines.innerHTML = cart.map((item) => `
    <div class="order-row">
      <span>${item.title}</span>
      <span>${currency(item.price)}</span>
    </div>
  `).join("");

  const total = cart.reduce((sum, item) => sum + Number(item.price || 0), 0);
  foodTotal.textContent = currency(total);
};

const refreshMenuExperience = () => {
  renderMenuHotelCards();
  renderMenuControlOptions();
  renderMenuFilters();
  renderMenu();
};

const handleMenuClick = (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  const filterButton = target.closest("[data-food-filter]");
  if (filterButton instanceof HTMLButtonElement) {
    activeFoodType = filterButton.dataset.foodFilter || "All";
    refreshMenuExperience();
    return;
  }

  const pickHotelCard = target.closest("[data-menu-hotel]");
  if (pickHotelCard instanceof HTMLButtonElement) {
    activeHotelId = pickHotelCard.dataset.menuHotel || "all";
    if (menuHotelFilter) menuHotelFilter.value = activeHotelId;
    activeFoodType = "All";
    refreshMenuExperience();
    return;
  }

  const addButton = target.closest("[data-add-food]");
  if (!(addButton instanceof HTMLButtonElement)) return;

  const id = addButton.dataset.addFood;
  if (!id || !db?.foodMenu) return;
  const item = db.foodMenu.find((menuItem) => menuItem.id === id);
  if (!item) return;

  cart.push(item);
  renderCart();
  setStatus(foodStatus, `${item.title} added to basket.`);
};

const handleControlChange = () => {
  if (menuHotelFilter) activeHotelId = menuHotelFilter.value;
  if (menuMealFilter) activeMeal = menuMealFilter.value;
  if (menuCuisineFilter) activeCuisine = menuCuisineFilter.value;
  activeFoodType = "All";
  refreshMenuExperience();
};

const handleHotelPick = (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  const pick = target.closest("[data-pick-hotel]");
  if (!(pick instanceof HTMLButtonElement)) return;

  const destinationValue = pick.dataset.pickHotel;
  const hotelName = pick.dataset.hotelName;

  if (availabilityForm && destinationValue) {
    const destinationField = availabilityForm.elements.namedItem("destination");
    if (destinationField instanceof HTMLSelectElement) {
      destinationField.value = destinationValue;
    }
  }

  if (propertyType && hotelName) {
    propertyType.value = hotelName;
  }

  document.getElementById("availability")?.scrollIntoView({ behavior: "smooth", block: "start" });
  setStatus(availabilityStatus, `${hotelName || "Hotel"} selected. Choose dates and click Check Live Availability.`);
};

const handleFaqToggle = (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;
  if (!target.classList.contains("faq-toggle")) return;

  const body = target.nextElementSibling;
  if (!(body instanceof HTMLElement)) return;

  const expanded = target.getAttribute("aria-expanded") === "true";
  target.setAttribute("aria-expanded", expanded ? "false" : "true");
  body.hidden = expanded;
};

const daysBetween = (checkin, checkout) => {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.max(1, Math.round((checkout.getTime() - checkin.getTime()) / oneDay));
};

const pseudoAvailability = (roomId, checkin, checkout) => {
  const key = `${roomId}-${checkin.toISOString().slice(0, 10)}-${checkout.toISOString().slice(0, 10)}`;
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) % 997;
  }
  return (hash % 9) + 1;
};

const renderAvailabilityList = (checkin, checkout) => {
  if (!availabilityList || !db?.rooms?.length) return;

  const nights = daysBetween(checkin, checkout);
  availabilityList.innerHTML = db.rooms.slice(0, 6).map((room) => {
    const units = pseudoAvailability(room.id, checkin, checkout);
    const total = nights * Number(room.price || 0);
    return `
      <article>
        <h4>${room.name}</h4>
        <p>${units} rooms available | ${nights} night(s) | From ${currency(total)}</p>
      </article>
    `;
  }).join("");
};

const prefillFromQuery = () => {
  const params = new URLSearchParams(window.location.search);
  const destination = params.get("destination");

  if (availabilityForm && destination) {
    const destinationField = availabilityForm.elements.namedItem("destination");
    if (destinationField instanceof HTMLSelectElement) {
      destinationField.value = destination;
    }

    const selectedHotel = db?.hotels?.find((hotel) => hotel.id === destination);
    if (selectedHotel && propertyType) {
      propertyType.value = selectedHotel.name;
    }
  }

  if (!availabilityForm) return;
  ["checkin", "checkout"].forEach((field) => {
    const value = params.get(field);
    if (!value) return;
    const input = availabilityForm.elements.namedItem(field);
    if (input instanceof HTMLInputElement || input instanceof HTMLSelectElement) {
      input.value = value;
    }
  });
};

const wireForms = () => {
  bookingForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    setStatus(bookingStatus, "Booking request submitted. Reservations team will contact you with confirmation shortly.");
    bookingForm.reset();
  });

  foodOrderForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!cart.length) {
      setStatus(foodStatus, "Please add at least one menu item before ordering.", "#c53d2f");
      return;
    }

    setStatus(foodStatus, "Food order confirmed. Kitchen has started your order.");
    cart.length = 0;
    renderCart();
    foodOrderForm.reset();
  });

  availabilityForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!(form instanceof HTMLFormElement)) return;

    const checkinValue = form.elements.namedItem("checkin");
    const checkoutValue = form.elements.namedItem("checkout");
    const roomValue = form.elements.namedItem("room_choice");

    if (!(checkinValue instanceof HTMLInputElement) || !(checkoutValue instanceof HTMLInputElement)) return;

    const checkin = new Date(checkinValue.value);
    const checkout = new Date(checkoutValue.value);

    if (Number.isNaN(checkin.getTime()) || Number.isNaN(checkout.getTime())) {
      setStatus(availabilityStatus, "Please choose valid check-in and check-out dates.", "#c53d2f");
      return;
    }

    if (checkout <= checkin) {
      setStatus(availabilityStatus, "Check-out must be after check-in.", "#c53d2f");
      return;
    }

    const roomId = roomValue instanceof HTMLSelectElement ? roomValue.value : "";
    const room = db?.rooms?.find((item) => item.id === roomId);
    const nights = daysBetween(checkin, checkout);

    if (availabilityResult) {
      availabilityResult.textContent = room
        ? `${room.name} has ${pseudoAvailability(room.id, checkin, checkout)} room(s) available for ${nights} night(s). Estimated starting total: ${currency(room.price * nights)}.`
        : `Multiple room types are available for ${nights} night(s). Choose a room preference to view exact estimates.`;
    }

    renderAvailabilityList(checkin, checkout);
    setStatus(availabilityStatus, "Availability refreshed successfully.");
  });
};

const wireNavigation = () => {
  if (!menuToggle || !mainNav) return;

  menuToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });

  mainNav.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLAnchorElement)) return;
    if (window.innerWidth <= 760) {
      mainNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
};

const init = async () => {
  wireNavigation();
  setDateMins();

  try {
    const response = await fetch("hotel-db.json", { cache: "no-store" });
    if (!response.ok) throw new Error("Failed to load hotel-db.json");

    db = await response.json();
    renderHeroStats();
    renderRooms();
    renderPackages();
    renderDestinationCards();
    renderHomeGallery();
    renderBookingHotels();
    renderMenuControlOptions();
    renderMenuHotelCards();
    renderMenuFilters();
    renderMenu();
    renderFaq();
    renderCart();
    prefillFromQuery();
    wireForms();

    menuFilters?.addEventListener("click", handleMenuClick);
    menuGrid?.addEventListener("click", handleMenuClick);
    menuHotelCards?.addEventListener("click", handleMenuClick);
    menuHotelFilter?.addEventListener("change", handleControlChange);
    menuMealFilter?.addEventListener("change", handleControlChange);
    menuCuisineFilter?.addEventListener("change", handleControlChange);
    bookingHotelGrid?.addEventListener("click", handleHotelPick);
    faqList?.addEventListener("click", handleFaqToggle);
  } catch (_error) {
    setStatus(bookingStatus, "Unable to load hotel data right now. Refresh and try again.", "#c53d2f");
    setStatus(foodStatus, "Unable to load menu data right now.", "#c53d2f");
    setStatus(availabilityStatus, "Unable to load availability data right now.", "#c53d2f");
  }
};

init();


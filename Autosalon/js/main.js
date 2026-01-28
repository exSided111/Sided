// js/main.js
// Общая логика UI + каталог + корзина (без сервера/БД)

const CART_PREFIX = "imperial_motors_cart_"; // Корзина хранится отдельно на каждого пользователя

function getCartKey() {
  const u = (typeof getUser === "function") ? getUser() : null;
  return u ? `${CART_PREFIX}${u.username}` : null;
}

function readCart() {
  const key = getCartKey();
  if (!key) return null;
  const raw = localStorage.getItem(key);
  if (!raw) return [];
  try { return JSON.parse(raw); } catch { return []; }
}

function writeCart(items) {
  const key = getCartKey();
  if (!key) return;
  localStorage.setItem(key, JSON.stringify(items));
}

function ensureAuthOrRedirect(returnTo = "catalog.html") {
  const u = getUser();
  if (u) return true;
  // сохраняем, куда вернуться
  sessionStorage.setItem("imperial_motors_return_to", returnTo);
  window.location.href = "login.html";
  return false;
}

function formatPrice(num) {
  return new Intl.NumberFormat("ru-RU").format(num);
}

function setActiveNav() {
  const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll('.nav__link').forEach(a => {
    const href = (a.getAttribute('href') || '').toLowerCase();
    if (href === path) a.classList.add('is-active');
  });
}

function initBurger() {
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  if (!burger || !nav) return;
  burger.addEventListener("click", () => nav.classList.toggle("is-open"));
}

function initAuthHeader() {
  if (typeof updateAuthUI === "function") updateAuthUI();

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      logout();
      // если пользователь был в корзине — возвращаем в каталог
      if (location.pathname.toLowerCase().endsWith("cart.html")) {
        window.location.href = "catalog.html";
      }
    });
  }
}

function toast(text) {
  // Мини-тост без зависимостей
  const t = document.createElement("div");
  t.textContent = text;
  t.style.position = "fixed";
  t.style.left = "50%";
  t.style.transform = "translateX(-50%)";
  t.style.bottom = "18px";
  t.style.padding = "10px 14px";
  t.style.borderRadius = "14px";
  t.style.border = "1px solid var(--line)";
  t.style.background = "rgba(242, 234, 220, 0.95)";
  t.style.boxShadow = "var(--shadow)";
  t.style.zIndex = "999";
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1800);
}

// ---------------------------
// КАТАЛОГ
// ---------------------------
function initCatalog() {
  const grid = document.getElementById("catalogGrid");
  if (!grid) return; // не каталог

  const q = document.getElementById("q");
  const brandSel = document.getElementById("brand");
  const fuelSel = document.getElementById("fuel");
  const sortSel = document.getElementById("sort");
  const hint = document.getElementById("resultHint");

  // Заполняем бренды
  const brands = Array.from(new Set((window.cars || []).map(c => c.brand))).sort();
  for (const b of brands) {
    const opt = document.createElement("option");
    opt.value = b;
    opt.textContent = b;
    brandSel.appendChild(opt);
  }

  function matches(car) {
    const query = (q.value || "").trim().toLowerCase();
    const brand = brandSel.value;
    const fuel = fuelSel.value;
    const text = `${car.brand} ${car.model} ${car.year}`.toLowerCase();
    if (query && !text.includes(query)) return false;
    if (brand !== "all" && car.brand !== brand) return false;
    if (fuel !== "all" && car.fuel !== fuel) return false;
    return true;
  }

  function sortCars(list) {
    const v = sortSel.value;
    const arr = [...list];
    if (v === "year_desc") arr.sort((a, b) => b.year - a.year);
    if (v === "price_asc") arr.sort((a, b) => a.price - b.price);
    if (v === "price_desc") arr.sort((a, b) => b.price - a.price);
    return arr;
  }

  function render() {
    const filtered = sortCars((window.cars || []).filter(matches));
    hint.textContent = `Найдено: ${filtered.length} авто.`;
    grid.innerHTML = "";

    for (const car of filtered) {
      const card = document.createElement("article");
      card.className = "card";
      card.innerHTML = `
        <div class="card__body">
          <h3 class="card__title">${car.brand} ${car.model}</h3>
          <p class="card__text">Год: <b>${car.year}</b> • Топливо: <b>${car.fuel}</b> • КПП: <b>${car.transmission}</b></p>
          <p class="card__text">Пробег: <b>${formatPrice(car.mileage)} км</b></p>
          <p class="card__text">Цена: <b>${formatPrice(car.price)} ₽</b></p>
          <div class="card__actions">
            <button class="btn btn--ghost btn--small" data-preorder="${car.id}">Предзаказ</button>
            <button class="btn btn--small" data-addcart="${car.id}">В корзину</button>
          </div>
        </div>
      `;
      grid.appendChild(card);
    }

    // обработчики предзаказа
    grid.querySelectorAll("[data-preorder]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!ensureAuthOrRedirect("catalog.html")) return;
        const id = Number(btn.getAttribute("data-preorder"));
        addCarToCart(id);
        toast("Авто добавлено в корзину (предзаказ)");
      });
    });

    grid.querySelectorAll("[data-addcart]").forEach(btn => {
      btn.addEventListener("click", () => {
        if (!ensureAuthOrRedirect("catalog.html")) return;
        const id = Number(btn.getAttribute("data-addcart"));
        addCarToCart(id);
        window.location.href = "cart.html";
      });
    });
  }

  [q, brandSel, fuelSel, sortSel].forEach(el => el.addEventListener("input", render));
  render();
}

function addCarToCart(carId) {
  const cart = readCart();
  if (!cart) return;
  const existing = cart.find(i => i.carId === carId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ carId, qty: 1, createdAt: new Date().toISOString() });
  }
  writeCart(cart);
}

// ---------------------------
// КОРЗИНА
// ---------------------------
function initCart() {
  const wrap = document.getElementById("cartWrap");
  if (!wrap) return;

  if (!ensureAuthOrRedirect("cart.html")) return;

  const listEl = document.getElementById("cartList");
  const totalEl = document.getElementById("cartTotal");
  const emptyEl = document.getElementById("cartEmpty");
  const payBtn = document.getElementById("payBtn");
  const clearBtn = document.getElementById("clearCartBtn");

  function render() {
    const cart = readCart() || [];
    if (!cart.length) {
      emptyEl.classList.remove("hidden");
      listEl.innerHTML = "";
      totalEl.textContent = "0 ₽";
      payBtn.classList.add("hidden");
      clearBtn.classList.add("hidden");
      return;
    }

    emptyEl.classList.add("hidden");
    payBtn.classList.remove("hidden");
    clearBtn.classList.remove("hidden");

    let total = 0;
    listEl.innerHTML = "";
    for (const item of cart) {
      const car = (window.cars || []).find(c => c.id === item.carId);
      if (!car) continue;
      total += car.price * item.qty;

      const row = document.createElement("div");
      row.className = "card";
      row.innerHTML = `
        <div class="card__body">
          <h3 class="card__title">${car.brand} ${car.model}</h3>
          <p class="card__text">${car.year} • ${car.fuel} • ${car.transmission} • ${formatPrice(car.mileage)} км</p>
          <p class="card__text">Цена: <b>${formatPrice(car.price)} ₽</b></p>
          <div class="card__actions">
            <button class="btn btn--ghost btn--small" data-dec="${car.id}">−</button>
            <span class="hint">Кол-во: <b>${item.qty}</b></span>
            <button class="btn btn--ghost btn--small" data-inc="${car.id}">+</button>
            <button class="btn btn--ghost btn--small" data-rm="${car.id}">Удалить</button>
          </div>
        </div>
      `;
      listEl.appendChild(row);
    }
    totalEl.textContent = `${formatPrice(total)} ₽`;

    listEl.querySelectorAll("[data-inc]").forEach(b => b.addEventListener("click", () => {
      addCarToCart(Number(b.getAttribute("data-inc")));
      render();
    }));
    listEl.querySelectorAll("[data-dec]").forEach(b => b.addEventListener("click", () => {
      const id = Number(b.getAttribute("data-dec"));
      const cartNow = readCart() || [];
      const it = cartNow.find(x => x.carId === id);
      if (it) {
        it.qty -= 1;
        if (it.qty <= 0) cartNow.splice(cartNow.indexOf(it), 1);
        writeCart(cartNow);
      }
      render();
    }));
    listEl.querySelectorAll("[data-rm]").forEach(b => b.addEventListener("click", () => {
      const id = Number(b.getAttribute("data-rm"));
      const cartNow = (readCart() || []).filter(x => x.carId !== id);
      writeCart(cartNow);
      render();
    }));
  }

  clearBtn.addEventListener("click", () => {
    writeCart([]);
    render();
  });

  payBtn.addEventListener("click", () => {
    window.location.href = "payment.html";
  });

  render();
}

// ---------------------------
// ОПЛАТА (демо)
// ---------------------------
function initPayment() {
  const form = document.getElementById("payForm");
  if (!form) return;
  if (!ensureAuthOrRedirect("payment.html")) return;

  const hint = document.getElementById("payHint");
  const totalEl = document.getElementById("payTotal");

  const cart = readCart() || [];
  let total = 0;
  for (const item of cart) {
    const car = (window.cars || []).find(c => c.id === item.carId);
    if (car) total += car.price * item.qty;
  }
  totalEl.textContent = `${formatPrice(total)} ₽`;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!cart.length) {
      hint.textContent = "Корзина пуста.";
      return;
    }
    // Демо-оплата: просто очищаем корзину
    writeCart([]);
    hint.textContent = "Оплата принята. Спасибо!";
    setTimeout(() => (window.location.href = "catalog.html"), 900);
  });
}

// ---------------------------
// ГЛОБАЛЬНЫЙ INIT
// ---------------------------
document.addEventListener("DOMContentLoaded", () => {
  initBurger();
  initAuthHeader();
  setActiveNav();
  initCatalog();
  initCart();
  initPayment();
});


const products = PRODUCTS;

const COLOR_CLASS = {
  White: "white",
  Black: "black",
  Blue: "blue",
  Red: "red",
  Lilac: "lilac",
  Lavender: "lilac",
  Pink: "pink",
  Cream: "cream",
  "Baby Blue": "baby-blue"
};

let cart = JSON.parse(localStorage.getItem("dc_cart") || "[]");
let selectedColors = {};
let currentOrder = null;
let galleryIndexes = {};

// Shared stock comes from Supabase.
let stock = {};
let stockLoaded = false;
let stockLoadFailed = false;

const db = window.DC_SUPABASE;

function stockKey(id, color) {
  return `${id}|${color}`;
}

function available(id, color) {
  if (!stockLoaded) return 0;
  return Number(stock[stockKey(id, color)] ?? 0);
}

/* SUPABASE STOCK */

async function loadSharedStock(showError = true) {
  if (!db) {
    stockLoadFailed = true;

    console.error(
      "Supabase is not initialized. Check index.html and store-config.js."
    );

    renderProducts();

    if (showError) {
      toast("Database connection is unavailable. Please refresh the page.");
    }

    return false;
  }

  const { data, error } = await db
    .from("product_stock")
    .select("product_id, color, quantity");

  if (error) {
    stockLoadFailed = true;

    console.error("Could not load shared stock:", error);

    renderProducts();

    if (showError) {
      toast("Could not load stock. Please refresh the page.");
    }

    return false;
  }

  const updatedStock = {};

  (data || []).forEach(row => {
    updatedStock[stockKey(row.product_id, row.color)] =
      Number(row.quantity);
  });

  stock = updatedStock;
  stockLoaded = true;
  stockLoadFailed = false;

  renderProducts();

  if (!$("cart-view").classList.contains("hidden")) {
    renderCart();
  }

  return true;
}

function listenForStockChanges() {
  if (!db) return;

  db.channel("daisyclassy-stock-updates")
    .on("postgres_changes", {
      event: "*",
      schema: "public",
      table: "product_stock"
    }, () => {
      loadSharedStock(false);
    })
    .subscribe();
}

/* GENERAL SETTINGS */

const $ = id => document.getElementById(id);

const money = n => new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: STORE_CONFIG.currency
}).format(n);

function save() {
  // Only the customer's cart is stored in this browser.
  // Orders and stock are stored centrally in Supabase.
  localStorage.setItem("dc_cart", JSON.stringify(cart));
}

function toast(message) {
  const t = $("toast");

  if (!t) return;

  t.textContent = message;
  t.classList.add("show");

  setTimeout(() => {
    t.classList.remove("show");
  }, 2200);
}

/* NAVIGATION */

function setView(view) {
  ["shop", "cart", "checkout", "payment", "success", "orders"]
    .forEach(v => {
      $(v + "-view").classList.toggle("hidden", v !== view);
    });

  $("hero").classList.toggle("hidden", view !== "shop");

  document.querySelectorAll(".nav-button").forEach(b => {
    b.classList.toggle(
      "active",
      b.dataset.view === view ||
      (
        (view === "checkout" || view === "payment" || view === "success") &&
        b.dataset.view === "cart"
      )
    );
  });

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

  if (view === "cart") {
    renderCart();
  }
}

document.querySelectorAll(".nav-button").forEach(b => {
  b.addEventListener("click", () => {
    setView(b.dataset.view);
  });
});

$("explore-button").onclick = () => {
  document.getElementById("shop-view").scrollIntoView({
    behavior: "smooth"
  });
};

$("mobile-menu").onclick = () => {
  document.querySelector(".main-nav").classList.toggle("menu-open");
};

$("year").textContent = new Date().getFullYear();

/* PRODUCT PHOTO GALLERY */

function changeGalleryPhoto(id, direction) {
  const product = products.find(p => p.id === id);

  if (!product) return;

  const photos = product.images && product.images.length
    ? product.images
    : [product.image];

  if (photos.length <= 1) return;

  const current = galleryIndexes[id] || 0;

  galleryIndexes[id] =
    (current + direction + photos.length) % photos.length;

  renderProducts();
}

function renderProducts() {
  const term = $("product-search").value.toLowerCase();

  $("product-grid").innerHTML = products
    .filter(p => p.name.toLowerCase().includes(term))
    .map(p => {
      const selected = selectedColors[p.id] || p.colors[0];

      const photos = p.images && p.images.length
        ? p.images
        : [p.image];

      const photoIndex = Math.min(
        galleryIndexes[p.id] || 0,
        photos.length - 1
      );

      galleryIndexes[p.id] = photoIndex;

      const quantity = available(p.id, selected);

      let buttonText = "LOADING...";
      let stockText = "Loading stock...";
      let buttonDisabled = true;

      if (stockLoaded) {
        if (quantity > 0) {
          buttonText = "ADD +";
          stockText = `${quantity} available`;
          buttonDisabled = false;
        } else {
          buttonText = "SOLD OUT";
          stockText = "Out of stock";
        }
      } else if (stockLoadFailed) {
        buttonText = "UNAVAILABLE";
        stockText = "Stock could not be loaded";
      }

      return `
        <article class="product-card">

          <div class="product-art ${COLOR_CLASS[selected] || ""}">

            <div class="product-gallery" data-gallery="${p.id}">

              <img
                class="product-photo"
                src="${photos[photoIndex]}"
                alt="${p.name} photo ${photoIndex + 1}"
                draggable="false"
                onerror="this.style.opacity='0'"
              >

              <b class="gallery-label">
                ${p.id} · ${selected}
              </b>

              ${photos.length > 1 ? `
                <button
                  type="button"
                  class="gallery-arrow gallery-prev"
                  data-gallery-prev="${p.id}"
                  aria-label="Previous photo"
                >&#10094;</button>

                <button
                  type="button"
                  class="gallery-arrow gallery-next"
                  data-gallery-next="${p.id}"
                  aria-label="Next photo"
                >&#10095;</button>

                <div class="gallery-dots">
                  ${photos.map((photo, i) => `
                    <button
                      type="button"
                      class="gallery-dot ${i === photoIndex ? "active" : ""}"
                      data-gallery-dot="${p.id}"
                      data-photo-index="${i}"
                      aria-label="Show photo ${i + 1}"
                    ></button>
                  `).join("")}
                </div>
              ` : ""}

            </div>
          </div>

          <div class="product-info">

            <h3>${p.name}</h3>

            <p>${p.description}</p>

            <div class="color-options">
              ${p.colors.map(c => `
                <button
                  type="button"
                  class="color-dot ${COLOR_CLASS[c] || ""} ${c === selected ? "selected" : ""}"
                  aria-label="${c}"
                  title="${c}"
                  data-product="${p.id}"
                  data-color="${c}"
                ></button>
              `).join("")}
            </div>

            <div class="product-bottom">

              <div class="sale-price">
                <span class="discount-badge">20% OFF</span>
                <strong>${money(p.price)}</strong>
                <del>${money(p.oldPrice)}</del>
              </div>

              <button
                type="button"
                class="add-button"
                data-add="${p.id}"
                data-color="${selected}"
                ${buttonDisabled ? "disabled" : ""}
              >
                ${buttonText}
              </button>

            </div>

            <p class="stock-note">${stockText}</p>

          </div>
        </article>
      `;
    }).join("");

  // Select product colour
  document.querySelectorAll("[data-product]").forEach(b => {
    b.onclick = () => {
      selectedColors[b.dataset.product] = b.dataset.color;
      renderProducts();
    };
  });

  // Add product to cart
  document.querySelectorAll("[data-add]").forEach(b => {
    b.onclick = () => {
      addToCart(b.dataset.add, b.dataset.color);
    };
  });

  // Previous photo
  document.querySelectorAll("[data-gallery-prev]").forEach(b => {
    b.onclick = () => {
      changeGalleryPhoto(b.dataset.galleryPrev, -1);
    };
  });

  // Next photo
  document.querySelectorAll("[data-gallery-next]").forEach(b => {
    b.onclick = () => {
      changeGalleryPhoto(b.dataset.galleryNext, 1);
    };
  });

  // Photo dots
  document.querySelectorAll("[data-gallery-dot]").forEach(b => {
    b.onclick = () => {
      galleryIndexes[b.dataset.galleryDot] =
        Number(b.dataset.photoIndex);

      renderProducts();
    };
  });

  // Swipe on phones and drag on computers
  document.querySelectorAll(".product-gallery").forEach(gallery => {
    let startX = 0;
    let startY = 0;
    let dragging = false;

    gallery.addEventListener("pointerdown", e => {
      if (e.target.closest("button")) return;
      if (e.pointerType === "mouse" && e.button !== 0) return;

      startX = e.clientX;
      startY = e.clientY;
      dragging = true;

      gallery.classList.add("dragging");
      gallery.setPointerCapture(e.pointerId);
    });

    gallery.addEventListener("pointerup", e => {
      if (!dragging) return;

      const differenceX = startX - e.clientX;
      const differenceY = startY - e.clientY;

      dragging = false;
      gallery.classList.remove("dragging");

      if (
        Math.abs(differenceX) > 40 &&
        Math.abs(differenceX) > Math.abs(differenceY)
      ) {
        changeGalleryPhoto(
          gallery.dataset.gallery,
          differenceX > 0 ? 1 : -1
        );
      }
    });

    gallery.addEventListener("pointercancel", () => {
      dragging = false;
      gallery.classList.remove("dragging");
    });
  });
}

/* SHOPPING CART */

function addToCart(id, color) {
  if (!stockLoaded) {
    toast("Please wait. Stock is still loading.");
    return;
  }

  const found = cart.find(x => x.id === id && x.color === color);
  const wanted = (found?.qty || 0) + 1;

  if (wanted > available(id, color)) {
    toast("Sorry, this color is out of stock or has insufficient quantity.");
    return;
  }

  if (found) {
    found.qty++;
  } else {
    cart.push({
      id,
      color,
      qty: 1
    });
  }

  save();
  updateCount();

  toast(`${id}-${color} added to cart`);
}

function updateCount() {
  $("cart-count").textContent =
    cart.reduce((s, x) => s + x.qty, 0);
}

function total() {
  return cart.reduce(
    (s, x) => (
      s + (products.find(p => p.id === x.id)?.price || 0) * x.qty
    ),
    0
  );
}

function renderCart() {
  if (!cart.length) {
    $("cart-content").innerHTML = `
      <div class="empty-state">
        <h3>Your cart is waiting</h3>

        <p class="muted">
          Find something you love in our collection.
        </p>

        <button class="primary-button" onclick="setView('shop')">
          Shop collection →
        </button>
      </div>`;

    return;
  }

  $("cart-content").innerHTML = `
    ${cart.map((x, i) => `
      <div class="cart-row">

        <div class="cart-thumb">${x.id}</div>

        <div>
          <h3>${products.find(p => p.id === x.id).name}</h3>
          <p>
            ${x.color} · ${money(products.find(p => p.id === x.id).price)}
          </p>
        </div>

        <div class="quantity">
          <button data-qty="${i}" data-change="-1">−</button>
          <span>${x.qty}</span>
          <button data-qty="${i}" data-change="1">+</button>
        </div>

        <button class="remove-button" data-remove="${i}">
          Remove
        </button>

      </div>
    `).join("")}

    <div class="summary-line delivery-line">
      <span>Delivery</span>
      <strong>Free delivery</strong>
    </div>

    <div class="cart-total">
      <span>Total</span>
      <strong>${money(total())}</strong>
    </div>

    <div class="cart-actions">
      <button class="text-button" onclick="setView('shop')">
        Continue shopping
      </button>

      <button class="primary-button" id="checkout-button">
        Continue to checkout →
      </button>
    </div>`;

  document.querySelectorAll("[data-qty]").forEach(b => {
    b.onclick = () => {
      if (!stockLoaded) {
        toast("Please wait. Stock is still loading.");
        return;
      }

      const i = Number(b.dataset.qty);
      const next = cart[i].qty + Number(b.dataset.change);

      if (next > available(cart[i].id, cart[i].color)) {
        toast("Not enough stock available.");
        return;
      }

      cart[i].qty = next;

      if (cart[i].qty <= 0) {
        cart.splice(i, 1);
      }

      save();
      updateCount();
      renderCart();
    };
  });

  document.querySelectorAll("[data-remove]").forEach(b => {
    b.onclick = () => {
      cart.splice(Number(b.dataset.remove), 1);

      save();
      updateCount();
      renderCart();
    };
  });

  $("checkout-button").onclick = () => {
    if (!cart.length) return;

    if (!stockLoaded) {
      toast("Please wait. Stock is still loading.");
      return;
    }

    const unavailable = cart.find(
      x => x.qty > available(x.id, x.color)
    );

    if (unavailable) {
      toast(
        `Only ${available(unavailable.id, unavailable.color)} left for ${unavailable.id} ${unavailable.color}.`
      );

      renderCart();
      return;
    }

    $("checkout-summary").innerHTML = summaryHTML();

    setView("checkout");
  };
}

function summaryHTML() {
  return `
    <h3>Order summary</h3>

    ${cart.map(x => `
      <div class="summary-line">
        <span>
          ${products.find(p => p.id === x.id).name} · ${x.color} × ${x.qty}
        </span>

        <strong>
          ${money(products.find(p => p.id === x.id).price * x.qty)}
        </strong>
      </div>
    `).join("")}

    <div class="summary-line delivery-line">
      <span>Delivery</span>
      <strong>Free delivery</strong>
    </div>

    <div class="summary-line summary-total">
      <span>Total</span>
      <strong>${money(total())}</strong>
    </div>`;
}

/* CHECKOUT */

$("checkout-form").onsubmit = e => {
  e.preventDefault();

  if (!cart.length) {
    setView("shop");
    return;
  }

  const f = new FormData(e.target);

  currentOrder = {
    number: "DC-" + Date.now().toString().slice(-8) +
      Math.floor(100 + Math.random() * 900),

    name: f.get("name"),
    phone: f.get("phone"),
    address: f.get("address"),
    note: f.get("note"),

    items: cart.map(x => ({ ...x })),

    total: total(),

    status: "Awaiting payment verification",
    paymentStatus: "Proof not submitted",

    createdAt: new Date().toISOString()
  };

  $("payment-total").textContent =
    "Amount to pay: " + money(currentOrder.total);

  setView("payment");
};

/* TELEGRAM NOTIFICATION */

async function sendTelegramOrderNotification(order) {
  const endpoint = STORE_CONFIG.telegramWorkerUrl;

  if (!endpoint) {
    console.warn(
      "Telegram notification is not configured. Add the Cloudflare Worker URL to store-config.js."
    );

    return {
      sent: false,
      skipped: true
    };
  }

  const payload = {
    orderNumber: order.number,
    name: order.name,
    phone: order.phone,
    address: order.address,
    note: order.note || "",
    total: order.total,
    currency: STORE_CONFIG.currency,
    paymentReference: order.reference || "",

    items: order.items.map(item => ({
      product:
        products.find(p => p.id === item.id)?.name ||
        ("Product " + item.id),

      productId: item.id,
      color: item.color,
      quantity: item.qty
    }))
  };

  const response = await fetch(endpoint, {
    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const details = await response.text().catch(() => "");

    throw new Error(
      "Telegram Worker returned " +
      response.status +
      (details ? ": " + details : "")
    );
  }

  return response.json().catch(() => ({
    sent: true
  }));
}

/* PAYMENT FORM — SAVE ORDER TO SUPABASE */

$("payment-form").onsubmit = async e => {
  e.preventDefault();

  if (!currentOrder) return;

  if (!db) {
    toast("Database connection is unavailable. Please refresh and try again.");
    return;
  }

  const submitButton =
    e.submitter || e.target.querySelector('button[type="submit"]');

  const originalButtonText = submitButton
    ? submitButton.innerHTML
    : "";

  if (submitButton) {
    submitButton.disabled = true;
    submitButton.textContent = "Submitting order...";
  }

  try {
    const f = new FormData(e.target);

    currentOrder.reference = f.get("reference") || "";
    currentOrder.receiptName = f.get("receipt")?.name || "";

    currentOrder.paymentStatus = "Awaiting admin verification";

    const orderPayload = {
      order_number: currentOrder.number,
      customer_name: currentOrder.name,
      phone: currentOrder.phone,
      address: currentOrder.address,
      note: currentOrder.note || "",

      items: currentOrder.items.map(item => ({
        id: item.id,
        color: item.color,
        qty: item.qty
      })),

      total: currentOrder.total,
      payment_reference: currentOrder.reference,
      receipt_name: currentOrder.receiptName
    };

    // Supabase saves the order and deducts stock in one transaction.
    const { data, error } = await db.rpc("place_customer_order", {
      p_order: orderPayload
    });

    if (error) {
      console.error("Supabase order submission failed:", error);

      if (
        error.message &&
        error.message.toLowerCase().includes("not enough stock")
      ) {
        await loadSharedStock(false);

        toast(
          "Some items are no longer available in that quantity. Your cart has not been submitted."
        );
      } else {
        toast("We could not submit your order. Please try again.");
      }

      return;
    }

    currentOrder.id = data?.id || null;

    currentOrder.status =
      data?.status || "Awaiting payment verification";

    currentOrder.paymentStatus =
      data?.payment_status || "Awaiting admin verification";

    currentOrder.createdAt =
      data?.created_at || new Date().toISOString();

    currentOrder.stockDeducted = true;

    cart = [];

    save();
    updateCount();

    await loadSharedStock(false);

    let telegramSent = false;

    try {
      const result =
        await sendTelegramOrderNotification(currentOrder);

      telegramSent = !!result.sent;

    } catch (error) {
      console.error(
        "Could not send DaisyClassy Telegram notification:",
        error
      );
    }

    $("success-number").textContent = currentOrder.number;

    setView("success");

    if (telegramSent) {
      toast("Order received and Telegram notification sent!");
    } else {
      toast("Order received! Telegram notification could not be sent.");
    }

  } catch (error) {
    console.error("Order submission error:", error);

    toast(
      "Something went wrong while submitting your order. Please try again."
    );

  } finally {
    if (submitButton) {
      submitButton.disabled = false;
      submitButton.innerHTML = originalButtonText;
    }
  }
};

$("back-to-checkout").onclick = () => {
  setView("checkout");
};

$("track-new-order").onclick = () => {
  setView("orders");

  $("track-form").elements.orderNumber.value =
    currentOrder.number;

  $("track-form").elements.phone.value =
    currentOrder.phone;

  $("track-form").requestSubmit();
};

$("continue-shopping").onclick = () => {
  setView("shop");
};

/* ORDER TRACKING — READ FROM SUPABASE */

$("track-form").onsubmit = async e => {
  e.preventDefault();

  const f = new FormData(e.target);

  const num = f.get("orderNumber").trim().toUpperCase();
  const phone = f.get("phone").trim();

  if (!db) {
    toast("Order tracking is temporarily unavailable.");
    return;
  }

  $("tracking-result").innerHTML = `
    <div class="panel tracking-card">
      <p class="muted">Looking up your order...</p>
    </div>`;

  const { data: order, error } = await db.rpc(
    "track_customer_order",
    {
      p_order_number: num,
      p_phone: phone
    }
  );

  if (error) {
    console.error("Order tracking failed:", error);

    $("tracking-result").innerHTML = `
      <div class="panel tracking-card">
        <strong>We couldn't check your order right now.</strong>
        <p class="muted">Please try again in a moment.</p>
      </div>`;

    return;
  }

  if (!order) {
    $("tracking-result").innerHTML = `
      <div class="panel tracking-card">
        <strong>We couldn't find that order.</strong>
        <p class="muted">
          Check your order number and phone number.
        </p>
      </div>`;

    return;
  }

  const steps = [
    "Order placed",
    "Payment confirmed",
    "Preparing your clothes",
    "Shipped",
    "Delivered"
  ];

  const done =
    order.status === "Delivered" ? 5 :
      order.status === "Shipped" ? 4 :
        order.status === "Preparing your clothes" ? 3 :
          order.paymentStatus === "Paid" ? 2 : 1;

  $("tracking-result").innerHTML = `
    <div class="panel tracking-card">

      <p class="eyebrow">ORDER ${order.number}</p>

      <h3>${order.name}</h3>

      <p class="muted">
        Total: ${money(order.total)}
      </p>

      <span class="status-pill">
        ${order.status}
      </span>

      <div class="status-steps">
        ${steps.map((step, i) => `
          <div class="status-step ${i < done ? "done" : ""}">
            ${step}
          </div>
        `).join("")}
      </div>

      <p class="small muted">
        Payment: ${order.paymentStatus}
      </p>

    </div>`;
};

/* SEARCH AND FILTER */

$("product-search").oninput = renderProducts;
$("color-filter").onchange = renderProducts;

/* BANK AND PAYMENT SETTINGS */

$("payment-bank-name").textContent =
  STORE_CONFIG.bankName.toUpperCase();

$("payment-account-name").textContent =
  STORE_CONFIG.accountName;

$("payment-account-number").textContent =
  STORE_CONFIG.accountNumber;

const qr = $("payment-qr");

qr.src = STORE_CONFIG.paymentQrImage;

qr.onload = () => {
  qr.classList.remove("hidden");
  $("qr-fallback").classList.add("hidden");
};

qr.onerror = () => {
  qr.classList.add("hidden");
  $("qr-fallback").classList.remove("hidden");
};

/* START WEBSITE */

updateCount();

// Show products immediately, before Supabase finishes loading.
renderProducts();

// Load shared stock from Supabase.
loadSharedStock().then(loaded => {
  if (loaded) {
    listenForStockChanges();
  }
});

/* WELCOME SCREEN */

const shopNowButton =
  document.getElementById("shop-now-button");

if (shopNowButton) {
  shopNowButton.addEventListener("click", () => {
    document.getElementById("welcome-screen")
      .classList.add("hidden");

    document.querySelectorAll(".store-content")
      .forEach(element => {
        element.classList.remove("hidden");
      });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}

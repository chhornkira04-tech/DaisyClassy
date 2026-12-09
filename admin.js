
const $ = id => document.getElementById(id);

let orders = JSON.parse(localStorage.getItem("dc_orders") || "[]");

const products = PRODUCTS;
const STOCK_KEY = "dc_stock";

function loadStock() {
    const saved = JSON.parse(localStorage.getItem(STOCK_KEY) || "null");
    const data = saved && typeof saved === "object" ? saved : {};

    products.forEach(p => {
        p.colors.forEach(color => {
            const key = `${p.id}|${color}`;

            if (!Number.isInteger(data[key]) || data[key] < 0) {
                data[key] = 10;
            }
        });
    });

    localStorage.setItem(STOCK_KEY, JSON.stringify(data));
    return data;
}

let stock = loadStock();

const stockKey = (id, color) => `${id}|${color}`;

const getStock = (id, color) =>
    Number(stock[stockKey(id, color)] || 0);

function saveStock() {
    localStorage.setItem(STOCK_KEY, JSON.stringify(stock));
}

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));
}

function money(n) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: STORE_CONFIG.currency
    }).format(n);
}

function restoreOrderStock(order) {
    if (!order.stockDeducted || order.stockRestored) return;

    order.items.forEach(item => {
        const key = stockKey(item.id, item.color);
        stock[key] = getStock(item.id, item.color) + item.qty;
    });

    order.stockRestored = true;
    saveStock();
}

// START NEW MONTH
function startNewMonth() {
    const confirmed = confirm(
        "Start a new month?\n\n" +
        "All current orders and monthly money will be cleared.\n" +
        "Your product stock will NOT change."
    );

    if (!confirmed) return;

    // Clear customer orders
    localStorage.setItem("dc_orders", "[]");

    // Clear any previously saved money total
    localStorage.setItem("dc_saved_total", "0");
    localStorage.setItem("dc_saved_money", "0");

    orders = [];

    // Update dashboard
    render();

    alert(
        "New month started!\n\n" +
        "Orders: 0\n" +
        "Waiting orders: 0\n" +
        "Total money: 0\n" +
        "Product stock: unchanged"
    );
}

// Make function available to the HTML button
window.startNewMonth = startNewMonth;

// LOGIN
$("login-form").onsubmit = e => {
    e.preventDefault();

    const f = new FormData(e.target);

    if (
        f.get("username") === "admin" &&
        f.get("password") === "daisy123"
    ) {
        $("login-screen").classList.add("hidden");
        $("dashboard").classList.remove("hidden");
        render();
    } else {
        alert("Incorrect demo login details.");
    }
};

$("logout").onclick = () => {
    $("dashboard").classList.add("hidden");
    $("login-screen").classList.remove("hidden");
};

$("refresh").onclick = render;

$("refresh-stock").onclick = () => {
    stock = loadStock();
    renderStock();
};

// STOCK TABLE
function renderStock() {
    stock = loadStock();

    $("stock-table").innerHTML = products.flatMap(p =>
        p.colors.map(color => {
            const qty = getStock(p.id, color);
            const low = qty <= 3;

            return `
                <tr>
                    <td>
                        <strong>${escapeHtml(p.name)}</strong><br>
                        <span class="muted small">Product ${p.id}</span>
                    </td>
                    <td>${escapeHtml(color)}</td>
                    <td>
                        <strong class="stock-number ${low ? "stock-low" : ""}">
                            ${qty}
                        </strong>
                        ${qty === 0
                    ? '<span class="stock-state">Out of stock</span>'
                    : low
                        ? '<span class="stock-state">Low stock</span>'
                        : ''
                }
                    </td>
                    <td>
                        <input
                            class="stock-input"
                            type="number"
                            min="0"
                            step="1"
                            value="${qty}"
                            data-stock-input="${p.id}"
                            data-color="${color}"
                        >
                    </td>
                    <td>
                        <div class="stock-actions">
                            <button
                                type="button"
                                class="stock-adjust"
                                data-stock-minus="${p.id}"
                                data-color="${color}"
                            >−</button>

                            <button
                                type="button"
                                class="stock-adjust"
                                data-stock-plus="${p.id}"
                                data-color="${color}"
                            >+</button>

                            <button
                                type="button"
                                class="stock-save"
                                data-stock-save="${p.id}"
                                data-color="${color}"
                            >Save</button>
                        </div>
                    </td>
                </tr>
            `;
        })
    ).join("");

    document.querySelectorAll("[data-stock-plus]").forEach(b => {
        b.onclick = () =>
            adjustStock(b.dataset.stockPlus, b.dataset.color, 1);
    });

    document.querySelectorAll("[data-stock-minus]").forEach(b => {
        b.onclick = () =>
            adjustStock(b.dataset.stockMinus, b.dataset.color, -1);
    });

    document.querySelectorAll("[data-stock-save]").forEach(b => {
        b.onclick = () => {
            const input = document.querySelector(
                `[data-stock-input="${b.dataset.stockSave}"][data-color="${b.dataset.color}"]`
            );

            const value = Number(input.value);

            if (!Number.isInteger(value) || value < 0) {
                alert("Enter a whole number of 0 or more.");
                return;
            }

            stock[stockKey(b.dataset.stockSave, b.dataset.color)] = value;

            saveStock();
            renderStock();
        };
    });
}

function adjustStock(id, color, amount) {
    const next = getStock(id, color) + amount;

    if (next < 0) {
        alert("Stock cannot be lower than zero.");
        return;
    }

    stock[stockKey(id, color)] = next;

    saveStock();
    renderStock();
}

// DASHBOARD
function render() {
    orders = JSON.parse(localStorage.getItem("dc_orders") || "[]");

    const currentPaidMoney = orders
        .filter(o => o.paymentStatus === "Paid")
        .reduce((sum, o) => sum + Number(o.total || 0), 0);

    // Dashboard numbers
    $("stat-orders").textContent = orders.length;

    $("stat-payment").textContent = orders.filter(
        o => o.paymentStatus !== "Paid"
    ).length;

    $("stat-revenue").textContent = money(currentPaidMoney);

    // Orders table
    $("orders-table").innerHTML = orders.length
        ? orders.map((o, i) => `
            <tr>
                <td><strong>${escapeHtml(o.number)}</strong></td>

                <td>
                    <strong>${escapeHtml(o.name)}</strong><br>
                    <span class="muted">${escapeHtml(o.phone)}</span>
                </td>

                <td>
                    ${o.items.map(x =>
            `${escapeHtml(products.find(p => p.id === x.id)?.name || ("Product " + x.id))} - ${escapeHtml(x.color)} ×${x.qty}`
        ).join(", ")}
                </td>

                <td>${money(o.total)}</td>

                <td>
                    <select class="status-select" data-pay="${i}">
                        ${[
                "Awaiting admin verification",
                "Paid",
                "Rejected"
            ].map(s => `
                            <option ${o.paymentStatus === s ? "selected" : ""}>
                                ${s}
                            </option>
                        `).join("")}
                    </select>
                </td>

                <td>
                    <select class="status-select" data-status="${i}">
                        ${[
                "Awaiting payment verification",
                "Order placed",
                "Payment confirmed",
                "Preparing your clothes",
                "Shipped",
                "Delivered",
                "Cancelled"
            ].map(s => `
                            <option ${o.status === s ? "selected" : ""}>
                                ${s}
                            </option>
                        `).join("")}
                    </select>
                </td>
            </tr>
        `).join("")
        : `
            <tr>
                <td colspan="6" class="admin-empty">
                    No orders yet. Start your new month!
                </td>
            </tr>
        `;

    // Payment status changes
    document.querySelectorAll("[data-pay]").forEach(select => {
        select.onchange = () => {
            const order = orders[Number(select.dataset.pay)];

            order.paymentStatus = select.value;

            if (select.value === "Rejected") {
                restoreOrderStock(order);
            }

            localStorage.setItem(
                "dc_orders",
                JSON.stringify(orders)
            );

            render();
        };
    });

    // Order status changes
    document.querySelectorAll("[data-status]").forEach(select => {
        select.onchange = () => {
            const order = orders[Number(select.dataset.status)];

            order.status = select.value;

            if (select.value === "Cancelled") {
                restoreOrderStock(order);
            }

            localStorage.setItem(
                "dc_orders",
                JSON.stringify(orders)
            );

            render();
        };
    });

    // Products
    $("admin-products").innerHTML = products.map(p => `
        <div class="admin-product">
            <strong>${escapeHtml(p.name)}</strong>
            <p class="admin-product-price">${money(p.price)}</p>
            <p class="small muted">
                Colours: ${p.colors.map(escapeHtml).join(" · ")}
            </p>
            <p class="small muted">
                Size: ${escapeHtml(p.size || "M")}
            </p>
            <p class="small muted">
                Weight guide: ${escapeHtml(p.weightLimit || "60 kg and under")}
            </p>
            <p class="small muted">
                Photo: ${escapeHtml(p.image)}
            </p>
        </div>
    `).join("");

    renderStock();
}

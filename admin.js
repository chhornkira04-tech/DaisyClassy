
const $ = id => document.getElementById(id);

const db = window.DC_SUPABASE;
const products = PRODUCTS;

// Only this Supabase account can access the admin dashboard.
const ADMIN_USER_ID = "8e6dbfc3-be02-49db-8e5e-0986a600ca50";

let orders = [];
let stock = {};

const stockKey = (id, color) => `${id}|${color}`;

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));
}

function money(value) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: STORE_CONFIG.currency
    }).format(Number(value || 0));
}

function showLoginError(message) {
    $("login-error").textContent = message;
}

// AUTHENTICATION

function showDashboard(user) {
    $("login-screen").classList.add("hidden");
    $("dashboard").classList.remove("hidden");
    $("admin-email").textContent = user.email || "";
}

function showLogin() {
    $("dashboard").classList.add("hidden");
    $("login-screen").classList.remove("hidden");
    $("admin-email").textContent = "";
}

$("login-form").addEventListener("submit", async event => {
    event.preventDefault();

    const button = $("login-form").querySelector("button");
    const form = new FormData(event.target);

    button.disabled = true;
    button.textContent = "Logging in...";
    showLoginError("");

    try {
        const { data, error } = await db.auth.signInWithPassword({
            email: form.get("email").trim(),
            password: form.get("password")
        });

        if (error) throw error;

        if (data.user.id !== ADMIN_USER_ID) {
            await db.auth.signOut();
            throw new Error("This account is not authorized to access the admin dashboard.");
        }

        showDashboard(data.user);
        event.target.reset();
        await render();

    } catch (error) {
        showLoginError(error.message || "Login failed.");
    } finally {
        button.disabled = false;
        button.textContent = "Log in";
    }
});

$("logout").addEventListener("click", async () => {
    const { error } = await db.auth.signOut();

    if (error) {
        alert(error.message);
        return;
    }

    showLogin();
});

async function checkAdminSession() {
    const { data, error } = await db.auth.getSession();

    if (error) {
        showLoginError(error.message);
        return;
    }

    const session = data.session;

    if (!session) {
        showLogin();
        return;
    }

    if (session.user.id !== ADMIN_USER_ID) {
        await db.auth.signOut();
        showLoginError("This account is not authorized.");
        return;
    }

    showDashboard(session.user);
    await render();
}

// SHARED STOCK

async function loadStock() {
    const { data, error } = await db
        .from("product_stock")
        .select("product_id, color, quantity");

    if (error) throw error;

    stock = {};

    (data || []).forEach(row => {
        stock[stockKey(row.product_id, row.color)] =
            Number(row.quantity);
    });

    renderStock();
}

function getStock(id, color) {
    return Number(stock[stockKey(id, color)] ?? 0);
}

async function saveStock(id, color, quantity) {
    const { error } = await db
        .from("product_stock")
        .upsert({
            product_id: id,
            color: color,
            quantity: quantity,
            updated_at: new Date().toISOString()
        }, {
            onConflict: "product_id,color"
        });

    if (error) throw error;

    stock[stockKey(id, color)] = quantity;
}

function renderStock() {
    $("stock-table").innerHTML = products.flatMap(product =>
        product.colors.map(color => {
            const quantity = getStock(product.id, color);
            const low = quantity <= 3;

            return `
                <tr>
                    <td>
                        <strong>${escapeHtml(product.name)}</strong><br>
                        <span class="muted small">
                            Product ${escapeHtml(product.id)}
                        </span>
                    </td>

                    <td>${escapeHtml(color)}</td>

                    <td>
                        <strong class="stock-number ${low ? "stock-low" : ""}">
                            ${quantity}
                        </strong>
                        ${quantity === 0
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
                            value="${quantity}"
                            data-stock-input="${escapeHtml(product.id)}"
                            data-color="${escapeHtml(color)}"
                        >
                    </td>

                    <td>
                        <div class="stock-actions">
                            <button
                                type="button"
                                class="stock-adjust"
                                data-stock-minus="${escapeHtml(product.id)}"
                                data-color="${escapeHtml(color)}"
                            >−</button>

                            <button
                                type="button"
                                class="stock-adjust"
                                data-stock-plus="${escapeHtml(product.id)}"
                                data-color="${escapeHtml(color)}"
                            >+</button>

                            <button
                                type="button"
                                class="stock-save"
                                data-stock-save="${escapeHtml(product.id)}"
                                data-color="${escapeHtml(color)}"
                            >Save</button>
                        </div>
                    </td>
                </tr>
            `;
        })
    ).join("");

    document.querySelectorAll("[data-stock-plus]").forEach(button => {
        button.onclick = () => changeStock(
            button.dataset.stockPlus,
            button.dataset.color,
            1
        );
    });

    document.querySelectorAll("[data-stock-minus]").forEach(button => {
        button.onclick = () => changeStock(
            button.dataset.stockMinus,
            button.dataset.color,
            -1
        );
    });

    document.querySelectorAll("[data-stock-save]").forEach(button => {
        button.onclick = async () => {
            const id = button.dataset.stockSave;
            const color = button.dataset.color;

            const input = document.querySelector(
                `[data-stock-input="${CSS.escape(id)}"][data-color="${CSS.escape(color)}"]`
            );

            const quantity = Number(input.value);

            if (!Number.isInteger(quantity) || quantity < 0) {
                alert("Enter a whole number of 0 or more.");
                return;
            }

            button.disabled = true;

            try {
                await saveStock(id, color, quantity);
                renderStock();
            } catch (error) {
                alert("Could not save stock: " + error.message);
            } finally {
                button.disabled = false;
            }
        };
    });
}

async function changeStock(id, color, amount) {
    const next = getStock(id, color) + amount;

    if (next < 0) {
        alert("Stock cannot be lower than zero.");
        return;
    }

    try {
        await saveStock(id, color, next);
        renderStock();
    } catch (error) {
        alert("Could not update stock: " + error.message);
    }
}

// CUSTOMER ORDERS

async function loadOrders() {
    const { data, error } = await db
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) throw error;

    orders = data || [];
}

function renderOrders() {
    const paidMoney = orders
        .filter(order => order.payment_status === "Paid")
        .reduce((sum, order) => sum + Number(order.total || 0), 0);

    $("stat-orders").textContent = orders.length;

    $("stat-payment").textContent = orders.filter(
        order => order.payment_status !== "Paid"
    ).length;

    $("stat-revenue").textContent = money(paidMoney);

    $("orders-table").innerHTML = orders.length
        ? orders.map(order => {
            const items = Array.isArray(order.items) ? order.items : [];

            return `
                <tr>
                    <td>
                        <strong>${escapeHtml(order.order_number)}</strong>
                    </td>

                    <td>
                        <strong>${escapeHtml(order.customer_name)}</strong><br>
                        <span class="muted">
                            ${escapeHtml(order.phone)}
                        </span>
                    </td>

                    <td>
                        ${items.map(item => {
                const product = products.find(p => p.id === item.id);
                const name = product
                    ? product.name
                    : "Product " + item.id;

                return `${escapeHtml(name)} - ${escapeHtml(item.color)} ×${Number(item.qty)}`;
            }).join(", ")}
                    </td>

                    <td>${money(order.total)}</td>

                    <td>
                        <select
                            class="status-select"
                            data-payment-order="${escapeHtml(order.id)}"
                        >
                            ${[
                    "Awaiting admin verification",
                    "Paid",
                    "Rejected"
                ].map(status => `
                                <option
                                    value="${status}"
                                    ${order.payment_status === status ? "selected" : ""}
                                >
                                    ${status}
                                </option>
                            `).join("")}
                        </select>
                    </td>

                    <td>
                        <select
                            class="status-select"
                            data-order-status="${escapeHtml(order.id)}"
                        >
                            ${[
                    "Awaiting payment verification",
                    "Order placed",
                    "Payment confirmed",
                    "Preparing your clothes",
                    "Shipped",
                    "Delivered",
                    "Cancelled"
                ].map(status => `
                                <option
                                    value="${status}"
                                    ${order.status === status ? "selected" : ""}
                                >
                                    ${status}
                                </option>
                            `).join("")}
                        </select>
                    </td>
                </tr>
            `;
        }).join("")
        : `
            <tr>
                <td colspan="6" class="admin-empty">
                    No orders yet. Start your new month!
                </td>
            </tr>
        `;

    document.querySelectorAll("[data-payment-order]").forEach(select => {
        select.onchange = () => updateOrder(select.dataset.paymentOrder, {
            payment_status: select.value
        });
    });

    document.querySelectorAll("[data-order-status]").forEach(select => {
        select.onchange = () => updateOrder(select.dataset.orderStatus, {
            status: select.value
        });
    });
}

async function updateOrder(id, changes) {
    const order = orders.find(item => item.id === id);

    if (!order) return;

    const newStatus = changes.status ?? order.status;
    const newPaymentStatus =
        changes.payment_status ?? order.payment_status;

    try {
        const { error } = await db.rpc("admin_update_order", {
            p_order_id: id,
            p_status: newStatus,
            p_payment_status: newPaymentStatus
        });

        if (error) throw error;

        await render();

    } catch (error) {
        alert("Could not update order: " + error.message);
        await render();
    }
}

// DASHBOARD

async function render() {
    try {
        await Promise.all([
            loadOrders(),
            loadStock()
        ]);

        renderOrders();

    } catch (error) {
        console.error("Dashboard loading error:", error);
        alert("Could not load dashboard: " + error.message);
    }
}

$("refresh").addEventListener("click", render);

$("refresh-stock").addEventListener("click", async () => {
    try {
        await loadStock();
    } catch (error) {
        alert("Could not refresh stock: " + error.message);
    }
});

// START NEW MONTH

async function startNewMonth() {
    const confirmed = confirm(
        "Start a new month?\n\n" +
        "All current orders and monthly money will be cleared.\n" +
        "Your product stock will NOT change."
    );

    if (!confirmed) return;

    const button = $("new-month");
    button.disabled = true;

    try {
        const { error } = await db
            .from("orders")
            .delete()
            .not("id", "is", null);

        if (error) throw error;

        await render();

        alert(
            "New month started!\n\n" +
            "Orders: 0\n" +
            "Waiting orders: 0\n" +
            "Total money: 0\n" +
            "Product stock: unchanged"
        );

    } catch (error) {
        alert("Could not start new month: " + error.message);
    } finally {
        button.disabled = false;
    }
}

window.startNewMonth = startNewMonth;

// START ADMIN

if (!db) {
    showLoginError("Supabase connection is missing. Check store-config.js.");
} else {
    checkAdminSession();
}

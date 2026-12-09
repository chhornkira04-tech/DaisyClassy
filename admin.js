const $ = id => document.getElementById(id);
let orders = JSON.parse(localStorage.getItem("dc_orders") || "[]");
const products = PRODUCTS;
const STOCK_KEY = "dc_stock";
function loadStock() {
    const saved = JSON.parse(localStorage.getItem(STOCK_KEY) || "null");
    const data = saved && typeof saved === "object" ? saved : {};
    products.forEach(p => p.colors.forEach(color => { const key = `${p.id}|${color}`; if (!Number.isInteger(data[key]) || data[key] < 0) data[key] = 10; }));
    localStorage.setItem(STOCK_KEY, JSON.stringify(data)); return data;
}
let stock = loadStock();
const stockKey = (id, color) => `${id}|${color}`;
const getStock = (id, color) => Number(stock[stockKey(id, color)] || 0);
function saveStock() { localStorage.setItem(STOCK_KEY, JSON.stringify(stock)); }
function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function money(n) { return new Intl.NumberFormat("en-US", { style: "currency", currency: STORE_CONFIG.currency }).format(n); }
function restoreOrderStock(order) {
    if (!order.stockDeducted || order.stockRestored) return;
    order.items.forEach(item => { const key = stockKey(item.id, item.color); stock[key] = getStock(item.id, item.color) + item.qty; });
    order.stockRestored = true; saveStock();
}

$("login-form").onsubmit = e => { e.preventDefault(); const f = new FormData(e.target); if (f.get("username") === "admin" && f.get("password") === "daisy123") { $("login-screen").classList.add("hidden"); $("dashboard").classList.remove("hidden"); render(); } else alert("Incorrect demo login details."); };
$("logout").onclick = () => { $("dashboard").classList.add("hidden"); $("login-screen").classList.remove("hidden"); };
$("refresh").onclick = render;

const newMonthButton = $("new-month");

if (newMonthButton) {
    newMonthButton.addEventListener("click", startNewMonth);
}

$("refresh-stock").onclick = () => { stock = loadStock(); renderStock(); };
function renderStock() {
    stock = loadStock();
    $("stock-table").innerHTML = products.flatMap(p => p.colors.map(color => {
        const qty = getStock(p.id, color), low = qty <= 3;
        return `<tr><td><strong>${escapeHtml(p.name)}</strong><br><span class="muted small">Product ${p.id}</span></td><td>${escapeHtml(color)}</td><td><strong class="stock-number ${low ? "stock-low" : ""}">${qty}</strong>${qty === 0 ? '<span class="stock-state">Out of stock</span>' : low ? '<span class="stock-state">Low stock</span>' : ''}</td><td><input class="stock-input" type="number" min="0" step="1" value="${qty}" data-stock-input="${p.id}" data-color="${color}" aria-label="Set ${escapeHtml(p.name)} ${color} stock"></td><td><div class="stock-actions"><button type="button" class="stock-adjust" data-stock-minus="${p.id}" data-color="${color}" aria-label="Remove one">−</button><button type="button" class="stock-adjust" data-stock-plus="${p.id}" data-color="${color}" aria-label="Add one">+</button><button type="button" class="stock-save" data-stock-save="${p.id}" data-color="${color}">Save</button></div></td></tr>`;
    })).join("");
    document.querySelectorAll("[data-stock-plus]").forEach(b => b.onclick = () => adjustStock(b.dataset.stockPlus, b.dataset.color, 1));
    document.querySelectorAll("[data-stock-minus]").forEach(b => b.onclick = () => adjustStock(b.dataset.stockMinus, b.dataset.color, -1));
    document.querySelectorAll("[data-stock-save]").forEach(b => b.onclick = () => {
        const input = document.querySelector(`[data-stock-input="${b.dataset.stockSave}"][data-color="${b.dataset.color}"]`);
        const value = Number(input.value);
        if (!Number.isInteger(value) || value < 0) { alert("Enter a whole number of 0 or more."); return; }
        stock[stockKey(b.dataset.stockSave, b.dataset.color)] = value; saveStock(); renderStock();
    });
}
function adjustStock(id, color, amount) {
    const next = getStock(id, color) + amount;
    if (next < 0) { alert("Stock cannot be lower than zero."); return; }
    stock[stockKey(id, color)] = next; saveStock(); renderStock();
}

function render() {

    function startNewMonth() {
        orders = JSON.parse(localStorage.getItem("dc_orders") || "[]");

        if (orders.length === 0) {
            alert("There are no orders to archive.");
            return;
        }

        const confirmed = confirm(
            "Start a new month?\n\n" +
            "Your current orders will be archived and removed from the active list.\n" +
            "Your products and stock will NOT be changed."
        );

        if (!confirmed) return;

        try {
            const archive = JSON.parse(
                localStorage.getItem("dc_order_archive") || "[]"
            );

            archive.push({
                month: new Date().toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric"
                }),
                archivedAt: new Date().toISOString(),
                orders: orders
            });

            localStorage.setItem(
                "dc_order_archive",
                JSON.stringify(archive)
            );

            localStorage.setItem("dc_orders", "[]");

            orders = [];
            render();

            alert("New month started! Your old orders are safely archived.");
        } catch (error) {
            alert("Could not archive orders: " + error.message);
        }
    }

    orders = JSON.parse(localStorage.getItem("dc_orders") || "[]");
    $("stat-orders").textContent = orders.length;
    $("stat-payment").textContent = orders.filter(o => o.paymentStatus !== "Paid").length;
    $("stat-revenue").textContent = money(orders.filter(o => o.paymentStatus === "Paid").reduce((s, o) => s + o.total, 0));
    $("orders-table").innerHTML = orders.length ? orders.map((o, i) => `<tr><td><strong>${o.number}</strong></td><td>${escapeHtml(o.name)}<br><span class="muted">${escapeHtml(o.phone)}</span></td><td>${o.items.map(x => `${escapeHtml(products.find(p => p.id === x.id)?.name || ("Product " + x.id))}-${escapeHtml(x.color)} ×${x.qty}`).join(", ")}</td><td>${money(o.total)}</td><td><select class="status-select" data-pay="${i}">${["Awaiting admin verification", "Paid", "Rejected"].map(s => `<option ${o.paymentStatus === s ? "selected" : ""}>${s}</option>`).join("")}</select></td><td><select class="status-select" data-status="${i}">${["Awaiting payment verification", "Order placed", "Payment confirmed", "Preparing your clothes", "Shipped", "Delivered", "Cancelled"].map(s => `<option ${o.status === s ? "selected" : ""}>${s}</option>`).join("")}</select></td></tr>`).join("") : `<tr><td colspan="6" class="admin-empty">No orders yet. Customer orders will appear here in this browser demo.</td></tr>`;
    document.querySelectorAll("[data-pay]").forEach(select => select.onchange = () => {
        const order = orders[+select.dataset.pay]; order.paymentStatus = select.value;
        if (select.value === "Rejected") restoreOrderStock(order);
        localStorage.setItem("dc_orders", JSON.stringify(orders)); render();
    });
    document.querySelectorAll("[data-status]").forEach(select => select.onchange = () => {
        const order = orders[+select.dataset.status]; order.status = select.value;
        if (select.value === "Cancelled") restoreOrderStock(order);
        localStorage.setItem("dc_orders", JSON.stringify(orders)); render();
    });
    $("admin-products").innerHTML = products.map(p => `<div class="admin-product">
  <strong>${escapeHtml(p.name)}</strong>
  <p class="admin-product-price">${money(p.price)}</p>
  <p class="small muted">Colours: ${p.colors.map(escapeHtml).join(" · ")}</p>
  <p class="small muted">Size: ${escapeHtml(p.size || "M")}</p>
  <p class="small muted">Weight guide: ${escapeHtml(p.weightLimit || "60 kg and under")}</p>
  <p class="small muted">Photo: ${escapeHtml(p.image)}</p>
 </div>`).join("");
    renderStock();
}

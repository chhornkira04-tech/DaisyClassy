/**
 * DaisyClassy Telegram notification worker.
 *
 * Required Cloudflare Worker secrets:
 *   TELEGRAM_BOT_TOKEN
 *   TELEGRAM_CHAT_ID
 *
 * Required Worker variable:
 *   ALLOWED_ORIGIN = https://YOUR-GITHUB-USERNAME.github.io
 *
 * Deploy this file as the Cloudflare Worker entry point.
 */
function corsHeaders(origin, allowedOrigin) {
  const headers = {
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400"
  };
  if (origin && origin === allowedOrigin) {
    headers["Access-Control-Allow-Origin"] = origin;
  } else if (origin && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    // Allows local testing from a local development server.
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}

function clean(value, max = 500) {
  return String(value ?? "").trim().slice(0, max);
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowedOrigin = clean(env.ALLOWED_ORIGIN, 300);
    const headers = corsHeaders(origin, allowedOrigin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== "POST") {
      return new Response("Method not allowed", { status: 405, headers });
    }
    if (!headers["Access-Control-Allow-Origin"]) {
      return new Response("Origin not allowed", { status: 403, headers });
    }
    if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) {
      return new Response("Telegram secrets are not configured", { status: 500, headers });
    }

    let order;
    try {
      const raw = await request.text();
      if (raw.length > 20000) {
        return new Response("Request too large", { status: 413, headers });
      }
      order = JSON.parse(raw);
    } catch {
      return new Response("Invalid JSON", { status: 400, headers });
    }

    if (!order || !clean(order.orderNumber, 40) || !clean(order.name, 120) ||
        !clean(order.phone, 60) || !clean(order.address, 500) ||
        !Array.isArray(order.items) || order.items.length < 1 || order.items.length > 30) {
      return new Response("Missing or invalid order details", { status: 400, headers });
    }

    const currency = clean(order.currency || "USD", 8);
    const itemLines = order.items.map(item => {
      const product = escapeHtml(clean(item.product || item.productId, 100));
      const color = escapeHtml(clean(item.color, 40));
      const quantity = Math.max(1, Math.min(999, Number.parseInt(item.quantity, 10) || 1));
      return `• ${product} — ${color} × ${quantity}`;
    }).join("\n");

    const total = Number(order.total);
    const totalText = Number.isFinite(total) ? `${total.toFixed(2)} ${escapeHtml(currency)}` : `Not provided`;
    const message = [
      "🛍️ <b>NEW DAISYCLASSY ORDER</b>",
      "",
      `<b>Order:</b> ${escapeHtml(clean(order.orderNumber, 40))}`,
      `<b>Customer:</b> ${escapeHtml(clean(order.name, 120))}`,
      `<b>Phone:</b> ${escapeHtml(clean(order.phone, 60))}`,
      `<b>Address:</b> ${escapeHtml(clean(order.address, 500))}`,
      order.note ? `<b>Note:</b> ${escapeHtml(clean(order.note, 300))}` : "",
      "",
      "<b>Items:</b>",
      itemLines,
      "",
      `<b>Total:</b> ${totalText}`,
      order.paymentReference ? `<b>Payment reference:</b> ${escapeHtml(clean(order.paymentReference, 100))}` : "",
      "",
      "Payment status: Awaiting admin verification"
    ].filter(Boolean).join("\n");

    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: env.TELEGRAM_CHAT_ID,
          text: message,
          parse_mode: "HTML",
          disable_web_page_preview: true
        })
      }
    );

    const result = await telegramResponse.json().catch(() => ({}));
    if (!telegramResponse.ok || !result.ok) {
      return new Response("Telegram API could not send the notification", {
        status: 502,
        headers
      });
    }

    return new Response(JSON.stringify({ sent: true }), {
      status: 200,
      headers: { ...headers, "Content-Type": "application/json" }
    });
  }
};

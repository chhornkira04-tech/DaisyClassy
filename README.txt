DAISYCLASSY — UPDATED PRODUCT CATALOGUE

YOUR 9 PRODUCTS
S01 Premium S01 — $19.99 — Black, White
S02 Premium S02 — $17.99 — White
S03 Premium S03 — $14.99 — Black, White, Red, Lilac/Lavender
S04 Premium S04 — $20.99 — Black, White
S05 Premium S05 — $20.99 — White, Pink
P01 Premium P01 — $19.99 — Pink
P02 Premium P02 — $16.99 — Pink
D01 Premium D01 — $14.99 — Cream, Baby Blue
D02 Premium D02 — $9.99 — Black, White

All products are Size M. The description currently says "Recommended for customers weighing 60 kg or under".
If you meant a height measurement instead of body weight, edit the description in store-config.js.

ONE PHOTO PER PRODUCT
Put one photo per product into the images folder using these exact names:
- product-s01.jpg
- product-s02.jpg
- product-s03.jpg
- product-s04.jpg
- product-s05.jpg
- product-p01.jpg
- product-p02.jpg
- product-d01.jpg
- product-d02.jpg

The same product photo is used regardless of which colour the customer selects.
Use .jpg exactly, or edit the image path in store-config.js to match your file extension.
Add your real ABA QR as images/aba-qr.png.

EDIT PRODUCTS AND BANK DETAILS
Open store-config.js.
- name: product display name
- price: price in USD (number only)
- colors: available color choices
- image: product photo path
- bankName, accountName, accountNumber: payment details
- paymentQrImage: ABA QR image path

CART
The cart shows each selected product, colour and quantity. "Free delivery" appears at the end of the item list and delivery is $0.00, so the order total is the product subtotal.

ADMIN DASHBOARD
Open admin.html.
Demo login: admin / daisy123.
The dashboard product list now displays all 9 products, prices, colours, size and photo filename. Stock is managed separately for each product and colour.
Starter stock is 10 units for every product-colour combination. Use + / - or enter a quantity and Save.
Orders submitted in this browser appear in this browser's admin page. Stock is deducted when payment proof is submitted; stock is returned if payment is rejected or the order is cancelled.

IMPORTANT
This is still a local frontend demo using browser localStorage. It does NOT share orders or inventory across customer devices or different browsers. The admin login is not secure. Receipt files are not uploaded to a server. It is not ready for public customer orders until a shared backend/database, secure admin login and private receipt storage are connected.

TELEGRAM GROUP ORDER NOTIFICATIONS
A static website cannot safely send a Telegram message using a bot token. Do not put your Telegram bot token in app.js or any public file. To send a notification to your Telegram group when an order is placed, connect a secure backend (for example, a Supabase Edge Function) and store the bot token as a server secret.


TELEGRAM NOTIFICATIONS
See TELEGRAM-SETUP.txt and cloudflare-worker/worker.js.

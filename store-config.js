/* DAISYCLASSY SETTINGS — edit product details here. */
const STORE_CONFIG = {
  storeName: "DaisyClassy",
  currency: "USD",
  bankName: "ABA Bank",
  accountName: "DAVIN SITHA",
  accountNumber: "014627206",
  paymentQrImage: "images/aba-qr.png",
  // Paste your deployed Cloudflare Worker URL here after setup.
  telegramWorkerUrl: "https://daisyclassy-telegram.chhorn-kira-04.workers.dev"
};

/*
  PRODUCT PHOTOS:
  Put one photo per product in the images folder.
  Keep the exact filenames shown below, or change the image path.
*/
const PRODUCTS = [
  { id: "S01", name: "Premium S01", price: 15.99, oldPrice: 19.99, description: "Size M · Recommended for customers weighing 45–60 kg", image: "images/product-s01.jpg", colors: ["Black", "White"], size: "M" },
  { id: "S02", name: "Premium S02", price: 14.39, oldPrice: 17.99, description: "Size M · Recommended for customers weighing 45–60 kg", image: "images/product-s02.jpg", colors: ["White"], size: "M" },
  { id: "S03", name: "Premium S03", price: 11.99, oldPrice: 14.99, description: "Size M · Recommended for customers weighing 45–60 kg", image: "images/product-s03.jpg", colors: ["Black", "White", "Red", "Lilac"], size: "M" },
  { id: "S04", name: "Premium S04", price: 16.79, oldPrice: 20.99, description: "Size M · Recommended for customers weighing 45–60 kg", image: "images/product-s04.jpg", colors: ["Black", "White"], size: "M" },
  { id: "S05", name: "Premium S05", price: 16.79, oldPrice: 20.99, description: "Size M · Recommended for customers weighing 45–60 kg", image: "images/product-s05.jpg", colors: ["White", "Pink"], size: "M" },
  { id: "P01", name: "Premium P01", price: 15.99, oldPrice: 19.99, description: "Size M · Recommended for customers weighing 45–60 kg", image: "images/product-p01.jpg", colors: ["Pink"], size: "M" },
  { id: "P02", name: "Premium P02", price: 13.59, oldPrice: 16.99, description: "Size M · Recommended for customers weighing 45–60 kg", image: "images/product-p02.jpg", colors: ["Pink"], size: "M" },
  { id: "D01", name: "Premium D01", price: 11.99, oldPrice: 14.99, description: "Size M · Recommended for customers weighing 45–60 kg", image: "images/product-d01.jpg", colors: ["Cream", "Baby Blue"], size: "M" },
  { id: "D02", name: "Premium D02", price: 7.99, oldPrice: 9.99, description: "Size M · Recommended for customers weighing 45–60 kg", image: "images/product-d02.jpg", colors: ["Black", "White"], size: "M" }
];

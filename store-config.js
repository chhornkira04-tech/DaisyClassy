
/* DAISYCLASSY SETTINGS — edit product details here. */

// Supabase database connection
window.DC_SUPABASE = window.supabase.createClient(
  "https://fmuyqhhmnnworhogdnpb.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZtdXlxaGhtbm53b3Job2dkbnBiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5NzE5NjYsImV4cCI6MjExMjU0Nzk2Nn0.yGLzFhf_EFhyQZ-eJYafZFtU4tYzcAQCRAIyb_zaATY"
);

const STORE_CONFIG = {
  storeName: "DaisyClassy",
  currency: "USD",
  bankName: "ABA Bank",
  accountName: "DAVIN SITHA",
  accountNumber: "014627206",
  paymentQrImage: "aba-qr.png",

  // Cloudflare Worker for Telegram notifications
  telegramWorkerUrl: "https://daisyclassy-telegram.chhorn-kira-04.workers.dev"
};

/*
  PRODUCT PHOTOS:
  Put all product photos in the main GitHub folder.
  First photo is the original product photo.
  Add up to 3 extra photos for each product.
*/

const PRODUCTS = [
  {
    id: "S01",
    name: "Premium S01",
    price: 15.99,
    oldPrice: 19.99,
    description: "Size M · Recommended for customers weighing 45–60 kg",
    image: "product-s01.jpg",
    images: ["product-s01.jpg", "product-s01-2.jpg", "product-s01-3.jpg", "product-s01-4.jpg"],
    colors: ["Black", "White"],
    size: "M"
  },
  {
    id: "S02",
    name: "Premium S02",
    price: 14.39,
    oldPrice: 17.99,
    description: "Size M · Recommended for customers weighing 45–60 kg",
    image: "product-s02.jpg",
    images: ["product-s02.jpg", "product-s02-2.jpg", "product-s02-3.jpg", "product-s02-4.jpg"],
    colors: ["White"],
    size: "M"
  },
  {
    id: "S03",
    name: "Premium S03",
    price: 11.99,
    oldPrice: 14.99,
    description: "Size M · Recommended for customers weighing 45–60 kg",
    image: "product-s03.jpg",
    images: ["product-s03.jpg", "product-s03-2.jpg", "product-s03-3.jpg", "product-s03-4.jpg"],
    colors: ["Black", "White", "Red", "Lilac"],
    size: "M"
  },
  {
    id: "S04",
    name: "Premium S04",
    price: 16.79,
    oldPrice: 20.99,
    description: "Size M · Recommended for customers weighing 45–60 kg",
    image: "product-s04.jpg",
    images: ["product-s04.jpg", "product-s04-2.jpg", "product-s04-3.jpg", "product-s04-4.jpg"],
    colors: ["Black", "White"],
    size: "M"
  },
  {
    id: "S05",
    name: "Premium S05",
    price: 16.79,
    oldPrice: 20.99,
    description: "Size M · Recommended for customers weighing 45–60 kg",
    image: "product-s05.jpg",
    images: ["product-s05.jpg", "product-s05-2.jpg", "product-s05-3.jpg", "product-s05-4.jpg"],
    colors: ["White", "Pink"],
    size: "M"
  },
  {
    id: "P01",
    name: "Premium P01",
    price: 15.99,
    oldPrice: 19.99,
    description: "Size M · Recommended for customers weighing 45–60 kg",
    image: "product-p01.jpg",
    images: ["product-p01.jpg", "product-p01-2.jpg", "product-p01-3.jpg", "product-p01-4.jpg"],
    colors: ["Pink"],
    size: "M"
  },
  {
    id: "P02",
    name: "Premium P02",
    price: 13.59,
    oldPrice: 16.99,
    description: "Size M · Recommended for customers weighing 45–60 kg",
    image: "product-p02.jpg",
    images: ["product-p02.jpg", "product-p02-2.jpg", "product-p02-3.jpg", "product-p02-4.jpg"],
    colors: ["Pink"],
    size: "M"
  },
  {
    id: "D01",
    name: "Premium D01",
    price: 11.99,
    oldPrice: 14.99,
    description: "Size M · Recommended for customers weighing 45–60 kg",
    image: "product-d01.jpg",
    images: ["product-d01.jpg", "product-d01-2.jpg", "product-d01-3.jpg", "product-d01-4.jpg"],
    colors: ["Cream", "Baby Blue"],
    size: "M"
  },
  {
    id: "D02",
    name: "Premium D02",
    price: 7.99,
    oldPrice: 9.99,
    description: "Size M · Recommended for customers weighing 45–60 kg",
    image: "product-d02.jpg",
    images: ["product-d02.jpg", "product-d02-2.jpg", "product-d02-3.jpg", "product-d02-4.jpg"],
    colors: ["Black", "White"],
    size: "M"
  }
];

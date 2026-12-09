/* DAISYCLASSY SETTINGS — edit product details here. */
const STORE_CONFIG = {
  storeName: "DaisyClassy",
  currency: "USD",
  bankName: "ABA Bank",
  accountName: "DAVIN SITHA",
  accountNumber: "014627206",
  paymentQrImage: "images/aba-qr.png",
  // Paste your deployed Cloudflare Worker URL here after setup.
  telegramWorkerUrl: ""
};

/*
  PRODUCT PHOTOS:
  Put one photo per product in the images folder.
  Keep the exact filenames shown below, or change the image path.
*/
const PRODUCTS = [
  { id: "S01", name: "Premium S01", price: 19.99, description: "Size M · Recommended for customers weighing 60 kg or under(till 45kg)", image: "images/product-s01.jpg", colors: ["Black", "White"], size: "M", weightLimit: "60 kg and under(till 45kg)" },
  { id: "S02", name: "Premium S02", price: 17.99, description: "Size M · Recommended for customers weighing 60 kg or under(till 45kg)", image: "images/product-s02.jpg", colors: ["White"], size: "M", weightLimit: "60 kg and under(till 45kg)" },
  { id: "S03", name: "Premium S03", price: 14.99, description: "Size M · Recommended for customers weighing 60 kg or under(till 45kg)", image: "images/product-s03.jpg", colors: ["Black", "White", "Red", "Lilac"], size: "M", weightLimit: "60 kg and under(till 45kg)" },
  { id: "S04", name: "Premium S04", price: 20.99, description: "Size M · Recommended for customers weighing 60 kg or under(till 45kg)", image: "images/product-s04.jpg", colors: ["Black", "White"], size: "M", weightLimit: "60 kg and under(till 45kg)" },
  { id: "S05", name: "Premium S05", price: 20.99, description: "Size M · Recommended for customers weighing 60 kg or under(till 45kg)", image: "images/product-s05.jpg", colors: ["White", "Pink"], size: "M", weightLimit: "60 kg and under(till 45kg)" },
  { id: "P01", name: "Premium P01", price: 19.99, description: "Size M · Recommended for customers weighing 60 kg or under(till 45kg)", image: "images/product-p01.jpg", colors: ["Pink"], size: "M", weightLimit: "60 kg and under(till 45kg)  " },
  { id: "P02", name: "Premium P02", price: 16.99, description: "Size M · Recommended for customers weighing 60 kg or under(till 45kg)", image: "images/product-p02.jpg", colors: ["Pink"], size: "M", weightLimit: "60 kg and under(till 45kg)" },
  { id: "D01", name: "Premium D01", price: 14.99, description: "Size M · Recommended for customers weighing 60 kg or under(till 45kg)", image: "images/product-d01.jpg", colors: ["Cream", "Baby Blue"], size: "M", weightLimit: "60 kg and under(till 45kg)" },
  { id: "D02", name: "Premium D02", price: 9.99, description: "Size M · Recommended for customers weighing 60 kg or under(till 45kg) ", image: "images/product-d02.jpg", colors: ["Black", "White"], size: "M", weightLimit: "60 kg and under(till 45kg)" }
];

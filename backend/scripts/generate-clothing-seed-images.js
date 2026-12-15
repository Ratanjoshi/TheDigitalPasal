"use strict";

const fs = require("fs").promises;
const path = require("path");
const sharp = require("sharp");

const categories = {
  "mens-shirts": [
    "Classic Cotton Tee",
    "Oxford Shirt",
    "Linen Shirt",
    "Polo Shirt",
  ],
  "mens-pants": ["Slim Fit Chinos", "Denim Jeans", "Cargo Pants"],
  "womens-tops": ["Silk Blouse", "Knit Sweater", "Crop Top"],
  "womens-dresses": [
    "Summer Maxi Dress",
    "Casual Shift Dress",
    "Evening Gown",
  ],
  "kids-wear": ["Kids Hoodie", "Kids Joggers", "Kids Graphic Tee"],
  bags: ["Leather Tote Bag", "Crossbody Bag", "Canvas Backpack"],
  footwear: ["White Sneakers", "Leather Loafers", "Ankle Boots"],
};

const colors = {
  "mens-shirts": "#2c3e50",
  "mens-pants": "#34495e",
  "womens-tops": "#8e44ad",
  "womens-dresses": "#c0392b",
  "kids-wear": "#27ae60",
  bags: "#d35400",
  footwear: "#2980b9",
};

async function createPlaceholderImage(filePath, label, bgColor) {
  const width = 600;
  const height = 600;
  const lines = label.split(" ");
  const lineHeight = 36;
  const startY = height / 2 - ((lines.length - 1) * lineHeight) / 2;

  const textElements = lines
    .map((line, i) => {
      const y = startY + i * lineHeight;
      return `<text x="50%" y="${y}" text-anchor="middle" font-family="Arial, sans-serif" font-size="28" fill="#ffffff">${line}</text>`;
    })
    .join("");

  const svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    <rect width="100%" height="100%" fill="${bgColor}"/>
    ${textElements}
  </svg>`;

  await sharp(Buffer.from(svg)).jpeg({ quality: 85 }).toFile(filePath);
}

async function main() {
  const seedersRoot = path.join(__dirname, "..", "seeders");

  for (const [folder, products] of Object.entries(categories)) {
    const folderPath = path.join(seedersRoot, folder);
    await fs.mkdir(folderPath, { recursive: true });

    for (const product of products) {
      const fileName = `${product}.jpg`;
      const filePath = path.join(folderPath, fileName);
      await createPlaceholderImage(filePath, product, colors[folder]);
      console.log(`Created ${folder}/${fileName}`);
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const products = [
  { id: 1, name: "Wireless Headphones", category: "Electronics", price: 1499, emoji: "🎧", description: "Comfortable sound for every day" },
  { id: 2, name: "Smart Watch", category: "Electronics", price: 2199, emoji: "⌚", description: "Track your day in style" },
  { id: 3, name: "Running Shoes", category: "Fashion", price: 1899, emoji: "👟", description: "Lightweight everyday comfort" },
  { id: 4, name: "Backpack", category: "Fashion", price: 999, emoji: "🎒", description: "Room for all your essentials" },
  { id: 5, name: "Coffee Mug", category: "Home", price: 299, emoji: "☕", description: "Your favourite drink companion" },
  { id: 6, name: "Desk Lamp", category: "Home", price: 799, emoji: "💡", description: "A warm glow for your workspace" },
  { id: 7, name: "Bluetooth Speaker", category: "Electronics", price: 1299, emoji: "🔊", description: "Bring music wherever you go" },
  { id: 8, name: "Sunglasses", category: "Fashion", price: 699, emoji: "🕶️", description: "A classic look for sunny days" },
  { id: 9, name: "Water Bottle", category: "Home", price: 399, emoji: "🧴", description: "Stay hydrated on the move" }
];

app.get("/api/products", (req, res) => {
  const query = (req.query.search || "").toLowerCase();
  const category = req.query.category || "All";
  const result = products.filter(product =>
    product.name.toLowerCase().includes(query) &&
    (category === "All" || product.category === category)
  );
  res.json(result);
});

app.post("/api/orders", (req, res) => {
  const { items, customerName } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "Your cart is empty." });
  }

  let total = 0;
  const billItems = [];
  for (const item of items) {
    const product = products.find(p => p.id === Number(item.id));
    const quantity = Math.floor(Number(item.quantity));
    if (!product || !Number.isFinite(quantity) || quantity < 1 || quantity > 99) {
      return res.status(400).json({ message: "Invalid cart item." });
    }
    const amount = product.price * quantity;
    total += amount;
    billItems.push({ name: product.name, price: product.price, quantity, amount });
  }

  const tax = Math.round(total * 0.05);
  res.json({
    orderId: "ORD" + Date.now(),
    customerName: String(customerName || "Guest").trim().slice(0, 60) || "Guest",
    items: billItems,
    subtotal: total,
    tax,
    grandTotal: total + tax,
    date: new Date().toLocaleString("en-IN")
  });
});

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => console.log(`ShopEase running at http://localhost:${PORT}`));
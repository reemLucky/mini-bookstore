// server.js — Mini Bookstore API
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
 
const app = express();
app.use(cors());
app.use(express.json());
 
// ===================== Database connection =====================
// Every request waits until the database connection is ready
let dbPromise = null;
function connectDB() {
  if (!dbPromise) {
    dbPromise = mongoose.connect(process.env.MONGODB_URI, { dbName: 'bookstore' });
    dbPromise.then(() => console.log('✅ Connected to MongoDB'));
  }
  return dbPromise;
}
 
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    dbPromise = null;
    console.error('MongoDB connection error:', err.message);
    res.status(500).json({ message: 'Database connection failed' });
  }
});
 
// ===================== Models =====================
const Book = mongoose.model('Book', new mongoose.Schema({
 title: { type: String, required: true },
 author: String,
 price: { type: Number, required: true },
 category: String,
 description: String,
 cover: String,
}));
 
// ===================== Routes =====================
app.get('/', (req, res) => {
 res.json({ message: 'Mini Bookstore API is running' });
});

// GET /api/books  or  /api/books?category=Novels
app.get('/api/books', async (req, res) => {
 try {
 const filter = {};
 if (req.query.category) filter.category = String(req.query.category);
 const books = await Book.find(filter).sort({ title: 1 });
 res.json(books);
 } catch (err) {
 res.status(500).json({ message: 'Server error' });
 }
});
// ===================== Start =====================
const PORT = process.env.PORT ? process.env.PORT : 3000;
app.listen(PORT, () => {
  console.log('🚀 Server running on http://localhost:' + PORT);
});

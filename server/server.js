// server.js — Mini Bookstore API
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
 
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
const User = mongoose.model('User', new mongoose.Schema({
 name: { type: String, required: true },
 email: { type: String, required: true, unique: true, lowercase: true },
 password: { type: String, required: true }, // stored as a bcrypt hash
}, { timestamps: true }));
 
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
// ===================== Auth =====================
// POST /api/auth/register  { name, email, password }
app.post('/api/auth/register', async (req, res) => {
 try {
 const { name, email, password } = req.body;
 if (!name || !email || !password) {
 return res.status(400).json({ message: 'Name, email and password are required' });
 }
 if (String(password).length < 6) {
 return res.status(400).json({ message: 'Password must be at least 6 characters' });
 }

 const exists = await User.findOne({ email: String(email).toLowerCase() });
 if (exists) return res.status(409).json({ message: 'Email already registered' });

 const hashed = await bcrypt.hash(String(password), 10);
 const user = await User.create({ name, email, password: hashed });

 res.status(201).json({ id: user._id, name: user.name, email: user.email });
 } catch (err) {
 res.status(500).json({ message: 'Server error' });
 }
});
// POST /api/auth/login  { email, password }  ->  { token, user }
app.post('/api/auth/login', async (req, res) => {
 try {
 const { email, password } = req.body;
 const user = await User.findOne({ email: String(email).toLowerCase() });

 const ok = user && (await bcrypt.compare(String(password), user.password));
 if (!ok) return res.status(401).json({ message: 'Invalid email or password' });

 const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
 res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
 } catch (err) {
 res.status(500).json({ message: 'Server error' });
 }
});
// ===================== Start =====================
const PORT = process.env.PORT ? process.env.PORT : 3000;
app.listen(PORT, () => {
  console.log('🚀 Server running on http://localhost:' + PORT);
});

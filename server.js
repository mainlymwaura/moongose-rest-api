// server.js
// Express server with Mongoose connection and CRUD routes for /api/users

const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const User = require('./models/User');
const dotenv = require('dotenv');

// Load env vars from config/.env
dotenv.config({ path: path.join(__dirname, 'config', '.env') });

const app = express();

// Parse JSON bodies
app.use(express.json());

// Connect to MongoDB (local or Atlas based on MONGO_URI)
async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      // options are optional in modern Mongoose but keeping for compatibility
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
}
connectDB();

/**
 * ROUTES: /api/users
 * - GET    /api/users          -> Return all users
 * - POST   /api/users          -> Add a new user
 * - PUT    /api/users/:id      -> Edit user by ID
 * - DELETE /api/users/:id      -> Remove user by ID
 */

// GET: return all users
app.get('/api/users', async (req, res) => {
  try {
    // Optional filters using query: e.g., /api/users?minAge=18
    const { minAge } = req.query;
    const filter = {};
    if (minAge) filter.age = { $gte: Number(minAge) };

    const users = await User.find(filter).sort({ createdAt: -1 });
    return res.json(users);
  } catch (err) {
    console.error('GET /api/users error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// POST: add a new user
app.post('/api/users', async (req, res) => {
  try {
    // Expecting { name, email, age }
    const { name, email, age } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'name and email are required' });
    }

    const newUser = await User.create({ name, email, age });
    return res.status(201).json(newUser);
  } catch (err) {
    console.error('POST /api/users error:', err);
    // Handle duplicate email gracefully
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Email already exists' });
    }
    return res.status(500).json({ error: 'Server error' });
  }
});

// PUT: edit a user by ID
app.put('/api/users/:id', async (req, res) => {
  try {
    const updates = req.body; // e.g., { name: 'New Name' }
    const updated = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true, // return the updated doc
      runValidators: true, // run schema validations on update
    });

    if (!updated) return res.status(404).json({ error: 'User not found' });
    return res.json(updated);
  } catch (err) {
    console.error('PUT /api/users/:id error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// DELETE: remove a user by ID
app.delete('/api/users/:id', async (req, res) => {
  try {
    const removed = await User.findByIdAndDelete(req.params.id);
    if (!removed) return res.status(404).json({ error: 'User not found' });
    return res.json({ message: 'User removed', removed });
  } catch (err) {
    console.error('DELETE /api/users/:id error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Health check
app.get('/', (_req, res) => {
  res.send('Users REST API is running');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));

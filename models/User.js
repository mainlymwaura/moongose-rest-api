// models/User.js
// Mongoose schema for a simple User model

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    // basic user fields
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true, // unique index
      lowercase: true,
      trim: true
    },
    age: { type: Number, min: 0 }
  },
  { timestamps: true } // createdAt, updatedAt
);

module.exports = mongoose.model('User', userSchema);

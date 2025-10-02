const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

// Middleware to verify JWT
const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ error: 'Invalid token' });
    req.userId = decoded.userId;
    next();
  });
};

// Get user profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add favorite
router.post('/favorites', authenticate, async (req, res) => {
  const { movieId } = req.body;
  try {
    const user = await User.findById(req.userId);
    if (!user.favorites.includes(movieId)) {
      user.favorites.push(movieId);
      await user.save();
    }
    res.json(user.favorites);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create watchlist
router.post('/watchlists', authenticate, async (req, res) => {
  const { name, movies } = req.body;
  try {
    const user = await User.findById(req.userId);
    user.watchlists.push({ name, movies: movies || [] });
    await user.save();
    res.json(user.watchlists);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add review
router.post('/reviews', authenticate, async (req, res) => {
  const { movieId, rating, comment } = req.body;
  try {
    const user = await User.findById(req.userId);
    user.reviews.push({ movieId, rating, comment });
    await user.save();
    res.json(user.reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
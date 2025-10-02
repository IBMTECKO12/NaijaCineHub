const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  favorites: [{ type: Number }], // TMDB movie IDs
  watchlists: [{ name: String, movies: [Number] }],
  reviews: [{ movieId: Number, rating: Number, comment: String }]
});

module.exports = mongoose.model('User', userSchema);
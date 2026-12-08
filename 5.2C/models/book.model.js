const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  author: { type: String, required: true },
  year: { type: Number, required: true },
  genre: { type: String, required: true },
  summary: { type: String, required: true },
  price: {
    type: mongoose.Schema.Types.Decimal128,
    required: true,
    get: value => value?.toString(),
  },
}, {
  id: false,
  versionKey: false,
  toObject: { getters: true, virtuals: false },
});

module.exports = mongoose.model('Book', bookSchema, 'books');

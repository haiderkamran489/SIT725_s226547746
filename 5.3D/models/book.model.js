const mongoose = require('mongoose');

const money = /^(0|[1-9]\d*)(\.\d{1,2})?$/;

function textField(name, maximum) {
  return {
    type: String,
    cast: [false, `${name} must be a string.`],
    trim: true,
    required: [true, `${name} is required.`],
    maxlength: [maximum, `${name} must be at most ${maximum} characters.`],
  };
}

function castPrice(value) {
  if (value == null || value instanceof mongoose.Types.Decimal128) return value;
  if (typeof value !== 'string' || !money.test(value)) throw new TypeError();
  return mongoose.Types.Decimal128.fromString(value);
}

const bookSchema = new mongoose.Schema({
  id: {
    type: String,
    cast: [false, 'id must be a string.'],
    required: [true, 'id is required.'],
    match: [/^b[1-9]\d*$/, 'id must be b followed by a positive integer, such as b42.'],
    unique: true,
    immutable: true,
  },
  title: textField('title', 200),
  author: textField('author', 120),
  year: {
    type: Number,
    cast: [false, 'year must be a number.'],
    required: [true, 'year is required.'],
    validate: {
      validator: year => Number.isInteger(year) && year >= 1 &&
        year <= new Date().getUTCFullYear(),
      message: 'year must be a whole number from 1 through the current year.',
    },
  },
  genre: textField('genre', 80),
  summary: textField('summary', 2000),
  price: {
    type: mongoose.Schema.Types.Decimal128,
    cast: [castPrice, 'price must be a non-negative AUD decimal string with at most two decimal places.'],
    required: [true, 'price is required.'],
    validate: {
      validator: value => money.test(value.toString()),
      message: 'price must be non-negative with at most two decimal places.',
    },
    get: value => value?.toString(),
  },
}, {
  id: false,
  strict: 'throw',
  versionKey: false,
  toObject: { getters: true, virtuals: false },
});

module.exports = mongoose.model('Book', bookSchema, 'books');
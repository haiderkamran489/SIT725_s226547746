const Book = require('../models/book.model');

async function getAllBooks() {
  const books = await Book.find({}, { _id: 0 }).sort({ id: 1 });
  return books.map(book => book.toObject());
}

async function getBookById(id) {
  const book = await Book.findOne({ id }, { _id: 0 });
  return book?.toObject() ?? null;
}

module.exports = { getAllBooks, getBookById };

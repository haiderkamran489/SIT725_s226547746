const Book = require('../models/book.model');

function serialize(book) {
  if (!book) return null;
  const { _id, ...data } = book.toObject();
  return data;
}

async function getAllBooks() {
  const books = await Book.find({}).sort({ id: 1 });
  return books.map(serialize);
}

async function getBookById(id) {
  return serialize(await Book.findOne({ id }));
}

async function createBook(fields) {
  return serialize(await Book.create(fields));
}

async function updateBook(id, fields) {
  // Validate every mutable field in the full PUT payload.
  await new Book(fields).validate(Object.keys(fields));

  const book = await Book.findOneAndUpdate(
    { id },
    { $set: fields },
    { new: true, runValidators: true }
  );
  return serialize(book);
}

module.exports = { getAllBooks, getBookById, createBook, updateBook };
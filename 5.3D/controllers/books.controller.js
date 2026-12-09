const mongoose = require('mongoose');
const booksService = require('../services/books.service');

async function getAllBooks(_req, res, next) {
  try {
    const books = await booksService.getAllBooks();
    res.status(200).json({
      statusCode: 200,
      data: books,
      message: 'Books retrieved.',
    });
  } catch (error) {
    next(error);
  }
}

async function getBookById(req, res, next) {
  try {
    const book = await booksService.getBookById(req.params.id);

    if (!book) {
      return res.status(404).json({
        statusCode: 404,
        data: null,
        message: 'Book not found.',
      });
    }

    res.status(200).json({
      statusCode: 200,
      data: book,
      message: 'Book retrieved.',
    });
  } catch (error) {
    next(error);
  }
}

const mutableFields = ['title', 'author', 'year', 'genre', 'summary', 'price'];

function reply(res, status, message, data = null) {
  return res.status(status).json({ statusCode: status, data, message });
}

function readWriteFields(req, res, creating) {
  const body = req.body;
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    reply(res, 400, 'Send a JSON object.');
    return null;
  }

  if (!creating && Object.hasOwn(body, 'id')) {
    reply(res, 400, 'id is immutable. Use the URL to identify the book.');
    return null;
  }

  const allowed = creating ? ['id', ...mutableFields] : mutableFields;
  if (Object.keys(body).some(key => !allowed.includes(key))) {
    reply(res, 400, `Unknown field. Allowed fields: ${allowed.join(', ')}.`);
    return null;
  }

  return Object.fromEntries(allowed.map(key => [key, body[key]]));
}

function handleWriteError(error, res, next) {
  if (error instanceof mongoose.Error.ValidationError) {
    const message = Object.values(error.errors).map(issue => issue.message).join(' ');
    return reply(res, 400, message);
  }
  if (error.code === 11000 && error.keyPattern?.id === 1) {
    return reply(res, 409, 'A book with this id already exists.');
  }
  return next(error);
}

async function createBook(req, res, next) {
  const fields = readWriteFields(req, res, true);
  if (!fields) return;

  try {
    const book = await booksService.createBook(fields);
    reply(res, 201, 'Book created.', book);
  } catch (error) {
    handleWriteError(error, res, next);
  }
}

async function updateBook(req, res, next) {
  const fields = readWriteFields(req, res, false);
  if (!fields) return;

  try {
    const book = await booksService.updateBook(req.params.id, fields);
    if (!book) return reply(res, 404, 'Book not found.');

    reply(res, 200, 'Book updated.', book);
  } catch (error) {
    handleWriteError(error, res, next);
  }
}

module.exports = { getAllBooks, getBookById, createBook, updateBook };

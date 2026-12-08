const booksService = require('../services/books.service');

function getAllBooks(_req, res) {
  res.status(200).json({
    statusCode: 200,
    data: booksService.getAllBooks(),
    message: 'Books retrieved.',
  });
}

function getBookById(req, res) {
  const book = booksService.getBookById(req.params.id);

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
}

module.exports = { getAllBooks, getBookById };
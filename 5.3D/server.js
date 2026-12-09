const express = require('express');
const mongoose = require('mongoose');
const path = require('node:path');
const booksRouter = require('./routes/books.routes');
const Book = require('./models/book.model');

const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/sit725_books_52c';
const port = Number(process.env.PORT || 3006);
const app = express();

function connectToDatabase() {
  return mongoose.connect(mongoUri, {
    family: 4,
    serverSelectionTimeoutMS: 5000,
  });
}

app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/books', express.json({ limit: '32kb' }), booksRouter);

app.use((error, _req, res, _next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ statusCode: 400, data: null, message: 'Invalid JSON body.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ statusCode: 413, data: null, message: 'JSON body exceeds 32 KB.' });
  }

  console.error('Book request failed:', error.name);
  res.status(500).json({
    statusCode: 500,
    data: null,
    message: 'Could not complete the book request.',
  });
});

async function start() {
  await connectToDatabase();
  await Book.init();
  console.log(`Connected to MongoDB database ${mongoose.connection.name}.`);
  app.listen(port, '127.0.0.1', () => {
    console.log(`Books catalogue running at http://127.0.0.1:${port}`);
  });
}

if (require.main === module) {
  start().catch(error => {
    console.error('Could not start the catalogue:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { connectToDatabase };
const express = require('express');
const mongoose = require('mongoose');
const path = require('node:path');
const booksRouter = require('./routes/books.routes');

const mongoUri = 'mongodb://localhost:27017/sit725_books_52c';
const port = Number(process.env.PORT || 3005);
const app = express();

function connectToDatabase() {
  return mongoose.connect(mongoUri, {
    family: 4,
    serverSelectionTimeoutMS: 5000,
  });
}

app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/books', booksRouter);

app.use((error, _req, res, _next) => {
  console.error('Book request failed:', error.message);
  res.status(500).json({
    statusCode: 500,
    data: null,
    message: 'Could not retrieve books.',
  });
});

async function start() {
  await connectToDatabase();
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

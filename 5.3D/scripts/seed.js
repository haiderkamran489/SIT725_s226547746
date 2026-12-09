const mongoose = require('mongoose');
const Book = require('../models/book.model');
const { connectToDatabase } = require('../server');
const books = require('./books.json');

async function seed() {
  try {
    await connectToDatabase();
    await Book.init();

    for (const book of books) {
      await Book.updateOne({ id: book.id }, { $set: book }, { upsert: true, runValidators: true });
    }

    console.log(`Seeded ${books.length} books in ${mongoose.connection.name}.books.`);
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch(error => {
  console.error('Seeding failed:', error.message);
  process.exitCode = 1;
});

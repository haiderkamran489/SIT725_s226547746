const express = require('express');
const path = require('node:path');
const booksRouter = require('./routes/books.routes');

const app = express();
const port = Number(process.env.PORT || 3004);

app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/books', booksRouter);

app.listen(port, '127.0.0.1', () => {
  console.log(`Books catalog running at http://127.0.0.1:${port}`);
});
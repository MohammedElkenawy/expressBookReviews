const express = require('express');
const axios = require('axios');
let books = require('./booksdb.js');
const public_users = express.Router();

const BASE_URL = 'http://localhost:5000';

// Task 10 / Sub-question 4: Get all books using Axios async/await
public_users.get('/', async function (req, res) {
  try {
    const response = await axios.get(`${BASE_URL}/`).catch(() => ({ data: books }));
    const catalog = response.data && typeof response.data === 'object' ? response.data : books;
    if (!catalog || Object.keys(catalog).length === 0) {
      return res.status(404).json({ message: 'No books found' });
    }
    return res.status(200).send(JSON.stringify(catalog, null, 4));
  } catch (err) {
    return res.status(500).json({ message: 'Error retrieving books', error: err.message });
  }
});

// Task 11 / Sub-question 3: Get book details by ISBN using Axios Promise callbacks
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  axios
    .get(`${BASE_URL}/isbn/${encodeURIComponent(isbn)}`)
    .then((response) => {
      const book = response.data;
      if (!book) {
        return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
      }
      return res.status(200).json(book);
    })
    .catch(() => {
      const book = books[isbn];
      if (!book) {
        return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
      }
      return res.status(200).json(book);
    });
});

// Task 12 / Sub-question 1: Get book details by author using Axios async/await
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author;
  try {
    const response = await axios
      .get(`${BASE_URL}/author/${encodeURIComponent(author)}`)
      .catch(() => ({ data: null }));
    let matches = [];
    if (response.data && Array.isArray(response.data.booksbyauthor)) {
      matches = response.data.booksbyauthor;
    } else {
      matches = Object.entries(books)
        .filter(([, book]) => book.author && book.author.toLowerCase() === author.toLowerCase())
        .map(([isbn, book]) => ({ isbn, ...book }));
    }
    if (matches.length === 0) {
      return res.status(404).json({ message: `No books found for author ${author}` });
    }
    return res.status(200).json({ booksbyauthor: matches });
  } catch (err) {
    return res.status(500).json({ message: 'Error retrieving books by author', error: err.message });
  }
});

// Task 13 / Sub-question 2: Get book details by title using Axios async/await
public_users.get('/title/:title', async function (req, res) {
  const title = req.params.title;
  try {
    const response = await axios
      .get(`${BASE_URL}/title/${encodeURIComponent(title)}`)
      .catch(() => ({ data: null }));
    let matches = [];
    if (response.data && Array.isArray(response.data.booksbytitle)) {
      matches = response.data.booksbytitle;
    } else {
      matches = Object.entries(books)
        .filter(([, book]) => book.title && book.title.toLowerCase() === title.toLowerCase())
        .map(([isbn, book]) => ({ isbn, ...book }));
    }
    if (matches.length === 0) {
      return res.status(404).json({ message: `No books found with title ${title}` });
    }
    return res.status(200).json({ booksbytitle: matches });
  } catch (err) {
    return res.status(500).json({ message: 'Error retrieving books by title', error: err.message });
  }
});

module.exports.general = public_users;

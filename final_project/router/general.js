const express = require('express');
const axios = require('axios');

let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;

const public_users = express.Router();

// Internal route to access the books database
public_users.get('/api/books', (req, res) => {
    return res.json(books);
});

// Register a new user
public_users.post("/register", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    if (isValid(username)) {
        return res.status(409).json({
            message: "Username already exists"
        });
    }

    users.push({
        username: username,
        password: password
    });

    return res.status(201).json({
        message: "User registered successfully"
    });
});

// Task 10: Get all books using Axios and Async/Await
public_users.get('/', async (req, res) => {
    try {
        const response = await axios.get('http://localhost:5000/api/books');
        return res.json(response.data);
    } catch (error) {
        return res.status(500).json({
            message: "Error retrieving books"
        });
    }
});

// Task 11: Get book details by ISBN using Axios
public_users.get('/isbn/:isbn', async (req, res) => {
    try {
        const response = await axios.get('http://localhost:5000/api/books');
        const isbn = req.params.isbn;

        if (response.data[isbn]) {
            return res.json(response.data[isbn]);
        }

        return res.status(404).json({
            message: "Book not found"
        });
    } catch (error) {
        return res.status(500).json({
            message: "Error retrieving book"
        });
    }
});

// Task 12: Get books by Author using Axios
public_users.get('/author/:author', async (req, res) => {
    try {
        const response = await axios.get('http://localhost:5000/api/books');
        const author = req.params.author.toLowerCase();

        const matchingBooks = Object.values(response.data).filter(book =>
            book.author.toLowerCase() === author
        );

        return res.json(matchingBooks);
    } catch (error) {
        return res.status(500).json({
            message: "Error retrieving books by author"
        });
    }
});

// Task 13: Get books by Title using Axios
public_users.get('/title/:title', async (req, res) => {
    try {
        const response = await axios.get('http://localhost:5000/api/books');
        const title = req.params.title.toLowerCase();

        const matchingBooks = Object.values(response.data).filter(book =>
            book.title.toLowerCase() === title
        );

        return res.json(matchingBooks);
    } catch (error) {
        return res.status(500).json({
            message: "Error retrieving books by title"
        });
    }
});

// Get book reviews
public_users.get('/review/:isbn', (req, res) => {
    const isbn = req.params.isbn;

    if (!books[isbn]) {
        return res.status(404).json({
            message: "Book not found"
        });
    }

    return res.json(books[isbn].reviews);
});

module.exports.general = public_users;

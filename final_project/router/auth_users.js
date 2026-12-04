const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username) => { //returns boolean
    //write code to check is the username is valid
    return users.some((user) => user.username === username) ; 
    
}

//returns boolean
//write code to check if username and password match the one we have in records.
const authenticatedUser = (username, password) => users.some((user) => 
    user.username === username && 
    user.password === password
); 



//only registered users can login
regd_users.post("/login", (req, res) => {

    //Destructuring
    const { username, password } = req.body;

    // Check if fields exist
    if (!username || !password) {
        return res.status(400).json({
            message: "Enter Username & Password"
        });
    }

    // Check credentials
    if (!authenticatedUser(username, password)) {
        return res.status(401).json({
            message: "Invalid username or password"
        });
    }

    // Create JWT
    const accessToken = jwt.sign(
        { username },
        "access",
        { expiresIn: "1h" }
    );

    // Store token in session
    req.session.authorization = {
        accessToken,
        username
    };

    return res.status(200).json({
        message: "User successfully logged in",
        token: accessToken
    });
});

// Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {

    const username = req.session.authorization.username;
    const isbn = req.params.isbn;
    const review = req.body.review;

    if (!books[isbn]) {
        return res.status(404).json({
            message: "Book not found"
        });
    }

    if (!review) {
        return res.status(400).json({
            message: "Review is required"
        });
    }

    books[isbn].reviews[username] = review;

    return res.status(200).json({
        message: "Review added successfully"
    });
});

// Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {

    const username = req.session.authorization.username;
    const isbn = req.params.isbn;

    if (!books[isbn]) {
        return res.status(404).json({
            message: "Book not found"
        });
    }

    if (!books[isbn].reviews[username]) {
        return res.status(404).json({
            message: "Review not found"
        });
    }

    delete books[isbn].reviews[username];

    return res.status(200).json({
        message: "Review deleted successfully"
    });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
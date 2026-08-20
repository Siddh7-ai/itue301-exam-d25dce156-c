const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const Book = require('./models/Book');
const Member = require('./models/Member');
const Borrowing = require('./models/Borrowing');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON body parser
app.use(cors());
app.use(express.json());

// ==========================================
// TASK 3: Custom requestLogger Middleware
// Logs format: [METHOD] [PATH] [TIMESTAMP]
// ==========================================
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${req.method}] ${req.path} [${timestamp}]`);
  next();
};

// Apply custom logger globally
app.use(requestLogger);

// In-Memory fallback datasets (for Task 3 requirement)
let initialBooks = [
  {
    _id: '1',
    title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
    author: 'Robert C. Martin',
    category: 'Computer Science',
    isbn: '978-0132350884',
    available: true
  },
  {
    _id: '2',
    title: 'Design Patterns: Elements of Reusable Object-Oriented Software',
    author: 'Erich Gamma, Richard Helm, Ralph Johnson, John Vlissides',
    category: 'Software Engineering',
    isbn: '978-0201633610',
    available: true
  },
  {
    _id: '3',
    title: 'The Pragmatic Programmer: Your Journey To Mastery',
    author: 'David Thomas, Andrew Hunt',
    category: 'Programming',
    isbn: '978-0135957059',
    available: false
  },
  {
    _id: '4',
    title: 'JavaScript: The Good Parts',
    author: 'Douglas Crockford',
    category: 'Web Development',
    isbn: '978-0596517748',
    available: true
  }
];

let initialBorrowings = [
  {
    _id: '101',
    memberName: 'Siddharthsinh Raulji',
    bookTitle: 'The Pragmatic Programmer: Your Journey To Mastery',
    borrowDate: '2026-08-01',
    returnDate: '2026-08-15',
    status: 'overdue'
  }
];

// ==========================================
// TASK 3 & 4: REST API Endpoints
// ==========================================

// GET /api/v1/books - Return all books
app.get('/api/v1/books', async (req, res, next) => {
  try {
    // If MongoDB is connected, attempt to fetch from DB
    if (mongoose.connection.readyState === 1) {
      const dbBooks = await Book.find({});
      if (dbBooks && dbBooks.length > 0) {
        return res.status(200).json({
          success: true,
          count: dbBooks.length,
          data: dbBooks
        });
      }
    }
    // Fallback to in-memory array if DB empty or disconnected
    return res.status(200).json({
      success: true,
      count: initialBooks.length,
      data: initialBooks
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/v1/borrowings - Return all borrowing records
app.get('/api/v1/borrowings', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState === 1) {
      const dbBorrowings = await Borrowing.find({})
        .populate('memberId', 'name email department')
        .populate('bookId', 'title author category');
      if (dbBorrowings && dbBorrowings.length > 0) {
        return res.status(200).json({
          success: true,
          count: dbBorrowings.length,
          data: dbBorrowings
        });
      }
    }
    return res.status(200).json({
      success: true,
      count: initialBorrowings.length,
      data: initialBorrowings
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/v1/borrowings - Create a new borrowing record
app.post('/api/v1/borrowings', async (req, res, next) => {
  try {
    const { memberName, bookTitle, borrowDate, returnDate, status } = req.body;

    // Basic validation check
    if (!memberName || !bookTitle || !borrowDate || !returnDate) {
      const error = new Error('Missing required fields: memberName, bookTitle, borrowDate, and returnDate are required.');
      error.statusCode = 400;
      return next(error);
    }

    const newBorrowing = {
      _id: String(Date.now()),
      memberName,
      bookTitle,
      borrowDate,
      returnDate,
      status: status || 'borrowed'
    };

    initialBorrowings.push(newBorrowing);

    return res.status(201).json({
      success: true,
      message: 'Borrowing record created successfully',
      data: newBorrowing
    });
  } catch (error) {
    next(error);
  }
});

// ==========================================
// TASK 5: MongoDB Schema Validation & Test Route
// Demonstrates Mongoose Schema Validation Failure Handling
// ==========================================
app.post('/api/v1/test-validation', async (req, res, next) => {
  try {
    // Attempting to create a Borrowing document with intentional missing or invalid data
    const invalidBorrowing = new Borrowing({
      status: req.body.status || 'invalid_status_enum' // Triggers Enum validation failure if invalid
    });
    await invalidBorrowing.save();
    res.status(201).json({ success: true, data: invalidBorrowing });
  } catch (error) {
    // Pass Mongoose validation error to the global error middleware
    next(error);
  }
});

// Seed sample books into MongoDB if connected
app.post('/api/v1/seed-books', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(500).json({ success: false, message: 'MongoDB not connected' });
    }
    await Book.deleteMany({});
    const createdBooks = await Book.insertMany([
      { title: 'Clean Code', author: 'Robert C. Martin', category: 'Software Engineering', isbn: '9780132350884', available: true },
      { title: 'Design Patterns', author: 'Erich Gamma', category: 'Software Engineering', isbn: '9780201633610', available: true },
      { title: 'The Pragmatic Programmer', author: 'David Thomas', category: 'Programming', isbn: '9780135957059', available: false }
    ]);
    res.status(201).json({ success: true, message: 'Database seeded with sample books!', data: createdBooks });
  } catch (error) {
    next(error);
  }
});

// Root welcome route
app.get('/', (req, res) => {
  res.json({
    message: 'Library Book Management System REST API (Set B)',
    endpoints: [
      'GET  /api/v1/books',
      'GET  /api/v1/borrowings',
      'POST /api/v1/borrowings',
      'POST /api/v1/test-validation'
    ]
  });
});

// ==========================================
// TASK 3: Global Error-Handling Middleware
// Must be defined LAST in the application
// ==========================================
app.use((err, req, res, next) => {
  console.error('API Error Captured:', err.message);

  const statusCode = err.statusCode || (err.name === 'ValidationError' ? 400 : 500);

  // Return clean, structured JSON response without raw stack trace
  res.status(statusCode).json({
    success: false,
    error: {
      message: err.message || 'Internal Server Error',
      status: statusCode
    }
  });
});

// Connect to MongoDB & Start Server
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/library_management_db';

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Successfully connected to MongoDB Database');
  })
  .catch((err) => {
    console.warn('MongoDB connection warning:', err.message);
    console.log('Server continuing with in-memory state fallback for Task 3 testing...');
  });

app.listen(PORT, () => {
  console.log(`Express Backend running on http://localhost:${PORT}`);
});

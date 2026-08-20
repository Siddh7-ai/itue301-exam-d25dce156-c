const dns = require('dns');
// Set custom DNS servers to bypass Windows DNS SRV lookup issues
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const mongoose = require('mongoose');
const Book = require('./models/Book');
const Member = require('./models/Member');
const Borrowing = require('./models/Borrowing');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/library_management_db';

async function seedDatabase() {
  try {
    console.log('Connecting to MongoDB Atlas URI...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB Atlas successfully!');

    // Clear existing data
    await Book.deleteMany({});
    await Member.deleteMany({});
    await Borrowing.deleteMany({});

    // 1. Create Books
    const books = await Book.insertMany([
      {
        title: 'Clean Code: A Handbook of Agile Software Craftsmanship',
        author: 'Robert C. Martin',
        category: 'Computer Science',
        isbn: '978-0132350884',
        available: true
      },
      {
        title: 'Design Patterns: Elements of Reusable Object-Oriented Software',
        author: 'Erich Gamma',
        category: 'Software Engineering',
        isbn: '978-0201633610',
        available: true
      },
      {
        title: 'The Pragmatic Programmer',
        author: 'David Thomas, Andrew Hunt',
        category: 'Programming',
        isbn: '978-0135957059',
        available: false
      }
    ]);
    console.log(`Inserted ${books.length} books into 'books' collection.`);

    // 2. Create Members
    const members = await Member.insertMany([
      {
        name: 'Siddharthsinh Raulji',
        email: 'siddharth@charusat.edu.in',
        phone: '+91 9876543210',
        department: 'Information Technology'
      },
      {
        name: 'Anjali Sharma',
        email: 'anjali@charusat.edu.in',
        phone: '+91 9876501234',
        department: 'Computer Engineering'
      }
    ]);
    console.log(`Inserted ${members.length} members into 'members' collection.`);

    // 3. Create Borrowings with References
    const borrowings = await Borrowing.insertMany([
      {
        memberId: members[0]._id,
        bookId: books[2]._id,
        borrowDate: new Date('2026-08-01'),
        returnDate: new Date('2026-08-15'),
        status: 'borrowed'
      }
    ]);
    console.log(`Inserted ${borrowings.length} borrowing record into 'borrowings' collection.`);

    console.log('\n✅ MongoDB Atlas database library_management_db is fully populated!');
  } catch (error) {
    console.error('Error seeding MongoDB database:', error.message);
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
}

seedDatabase();

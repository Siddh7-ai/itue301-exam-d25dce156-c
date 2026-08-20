const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

require('dotenv').config();
const mongoose = require('mongoose');
const Book = require('./models/Book');
const Member = require('./models/Member');
const Borrowing = require('./models/Borrowing');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/library_management_db';

async function viewDatabaseContents() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('====================================================');
    console.log('       MONGODB DATABASE: library_management_db     ');
    console.log('====================================================\n');

    const books = await Book.find({});
    console.log(`--- [COLLECTION: books] (${books.length} documents) ---`);
    console.log(JSON.stringify(books, null, 2));

    console.log('\n');
    const members = await Member.find({});
    console.log(`--- [COLLECTION: members] (${members.length} documents) ---`);
    console.log(JSON.stringify(members, null, 2));

    console.log('\n');
    const borrowings = await Borrowing.find({});
    console.log(`--- [COLLECTION: borrowings] (${borrowings.length} documents) ---`);
    console.log(JSON.stringify(borrowings, null, 2));

    console.log('\n====================================================');
  } catch (err) {
    console.error('Error fetching database contents:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
}

viewDatabaseContents();

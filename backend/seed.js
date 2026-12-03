/**
 * Database Seed Script
 * Run: node seed.js (or npm run seed)
 * Populates the book_inventory database with 12 sample books
 * including ratings, buy price, and rent price per day.
 */

require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Book = require('./models/Book');

// Helper: generate N random integer ratings in range [min, max]
const randomRatings = (n, min = 3, max = 5) =>
  Array.from({ length: n }, () => ({
    rating: Math.floor(Math.random() * (max - min + 1)) + min,
  }));

const computeAvg = (ratings) => {
  if (!ratings.length) return { averageRating: 0, ratingCount: 0 };
  const sum = ratings.reduce((a, r) => a + r.rating, 0);
  return {
    averageRating: Math.round((sum / ratings.length) * 10) / 10,
    ratingCount: ratings.length,
  };
};

const makeBook = (data, ratingsArr) => {
  const { averageRating, ratingCount } = computeAvg(ratingsArr);
  return { ...data, ratings: ratingsArr, averageRating, ratingCount };
};

const r1  = randomRatings(42, 3, 5);
const r2  = randomRatings(31, 3, 5);
const r3  = randomRatings(58, 2, 5);
const r4  = randomRatings(19, 3, 5);
const r5  = randomRatings(27, 4, 5);
const r6  = randomRatings(14, 3, 5);
const r7  = randomRatings(63, 3, 5);
const r8  = randomRatings(22, 3, 5);
const r9  = randomRatings(38, 2, 5);
const r10 = randomRatings(11, 4, 5);
const r11 = randomRatings(29, 2, 5);
const r12 = randomRatings(17, 3, 5);

const sampleBooks = [
  makeBook({
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '9780132350884',
    category: 'Programming',
    publisher: 'Prentice Hall',
    publicationYear: 2008,
    totalCopies: 10,
    availableCopies: 7,
    buyPrice: 499,
    rentPricePerDay: 15,
    description:
      'A handbook of agile software craftsmanship. Filled with practical wisdom on writing clean, readable, maintainable code.',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780132350884-M.jpg',
  }, r1),

  makeBook({
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt, David Thomas',
    isbn: '9780201616224',
    category: 'Programming',
    publisher: 'Addison-Wesley',
    publicationYear: 1999,
    totalCopies: 8,
    availableCopies: 5,
    buyPrice: 549,
    rentPricePerDay: 15,
    description:
      'From journeyman to master — a classic guide to practical software development techniques and philosophy.',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780201616224-M.jpg',
  }, r2),

  makeBook({
    title: 'Introduction to Algorithms',
    author: 'Thomas H. Cormen, Charles E. Leiserson',
    isbn: '9780262033848',
    category: 'Computer Science',
    publisher: 'MIT Press',
    publicationYear: 2009,
    totalCopies: 15,
    availableCopies: 10,
    buyPrice: 899,
    rentPricePerDay: 25,
    description:
      'Comprehensive textbook covering a broad range of algorithms in depth, widely used in universities worldwide.',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780262033848-M.jpg',
  }, r3),

  makeBook({
    title: 'Database System Concepts',
    author: 'Abraham Silberschatz, Henry F. Korth',
    isbn: '9780078022159',
    category: 'Database Management',
    publisher: 'McGraw-Hill Education',
    publicationYear: 2010,
    totalCopies: 12,
    availableCopies: 0,
    buyPrice: 749,
    rentPricePerDay: 20,
    description:
      'A foundational textbook for understanding database design, SQL, transactions, and system architecture.',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780078022159-M.jpg',
  }, r4),

  makeBook({
    title: 'Learning React',
    author: 'Alex Banks, Eve Porcello',
    isbn: '9781492051725',
    category: 'Web Development',
    publisher: "O'Reilly Media",
    publicationYear: 2020,
    totalCopies: 6,
    availableCopies: 4,
    buyPrice: 399,
    rentPricePerDay: 12,
    description:
      'A hands-on guide to building web applications using React and its ecosystem including hooks and context.',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9781492051725-M.jpg',
  }, r5),

  makeBook({
    title: 'Node.js Design Patterns',
    author: 'Mario Casciaro, Luciano Mammino',
    isbn: '9781839214110',
    category: 'Web Development',
    publisher: 'Packt Publishing',
    publicationYear: 2020,
    totalCopies: 7,
    availableCopies: 3,
    buyPrice: 449,
    rentPricePerDay: 12,
    description:
      'A comprehensive guide to designing and building enterprise-grade Node.js applications using proven patterns.',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9781839214110-M.jpg',
  }, r6),

  makeBook({
    title: 'Artificial Intelligence: A Modern Approach',
    author: 'Stuart Russell, Peter Norvig',
    isbn: '9780134610993',
    category: 'Artificial Intelligence',
    publisher: 'Pearson',
    publicationYear: 2020,
    totalCopies: 10,
    availableCopies: 6,
    buyPrice: 999,
    rentPricePerDay: 30,
    description:
      'The leading textbook in Artificial Intelligence. Used in over 1500 universities worldwide.',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780134610993-M.jpg',
  }, r7),

  makeBook({
    title: 'Deep Learning',
    author: 'Ian Goodfellow, Yoshua Bengio, Aaron Courville',
    isbn: '9780262035613',
    category: 'Artificial Intelligence',
    publisher: 'MIT Press',
    publicationYear: 2016,
    totalCopies: 5,
    availableCopies: 2,
    buyPrice: 799,
    rentPricePerDay: 25,
    description:
      'An introduction to a broad range of topics in deep learning, covering mathematical and conceptual background.',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780262035613-M.jpg',
  }, r8),

  makeBook({
    title: 'Discrete Mathematics and Its Applications',
    author: 'Kenneth H. Rosen',
    isbn: '9780073383095',
    category: 'Mathematics',
    publisher: 'McGraw-Hill Education',
    publicationYear: 2011,
    totalCopies: 20,
    availableCopies: 15,
    buyPrice: 649,
    rentPricePerDay: 18,
    description:
      'Covers essential discrete mathematics topics including logic, sets, functions, relations, and graph theory.',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780073383095-M.jpg',
  }, r9),

  makeBook({
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    isbn: '9780743273565',
    category: 'Fiction',
    publisher: 'Scribner',
    publicationYear: 1925,
    totalCopies: 8,
    availableCopies: 8,
    buyPrice: 199,
    rentPricePerDay: 8,
    description:
      'A novel set in the Jazz Age exploring themes of wealth, love, idealism and social upheaval in 1920s America.',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780743273565-M.jpg',
  }, r10),

  makeBook({
    title: 'Operating System Concepts',
    author: 'Abraham Silberschatz, Peter B. Galvin',
    isbn: '9781119800361',
    category: 'Computer Science',
    publisher: 'Wiley',
    publicationYear: 2018,
    totalCopies: 10,
    availableCopies: 0,
    buyPrice: 699,
    rentPricePerDay: 20,
    description:
      'Known as the "Dinosaur Book", this text covers the fundamental principles of modern operating systems.',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9781119800361-M.jpg',
  }, r11),

  makeBook({
    title: 'Computer Networks',
    author: 'Andrew S. Tanenbaum, David J. Wetherall',
    isbn: '9780132126953',
    category: 'Computer Science',
    publisher: 'Pearson',
    publicationYear: 2010,
    totalCopies: 9,
    availableCopies: 5,
    buyPrice: 599,
    rentPricePerDay: 18,
    description:
      'An in-depth study of computer networking covering physical, data link, network, transport, and application layers.',
    coverImage: 'https://covers.openlibrary.org/b/isbn/9780132126953-M.jpg',
  }, r12),
];

const seedDatabase = async () => {
  await connectDB();

  try {
    await Book.deleteMany({});
    console.log('🗑️   Cleared existing books');

    // insertMany bypasses pre-save hooks for the ratings array,
    // so we pre-compute averageRating & ratingCount above.
    const inserted = await Book.insertMany(sampleBooks);
    console.log(`✅  Inserted ${inserted.length} sample books successfully`);

    const categories = [...new Set(sampleBooks.map((b) => b.category))];
    console.log(`📚  Categories: ${categories.join(', ')}`);
    console.log('⭐  Ratings seeded with realistic sample data');
  } catch (error) {
    console.error(`❌  Seed error: ${error.message}`);
  } finally {
    await mongoose.connection.close();
    console.log('🔌  Database connection closed');
    process.exit(0);
  }
};

seedDatabase();

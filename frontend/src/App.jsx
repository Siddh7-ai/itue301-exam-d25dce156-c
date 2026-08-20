import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import BooksPage from './pages/BooksPage';
import BorrowPage from './pages/BorrowPage';

/**
 * Task 2 - Configure React Router with routes: /, /books, /borrow
 */
function App() {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/books" element={<BooksPage />} />
            <Route path="/borrow" element={<BorrowPage />} />
          </Routes>
        </main>
        <footer className="footer">
          <p>© 2026 Library Book Management System | ITUE301 Open-Book Practical Examination (Set B)</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;

import React from 'react';
import { NavLink } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

/**
 * Task 2 - Navigation Bar Component
 */
const Navbar = () => {
  return (
    <header className="navbar">
      <div className="nav-container">
        <NavLink to="/" className="nav-brand">
          <BookOpen size={20} color="#2563eb" />
          <span>Library Management System</span>
          <span className="nav-brand-tag">Set B</span>
        </NavLink>

        <nav>
          <ul className="nav-links">
            <li>
              <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/books" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Books Catalog
              </NavLink>
            </li>
            <li>
              <NavLink to="/borrow" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                Borrow Book
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;

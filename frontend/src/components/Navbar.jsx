import React from 'react';
import { NavLink } from 'react-router-dom';
import { Library, BookOpen, Clock } from 'lucide-react';

/**
 * Task 2 - Navigation Component using React Router links
 */
const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="nav-container">
        <NavLink to="/" className="nav-brand">
          <Library color="#60a5fa" size={24} />
          <span>LibManage</span>
        </NavLink>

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
              Borrow Form
            </NavLink>
          </li>
        </ul>
      </div>
    </nav>
  );
};

export default Navbar;

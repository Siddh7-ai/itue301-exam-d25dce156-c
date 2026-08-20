import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FileText, Database } from 'lucide-react';

const HomePage = () => {
  return (
    <div>
      <div style={{ textAlign: 'center', padding: '2.5rem 1rem 2rem' }}>
        <h1 className="page-title" style={{ fontSize: '2.2rem', color: '#0f172a' }}>
          Library Book Management System
        </h1>
        <p className="page-subtitle" style={{ fontSize: '1rem', maxWidth: '600px', margin: '0.5rem auto 1.75rem' }}>
          ITUE301 Advanced Web Development Frameworks — Open-Book Practical Examination (Set B). Digitized system for managing library books, member borrowing forms, and REST API records.
        </p>

        <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/books" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', width: 'auto', padding: '0.65rem 1.35rem' }}>
            <BookOpen size={17} /> View Books Catalog
          </Link>
          <Link to="/borrow" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', width: 'auto', padding: '0.65rem 1.35rem', backgroundColor: '#475569' }}>
            <FileText size={17} /> Open Borrowing Form
          </Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginTop: '1.5rem' }}>
        <div className="state-box" style={{ textAlign: 'left', padding: '1.5rem' }}>
          <BookOpen color="#2563eb" size={28} style={{ marginBottom: '0.75rem' }} />
          <h3 style={{ fontSize: '1.05rem', marginBottom: '0.4rem', color: '#0f172a' }}>Task 1 & 4 — Book Catalog</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Displays book availability with clean BookCard components populated asynchronously from the backend Express REST API.
          </p>
        </div>

        <div className="state-box" style={{ textAlign: 'left', padding: '1.5rem' }}>
          <FileText color="#166534" size={28} style={{ marginBottom: '0.75rem' }} />
          <h3 style={{ fontSize: '1.05rem', marginBottom: '0.4rem', color: '#0f172a' }}>Task 2 — React State Form</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Interactive controlled borrowing form using useState hooks with live input preview for Member Name, Book Title, and Dates.
          </p>
        </div>

        <div className="state-box" style={{ textAlign: 'left', padding: '1.5rem' }}>
          <Database color="#7c3aed" size={28} style={{ marginBottom: '0.75rem' }} />
          <h3 style={{ fontSize: '1.05rem', marginBottom: '0.4rem', color: '#0f172a' }}>Task 3 & 5 — Express & MongoDB</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
            Node.js Express backend with requestLogger middleware, global error handler, and Mongoose database validation schemas.
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;

import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, UserCheck, ShieldCheck } from 'lucide-react';

const HomePage = () => {
  return (
    <div>
      <div style={{ textAlign: 'center', padding: '3rem 1rem' }}>
        <h1 className="page-title" style={{ fontSize: '2.8rem' }}>
          Library Book Management System
        </h1>
        <p className="page-subtitle" style={{ fontSize: '1.1rem', maxWidth: '650px', margin: '0.5rem auto 2rem' }}>
          Welcome to the centralized Library Digitization Portal. Browse library books, track real-time availability, and submit book borrowing requests.
        </p>

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/books" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', width: 'auto', padding: '0.8rem 1.75rem' }}>
            <BookOpen size={18} /> View Available Books
          </Link>
          <Link to="/borrow" className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', width: 'auto', padding: '0.8rem 1.75rem', background: '#475569' }}>
            <UserCheck size={18} /> Borrow a Book
          </Link>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
        <div className="state-box">
          <BookOpen color="#60a5fa" size={32} style={{ marginBottom: '1rem' }} />
          <h3 style={{ marginBottom: '0.5rem', color: '#fff' }}>Digital Book Catalog</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Search and view details of all digitized library books with real-time status updates.
          </p>
        </div>

        <div className="state-box">
          <UserCheck color="#10b981" size={32} style={{ marginBottom: '1rem' }} />
          <h3 style={{ marginBottom: '0.5rem', color: '#fff' }}>Seamless Borrowing</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Interactive controlled borrowing form with instantaneous live input state reflection.
          </p>
        </div>

        <div className="state-box">
          <ShieldCheck color="#a78bfa" size={32} style={{ marginBottom: '1rem' }} />
          <h3 style={{ marginBottom: '0.5rem', color: '#fff' }}>REST API & MongoDB</h3>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Powered by Node.js, Express REST endpoints, and Mongoose database validation.
          </p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;

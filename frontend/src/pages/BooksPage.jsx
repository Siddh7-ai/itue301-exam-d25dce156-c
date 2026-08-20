import React, { useState, useEffect } from 'react';
import BookCard from '../components/BookCard';

/**
 * Task 4 - REST API Consumption in React
 * Fetches GET /api/v1/books using useEffect asynchronously
 */
const BooksPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch('/api/v1/books');
        
        if (!response.ok) {
          throw new Error(`Server returned HTTP status ${response.status}`);
        }

        const result = await response.json();
        
        if (result.success && Array.isArray(result.data)) {
          setData(result.data);
        } else if (Array.isArray(result)) {
          setData(result);
        } else {
          throw new Error('Invalid format returned from API server');
        }
      } catch (err) {
        console.error('Error fetching books:', err);
        setError(err.message || 'Failed to connect to backend server.');
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  return (
    <div>
      <h1 className="page-title">Books Catalog</h1>
      <p className="page-subtitle">Available library books fetched dynamically from the Express REST API (/api/v1/books).</p>

      {/* State 1: Loading State */}
      {loading && (
        <div className="state-box">
          <p className="loading-text">Loading books list from server...</p>
        </div>
      )}

      {/* State 2: Error State */}
      {error && !loading && (
        <div className="state-box" style={{ borderColor: '#fecaca', backgroundColor: '#fff5f5' }}>
          <p className="error-text">Unable to load books: {error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="btn-primary" 
            style={{ width: 'auto', marginTop: '1rem', padding: '0.45rem 1rem', fontSize: '0.85rem' }}
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* State 3: Data Display State */}
      {!loading && !error && (
        <>
          {data.length === 0 ? (
            <div className="state-box">
              <p style={{ color: 'var(--text-secondary)' }}>No books currently available in the database.</p>
            </div>
          ) : (
            <div className="books-grid">
              {data.map((book) => (
                <BookCard
                  key={book._id || book.isbn || book.title}
                  title={book.title}
                  author={book.author}
                  category={book.category}
                  available={book.available}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BooksPage;

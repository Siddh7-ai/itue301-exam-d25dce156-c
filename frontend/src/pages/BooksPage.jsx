import React, { useState, useEffect } from 'react';
import BookCard from '../components/BookCard';

/**
 * Task 4 - REST API Consumption in React
 * Consumes GET /api/v1/books from Express backend
 */
const BooksPage = () => {
  // Task 4 Requirement: Maintain three states - data, loading, error
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Asynchronous API fetch function
    const fetchBooks = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch('/api/v1/books');
        
        if (!response.ok) {
          throw new Error(`Server returned status code: ${response.status}`);
        }

        const result = await response.json();
        
        // Extract array from API response structure
        if (result.success && Array.isArray(result.data)) {
          setData(result.data);
        } else if (Array.isArray(result)) {
          setData(result);
        } else {
          throw new Error('Unexpected response format received from API');
        }
      } catch (err) {
        console.error('Error fetching books:', err);
        setError(err.message || 'Failed to fetch book records from backend server.');
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  return (
    <div>
      <h1 className="page-title">Books Catalog</h1>
      <p className="page-subtitle">Real-time book listings fetched asynchronously from Express REST API.</p>

      {/* State 1: Loading Indicator */}
      {loading && (
        <div className="state-box">
          <p className="loading-text">⏳ Loading library books from server, please wait...</p>
        </div>
      )}

      {/* State 2: Error Message */}
      {error && !loading && (
        <div className="state-box" style={{ borderColor: 'rgba(239, 68, 68, 0.4)' }}>
          <p className="error-text">❌ Error: {error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="btn-primary" 
            style={{ width: 'auto', marginTop: '1rem', padding: '0.5rem 1.25rem' }}
          >
            Retry Fetching
          </button>
        </div>
      )}

      {/* State 3: Data Display */}
      {!loading && !error && (
        <>
          {data.length === 0 ? (
            <div className="state-box">
              <p style={{ color: 'var(--text-secondary)' }}>No books found in the library database.</p>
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

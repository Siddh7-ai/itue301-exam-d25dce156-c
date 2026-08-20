import React, { useState } from 'react';
import { Send } from 'lucide-react';

/**
 * Task 2 - React Routing and State Management (Borrowing Form)
 */
const BorrowPage = () => {
  // Controlled form state variables
  const [memberName, setMemberName] = useState('');
  const [selectedBook, setSelectedBook] = useState('');
  const [borrowDate, setBorrowDate] = useState('');
  const [returnDate, setReturnDate] = useState('');

  const [submitStatus, setSubmitStatus] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    const formData = {
      memberName,
      bookTitle: selectedBook,
      borrowDate,
      returnDate,
      status: 'borrowed'
    };

    try {
      const response = await fetch('/api/v1/borrowings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setSubmitStatus({ type: 'success', message: 'Borrowing record successfully saved!' });
        setMemberName('');
        setSelectedBook('');
        setBorrowDate('');
        setReturnDate('');
      } else {
        throw new Error(result.error?.message || 'Failed to submit borrowing request');
      }
    } catch (err) {
      setSubmitStatus({ type: 'error', message: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="page-title">Library Borrowing Form</h1>
      <p className="page-subtitle">Submit borrowing requests using React controlled component inputs (Task 2).</p>

      <div className="form-card">
        {submitStatus && (
          <div 
            className="state-box" 
            style={{ 
              marginBottom: '1.25rem', 
              padding: '0.85rem',
              backgroundColor: submitStatus.type === 'success' ? '#dcfce7' : '#fee2e2',
              borderColor: submitStatus.type === 'success' ? '#bbf7d0' : '#fecaca' 
            }}
          >
            {submitStatus.type === 'success' ? (
              <p className="loading-text" style={{ color: '#166534' }}>✓ {submitStatus.message}</p>
            ) : (
              <p className="error-text" style={{ color: '#991b1b' }}>❌ {submitStatus.message}</p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="memberName">Member Name *</label>
            <input
              id="memberName"
              type="text"
              className="form-input"
              placeholder="e.g. Siddharthsinh Raulji"
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="bookTitle">Select Book *</label>
            <select
              id="bookTitle"
              className="form-select"
              value={selectedBook}
              onChange={(e) => setSelectedBook(e.target.value)}
              required
            >
              <option value="">-- Select a book from list --</option>
              <option value="Clean Code: A Handbook of Agile Software Craftsmanship">Clean Code: A Handbook of Agile Software Craftsmanship</option>
              <option value="Design Patterns: Elements of Reusable Object-Oriented Software">Design Patterns: Elements of Reusable Object-Oriented Software</option>
              <option value="The Pragmatic Programmer">The Pragmatic Programmer</option>
              <option value="JavaScript: The Good Parts">JavaScript: The Good Parts</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="borrowDate">Borrow Date *</label>
            <input
              id="borrowDate"
              type="date"
              className="form-input"
              value={borrowDate}
              onChange={(e) => setBorrowDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="returnDate">Return Date *</label>
            <input
              id="returnDate"
              type="date"
              className="form-input"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              required
            />
          </div>

          {/* Task 2 Requirement: Display live preview of state changes */}
          <div className="live-preview-box">
            <h4>Form State Live Preview (useState)</h4>
            <p><strong>Member Name:</strong> {memberName || '—'}</p>
            <p><strong>Selected Book:</strong> {selectedBook || '—'}</p>
            <p><strong>Borrowing Duration:</strong> {borrowDate ? `${borrowDate} to ${returnDate || '...'}` : '—'}</p>
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ marginTop: '1.35rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem' }}
            disabled={isSubmitting}
          >
            <Send size={16} /> {isSubmitting ? 'Submitting...' : 'Submit Borrowing Form'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BorrowPage;

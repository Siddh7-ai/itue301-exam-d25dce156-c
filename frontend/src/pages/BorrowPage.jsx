import React, { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';

/**
 * Task 2 - React Controlled Form and State Management
 */
const BorrowPage = () => {
  // Task 2 Requirement: Form controlled state values managed using useState
  const [memberName, setMemberName] = useState('');
  const [selectedBook, setSelectedBook] = useState('');
  const [borrowDate, setBorrowDate] = useState('');
  const [returnDate, setReturnDate] = useState('');

  // Submission feedback states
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
        setSubmitStatus({ type: 'success', message: 'Borrowing record successfully submitted!' });
        // Reset form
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
      <h1 className="page-title">Book Borrowing Form</h1>
      <p className="page-subtitle">Submit library member borrowing requests using controlled React components.</p>

      <div className="form-card">
        {submitStatus && (
          <div 
            className="state-box" 
            style={{ 
              marginBottom: '1.5rem', 
              padding: '1rem',
              borderColor: submitStatus.type === 'success' ? '#10b981' : '#ef4444' 
            }}
          >
            {submitStatus.type === 'success' ? (
              <p className="loading-text" style={{ color: '#10b981' }}>✓ {submitStatus.message}</p>
            ) : (
              <p className="error-text">❌ {submitStatus.message}</p>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Input 1: Member Name */}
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

          {/* Input 2: Book Title */}
          <div className="form-group">
            <label htmlFor="bookTitle">Book Title *</label>
            <select
              id="bookTitle"
              className="form-select"
              value={selectedBook}
              onChange={(e) => setSelectedBook(e.target.value)}
              required
            >
              <option value="">-- Select a Book --</option>
              <option value="Clean Code: A Handbook of Agile Software Craftsmanship">Clean Code: A Handbook of Agile Software Craftsmanship</option>
              <option value="Design Patterns: Elements of Reusable Object-Oriented Software">Design Patterns: Elements of Reusable Object-Oriented Software</option>
              <option value="The Pragmatic Programmer: Your Journey To Mastery">The Pragmatic Programmer: Your Journey To Mastery</option>
              <option value="JavaScript: The Good Parts">JavaScript: The Good Parts</option>
            </select>
          </div>

          {/* Input 3: Borrow Date */}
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

          {/* Input 4: Return Date */}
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
            <h4 style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#60a5fa', marginBottom: '0.5rem' }}>
              ⚡ Live State Preview (useState)
            </h4>
            <p style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>
              <strong>Member:</strong> {memberName || '—'}
            </p>
            <p style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>
              <strong>Selected Book:</strong> {selectedBook || '—'}
            </p>
            <p style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>
              <strong>Borrow Window:</strong> {borrowDate ? `${borrowDate} to ${returnDate || '...'}` : '—'}
            </p>
          </div>

          <button 
            type="submit" 
            className="btn-primary" 
            style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            disabled={isSubmitting}
          >
            <Send size={18} /> {isSubmitting ? 'Submitting Record...' : 'Submit Borrowing Record'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BorrowPage;

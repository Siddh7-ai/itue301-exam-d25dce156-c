import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

/**
 * Task 1 - Reusable BookCard Component
 * Accepts props: title, author, category, available
 */
const BookCard = ({ title, author, category, available }) => {
  return (
    <div className="book-card">
      <div>
        <div className="book-category">{category || 'General'}</div>
        <h3 className="book-title">{title}</h3>
        <p className="book-author">Author: {author}</p>
      </div>

      <div>
        {/* Task 1 Requirement: Visual badge based on available status boolean */}
        {available ? (
          <span className="badge badge-available">
            <CheckCircle2 size={13} /> Available
          </span>
        ) : (
          <span className="badge badge-unavailable">
            <XCircle size={13} /> Not Available
          </span>
        )}
      </div>
    </div>
  );
};

export default BookCard;

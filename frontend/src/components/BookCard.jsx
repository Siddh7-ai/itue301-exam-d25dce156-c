import React from 'react';
import { BookOpen, CheckCircle, XCircle } from 'lucide-react';

/**
 * Task 1 - Reusable BookCard Component
 * Props required: title, author, category, available
 */
const BookCard = ({ title, author, category, available }) => {
  return (
    <div className="book-card">
      <div>
        <div className="book-category">{category || 'General'}</div>
        <h3 className="book-title">{title}</h3>
        <p className="book-author">by {author}</p>
      </div>

      <div>
        {/* Task 1 Requirement: Different visual appearance based on availability boolean */}
        {available ? (
          <span className="badge badge-available">
            <CheckCircle size={14} /> Available
          </span>
        ) : (
          <span className="badge badge-unavailable">
            <XCircle size={14} /> Not Available
          </span>
        )}
      </div>
    </div>
  );
};

export default BookCard;

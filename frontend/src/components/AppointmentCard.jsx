import './AppointmentCard.css';

const STATUS_COLOR_MAP = {
  booked: {
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    borderColor: '#bfdbfe',
  },
  'checked-in': {
    backgroundColor: '#f0fdfa',
    color: '#0f766e',
    borderColor: '#99f6e4',
  },
  'in-consultation': {
    backgroundColor: '#fff7ed',
    color: '#c2410c',
    borderColor: '#fed7aa',
  },
  completed: {
    backgroundColor: '#f0fdf4',
    color: '#15803d',
    borderColor: '#bbf7d0',
  },
  cancelled: {
    backgroundColor: '#f3f4f6',
    color: '#4b5563',
    borderColor: '#d1d5db',
  },
};

const DEFAULT_STATUS_STYLE = {
  backgroundColor: '#f8fafc',
  color: '#486581',
  borderColor: '#dbe3ec',
};

/**
 * Formats a date input (ISO string, YYYY-MM-DD, or Date) as DD/MM/YYYY.
 */
function formatDateDDMMYYYY(value) {
  if (!value) return '—';

  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
      return trimmed;
    }

    const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (isoMatch) {
      const [, year, month, day] = isoMatch;
      return `${day}/${month}/${year}`;
    }
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return String(value);
  }

  const day = String(parsed.getDate()).padStart(2, '0');
  const month = String(parsed.getMonth() + 1).padStart(2, '0');
  const year = parsed.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Presentational card displaying a single clinic appointment and an optional
 * cancel action when the appointment is currently booked.
 */
function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const statusStyle = STATUS_COLOR_MAP[status] ?? DEFAULT_STATUS_STYLE;
  const formattedDate = formatDateDDMMYYYY(date);
  const formattedFee =
    fee === undefined || fee === null || fee === ''
      ? '—'
      : typeof fee === 'number'
        ? `₹${fee}`
        : fee;

  const handleCancelClick = () => {
    if (typeof onCancel === 'function') {
      onCancel(appointmentNo);
    }
  };

  return (
    <article className="appointment-card">
      <div className="appointment-card-header">
        <div className="appointment-identity">
          <span className="appointment-no">Appointment #{appointmentNo}</span>
          <h3 className="appointment-doctor">{doctorName}</h3>
        </div>

        <div className="appointment-badges">
          {visitType === 'video' && (
            <span className="visit-video-tag">VIDEO</span>
          )}
          <span className="status-badge" style={statusStyle}>
            {status}
          </span>
        </div>
      </div>

      <div className="appointment-details">
        <div className="detail-item">
          <span className="detail-label">Date</span>
          <span className="detail-value">{formattedDate}</span>
        </div>

        <div className="detail-item">
          <span className="detail-label">Time Slot</span>
          <span className="detail-value">{timeSlot}</span>
        </div>

        <div className="detail-item">
          <span className="detail-label">Visit Type</span>
          <span className="detail-value">{visitType}</span>
        </div>

        <div className="detail-item">
          <span className="detail-label">Consultation Fee</span>
          <span className="detail-value">{formattedFee}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="appointment-card-actions">
          <button
            type="button"
            className="btn-cancel-appointment"
            onClick={handleCancelClick}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}

export default AppointmentCard;

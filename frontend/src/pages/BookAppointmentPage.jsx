import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './BookAppointmentPage.css';

const TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function getTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Allows authenticated patients to book an in-person or video clinic appointment.
 */
function BookAppointmentPage() {
  const { token } = useAuth();

  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [doctorsError, setDoctorsError] = useState('');

  const [formError, setFormError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const todayDate = getTodayDateString();

  useEffect(() => {
    let isMounted = true;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setDoctorsError('');
      try {
        const headers = token ? { Authorization: `Bearer ${token}` } : {};
        const response = await axios.get('/api/v1/doctors', { headers });
        const doctorList = Array.isArray(response.data)
          ? response.data
          : response.data?.doctors ?? response.data?.data ?? [];

        if (isMounted) {
          setDoctors(doctorList);
        }
      } catch (err) {
        if (isMounted) {
          setDoctorsError(
            err.response?.data?.message ||
              'Unable to load doctors. Please try again later.'
          );
        }
      } finally {
        if (isMounted) {
          setLoadingDoctors(false);
        }
      }
    }

    fetchDoctors();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const selectedDoctor = doctors.find(
    (item) => String(item._id ?? item.id) === String(doctor)
  );

  // Derive payable fee during render instead of storing it in useState
  const baseFee = Number(selectedDoctor?.consultationFee);
  const payableFee =
    selectedDoctor && !Number.isNaN(baseFee)
      ? visitType === 'video'
        ? Math.round(baseFee * 0.8)
        : baseFee
      : null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setBookingSuccess('');

    if (!doctor || !date || !timeSlot || !visitType) {
      setFormError('Please fill in doctor, date, time slot, and visit type.');
      return;
    }

    if (date < todayDate) {
      setFormError('Past dates cannot be selected. Please choose today or a future date.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post(
        '/api/v1/appointments',
        {
          doctorId: doctor,
          date,
          timeSlot,
          visitType,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const appointmentNo =
        response.data?.appointmentNo ??
        response.data?.appointment?.appointmentNo ??
        response.data?.data?.appointmentNo;

      setBookingSuccess(
        appointmentNo
          ? `Appointment confirmed. Appointment No: ${appointmentNo}`
          : 'Appointment booked successfully.'
      );
    } catch (err) {
      setFormError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Failed to book appointment. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="booking-page" aria-labelledby="booking-heading">
      <div className="booking-grid">
        <aside className="booking-summary-panel">
          <div className="clinic-pill">Patient Appointment Portal</div>
          <h1 id="booking-heading" className="booking-title">
            Book a Clinic Consultation
          </h1>
          <p className="booking-subtitle">
            Choose your preferred specialist, consultation date, morning slot,
            and visit mode.
          </p>

          <div className="fee-preview-card" aria-live="polite">
            <span className="fee-preview-label">Consultation Fee Summary</span>
            {payableFee !== null ? (
              <>
                <p className="fee-preview-amount">Payable fee: ₹{payableFee}</p>
                <p className="fee-preview-note">
                  {visitType === 'video'
                    ? 'Includes 20% video consultation discount.'
                    : 'Standard in-person clinic consultation fee.'}
                </p>
              </>
            ) : (
              <>
                <p className="fee-preview-amount">Select a doctor</p>
                <p className="fee-preview-note">
                  Payable fee updates automatically based on doctor and visit type.
                </p>
              </>
            )}
          </div>

          <ul className="booking-guide-list">
            <li>
              <span className="highlight-dot" aria-hidden="true" />
              <span>Morning consultations available from 09:00 to 12:30.</span>
            </li>
            <li>
              <span className="highlight-dot" aria-hidden="true" />
              <span>Video consultations include a 20% fee discount.</span>
            </li>
            <li>
              <span className="highlight-dot" aria-hidden="true" />
              <span>Final fee is verified securely by the MediSlot server.</span>
            </li>
          </ul>
        </aside>

        <div className="booking-card">
          <div className="booking-card-header">
            <h2>Appointment Details</h2>
            <p>All fields below are required to confirm your booking.</p>
          </div>

          <form onSubmit={handleSubmit} className="booking-form" noValidate>
            {doctorsError && (
              <div className="alert alert-error" role="alert">
                {doctorsError}
              </div>
            )}

            {formError && (
              <div className="alert alert-error" role="alert">
                {formError}
              </div>
            )}

            {bookingSuccess && (
              <div className="alert alert-success" role="status">
                {bookingSuccess}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="doctor">Select Doctor</label>
              <select
                id="doctor"
                name="doctor"
                value={doctor}
                onChange={(e) => setDoctor(e.target.value)}
                disabled={loadingDoctors || Boolean(doctorsError)}
                required
              >
                <option value="">
                  {loadingDoctors
                    ? 'Loading doctors...'
                    : '-- Choose a doctor --'}
                </option>
                {doctors.map((doc) => {
                  const id = doc._id ?? doc.id;
                  return (
                    <option key={id} value={id}>
                      {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="form-row-two">
              <div className="form-group">
                <label htmlFor="date">Appointment Date</label>
                <input
                  id="date"
                  name="date"
                  type="date"
                  min={todayDate}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="timeSlot">Time Slot</label>
                <select
                  id="timeSlot"
                  name="timeSlot"
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  required
                >
                  <option value="">-- Select a time slot --</option>
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Visit Type</label>
              <div className="visit-type-options">
                <label
                  className={`visit-type-option${
                    visitType === 'in-person' ? ' visit-type-option-selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="visitType"
                    value="in-person"
                    checked={visitType === 'in-person'}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  <span>
                    <span className="visit-type-title">In-person</span>
                    <span className="visit-type-desc">Visit clinic in person</span>
                  </span>
                </label>

                <label
                  className={`visit-type-option${
                    visitType === 'video' ? ' visit-type-option-selected' : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="visitType"
                    value="video"
                    checked={visitType === 'video'}
                    onChange={(e) => setVisitType(e.target.value)}
                  />
                  <span>
                    <span className="visit-type-title">Video</span>
                    <span className="visit-type-desc">Online consultation (20% off)</span>
                  </span>
                </label>
              </div>
            </div>

            {payableFee !== null && (
              <div className="alert alert-info" aria-live="polite">
                <strong>Payable fee: ₹{payableFee}</strong>
              </div>
            )}

            <button
              type="submit"
              className="btn-primary btn-full"
              disabled={isSubmitting || loadingDoctors}
            >
              {isSubmitting ? 'Booking Appointment...' : 'Book Appointment'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default BookAppointmentPage;

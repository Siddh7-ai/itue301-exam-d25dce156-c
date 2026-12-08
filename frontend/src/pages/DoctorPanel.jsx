import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import './DoctorPanel.css';

const NEXT_STATUS_MAP = {
  booked: { next: 'checked-in', label: 'Mark Checked-in' },
  'checked-in': { next: 'in-consultation', label: 'Start Consultation' },
  'in-consultation': { next: 'completed', label: 'Mark Completed' },
};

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

function formatDateDDMMYYYY(value) {
  if (!value) return '—';

  if (typeof value === 'string') {
    const trimmed = value.trim();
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
 * Lazy-loaded role-protected workspace for doctors to manage assigned
 * appointments sequentially and toggle clinic availability.
 */
function DoctorPanel() {
  const { token, user, role, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [doctorProfile, setDoctorProfile] = useState(null);
  const [doctorsDirectory, setDoctorsDirectory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [infoNotice, setInfoNotice] = useState('');

  const [updatingAppointmentId, setUpdatingAppointmentId] = useState(null);
  const [updatingDoctorId, setUpdatingDoctorId] = useState(null);

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  const handleUnauthorized = () => {
    logout();
    navigate('/', { replace: true });
  };

  useEffect(() => {
    let isMounted = true;

    async function loadDoctorWorkspace() {
      setLoading(true);
      setError('');
      setInfoNotice('');

      try {
        const [apptsResponse, doctorsResponse] = await Promise.all([
          axios.get('/api/v1/appointments/doctor', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get('/api/v1/doctors', {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        if (!isMounted) return;

        const apptsList = Array.isArray(apptsResponse.data)
          ? apptsResponse.data
          : apptsResponse.data?.appointments ?? [];

        const dirList = Array.isArray(doctorsResponse.data)
          ? doctorsResponse.data
          : doctorsResponse.data?.doctors ?? [];

        setAppointments(apptsList);
        setDoctorProfile(apptsResponse.data?.doctor ?? null);
        setDoctorsDirectory(dirList);

        if (apptsResponse.data?.message) {
          setInfoNotice(apptsResponse.data.message);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          handleUnauthorized();
          return;
        }
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              'Unable to load doctor workspace. Please try again.'
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadDoctorWorkspace();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleAdvanceStatus = async (appointment) => {
    const transition = NEXT_STATUS_MAP[appointment.status];
    if (!transition) return;

    setError('');
    setSuccessMessage('');
    setUpdatingAppointmentId(appointment._id);

    try {
      const response = await axios.patch(
        `/api/v1/appointments/${appointment._id}/status`,
        { status: transition.next },
        { headers: authHeaders }
      );

      const updated = response.data?.appointment ?? response.data;

      setAppointments((prev) =>
        prev.map((item) => {
          if (item._id !== appointment._id) return item;
          return {
            ...item,
            ...updated,
            patientId:
              updated?.patientId && typeof updated.patientId === 'object'
                ? updated.patientId
                : item.patientId,
            doctorId:
              updated?.doctorId && typeof updated.doctorId === 'object'
                ? updated.doctorId
                : item.doctorId,
            status: updated?.status ?? transition.next,
          };
        })
      );

      setSuccessMessage(
        `Appointment #${appointment.appointmentNo} updated to "${transition.next}".`
      );
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(
        err.response?.data?.message ||
          'Unable to update appointment status. Please try again.'
      );
    } finally {
      setUpdatingAppointmentId(null);
    }
  };

  const handleToggleAvailability = async (doctor) => {
    setError('');
    setSuccessMessage('');
    setUpdatingDoctorId(doctor._id);

    try {
      const patchResponse = await axios.patch(
        `/api/v1/doctors/${doctor._id}`,
        {},
        { headers: authHeaders }
      );

      const updatedDoctor = patchResponse.data?.doctor;

      if (doctorProfile && doctorProfile._id === doctor._id && updatedDoctor) {
        setDoctorProfile(updatedDoctor);
      }

      // Refresh doctor directory so client state reflects invalidated/updated cache
      const refreshedDirectoryResponse = await axios.get('/api/v1/doctors', {
        headers: authHeaders,
      });

      const refreshedList = Array.isArray(refreshedDirectoryResponse.data)
        ? refreshedDirectoryResponse.data
        : refreshedDirectoryResponse.data?.doctors ?? [];

      setDoctorsDirectory(refreshedList);

      const availabilityLabel = updatedDoctor?.isAvailable
        ? 'Available'
        : 'Unavailable';
      setSuccessMessage(
        `${updatedDoctor?.name || doctor.name} is now ${availabilityLabel}. Doctor directory refreshed.`
      );
    } catch (err) {
      if (err.response?.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(
        err.response?.data?.message ||
          'Unable to update doctor availability. Please try again.'
      );
    } finally {
      setUpdatingDoctorId(null);
    }
  };

  const doctorsToControl = doctorProfile ? [doctorProfile] : doctorsDirectory;

  return (
    <section className="doctor-panel" aria-labelledby="doctor-panel-heading">
      <div className="doctor-panel-header">
        <div>
          <span className="page-tag page-tag-doctor">Doctor Workspace</span>
          <h1 id="doctor-panel-heading">Doctor Panel</h1>
          <p className="doctor-panel-subtitle">
            Signed in as <strong>{user?.name || user?.email}</strong> ({role}).
            Manage availability and advance assigned consultations sequentially.
          </p>
        </div>

        {!loading && (
          <div className="appointments-count">
            Assigned Appointments: {appointments.length}
          </div>
        )}
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="alert alert-success" role="status">
          {successMessage}
        </div>
      )}

      {infoNotice && (
        <div className="alert alert-info" role="status">
          {infoNotice}
        </div>
      )}

      {loading ? (
        <div className="appointments-state-box" role="status">
          Loading doctor workspace...
        </div>
      ) : (
        <>
          <div className="section-heading-row">
            <h2>Availability Control</h2>
          </div>

          {doctorsToControl.length === 0 ? (
            <div className="appointments-state-box">
              No doctor profiles found in the clinic directory.
            </div>
          ) : (
            <div className="doctor-controls-grid">
              {doctorsToControl.map((doc) => (
                <div key={doc._id} className="availability-card">
                  <div className="availability-card-info">
                    <h2>{doc.name}</h2>
                    <span className="availability-card-meta">
                      {doc.specialization} · ₹{doc.consultationFee}
                    </span>
                    <span
                      className={`availability-pill ${
                        doc.isAvailable
                          ? 'availability-pill-on'
                          : 'availability-pill-off'
                      }`}
                    >
                      {doc.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>

                  <button
                    type="button"
                    className="btn-toggle-availability"
                    disabled={updatingDoctorId === doc._id}
                    onClick={() => handleToggleAvailability(doc)}
                  >
                    {updatingDoctorId === doc._id
                      ? 'Updating...'
                      : doc.isAvailable
                        ? 'Set Unavailable'
                        : 'Set Available'}
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="section-heading-row">
            <h2>Assigned Appointments</h2>
          </div>

          {appointments.length === 0 ? (
            <div className="appointments-state-box">
              No appointments are currently assigned to your doctor profile.
            </div>
          ) : (
            <div className="doctor-appointments-list">
              {appointments.map((appointment) => {
                const patientName =
                  appointment.patientId?.name ||
                  appointment.patientName ||
                  'Patient';
                const statusStyle =
                  STATUS_COLOR_MAP[appointment.status] ?? DEFAULT_STATUS_STYLE;
                const nextTransition = NEXT_STATUS_MAP[appointment.status];
                const isUpdating = updatingAppointmentId === appointment._id;

                return (
                  <article key={appointment._id} className="doctor-appt-card">
                    <div className="doctor-appt-header">
                      <div>
                        <span className="appointment-no">
                          Appointment #{appointment.appointmentNo}
                        </span>
                        <h3 className="doctor-appt-patient">{patientName}</h3>
                      </div>

                      <div className="appointment-badges">
                        {appointment.visitType === 'video' && (
                          <span className="visit-video-tag">VIDEO</span>
                        )}
                        <span className="status-badge" style={statusStyle}>
                          {appointment.status}
                        </span>
                      </div>
                    </div>

                    <div className="doctor-appt-details">
                      <div className="detail-item">
                        <span className="detail-label">Date</span>
                        <span className="detail-value">
                          {formatDateDDMMYYYY(appointment.date)}
                        </span>
                      </div>

                      <div className="detail-item">
                        <span className="detail-label">Time Slot</span>
                        <span className="detail-value">
                          {appointment.timeSlot}
                        </span>
                      </div>

                      <div className="detail-item">
                        <span className="detail-label">Visit Type</span>
                        <span className="detail-value">
                          {appointment.visitType}
                        </span>
                      </div>

                      <div className="detail-item">
                        <span className="detail-label">Fee</span>
                        <span className="detail-value">
                          ₹{appointment.fee ?? '—'}
                        </span>
                      </div>
                    </div>

                    <div className="doctor-appt-actions">
                      <span className="transition-hint">
                        {nextTransition
                          ? `Next step: ${appointment.status} → ${nextTransition.next}`
                          : `Status is final (${appointment.status}).`}
                      </span>

                      {nextTransition && (
                        <button
                          type="button"
                          className="btn-status-advance"
                          disabled={isUpdating}
                          onClick={() => handleAdvanceStatus(appointment)}
                        >
                          {isUpdating ? 'Updating...' : nextTransition.label}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default DoctorPanel;

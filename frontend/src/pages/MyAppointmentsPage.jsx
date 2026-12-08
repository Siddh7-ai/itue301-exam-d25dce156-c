import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import AppointmentCard from '../components/AppointmentCard';
import './MyAppointmentsPage.css';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

/**
 * Displays the authenticated patient's appointments with client-side
 * status and visit-type filtering and single-appointment cancellation.
 */
function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');

  const [statusFilter, setStatusFilter] = useState('All');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');

  useEffect(() => {
    let isMounted = true;

    async function fetchMyAppointments() {
      setLoading(true);
      setError('');

      try {
        const response = await axios.get('/api/v1/appointments/my', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const list = Array.isArray(response.data)
          ? response.data
          : response.data?.appointments ?? response.data?.data ?? [];

        if (isMounted) {
          setAppointments(list);
        }
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (isMounted) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchMyAppointments();

    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setActionError('');

    const target = appointments.find(
      (item) => item.appointmentNo === appointmentNo
    );

    if (!target?._id) {
      setActionError('Unable to identify appointment for cancellation.');
      return;
    }

    try {
      const response = await axios.patch(
        `/api/v1/appointments/${target._id}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedAppointment =
        response.data?.appointment ?? response.data?.data ?? response.data;

      setAppointments((prev) =>
        prev.map((item) => {
          if (item._id !== target._id) {
            return item;
          }

          return {
            ...item,
            ...updatedAppointment,
            doctorId:
              updatedAppointment?.doctorId &&
              typeof updatedAppointment.doctorId === 'object'
                ? updatedAppointment.doctorId
                : item.doctorId,
            doctor:
              updatedAppointment?.doctor &&
              typeof updatedAppointment.doctor === 'object'
                ? updatedAppointment.doctor
                : item.doctor,
            status: updatedAppointment?.status ?? 'cancelled',
          };
        })
      );
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      setActionError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          'Unable to cancel appointment. Please try again.'
      );
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (statusFilter === 'All' || a.status === statusFilter) &&
      (visitTypeFilter === 'All' || a.visitType === visitTypeFilter)
  );

  return (
    <section className="appointments-page" aria-labelledby="my-appointments-heading">
      <div className="appointments-header">
        <div>
          <span className="clinic-pill">Patient Portal</span>
          <h1 id="my-appointments-heading">My Appointments</h1>
          <p className="appointments-subtitle">
            View your scheduled consultations, filter by status or visit mode,
            and cancel booked appointments.
          </p>
        </div>

        {!loading && !error && (
          <div className="appointments-count">
            Showing {filteredAppointments.length} of {appointments.length}
          </div>
        )}
      </div>

      <div className="filters-bar" aria-label="Appointment filters">
        <div className="filter-group">
          <label htmlFor="status-filter">Status</label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="visit-type-filter">Visit Type</label>
          <select
            id="visit-type-filter"
            value={visitTypeFilter}
            onChange={(e) => setVisitTypeFilter(e.target.value)}
          >
            {VISIT_TYPE_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {actionError && (
        <div className="alert alert-error" role="alert">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="appointments-state-box" role="status">
          Loading your appointments...
        </div>
      ) : error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : filteredAppointments.length === 0 ? (
        <div className="appointments-state-box">
          {appointments.length === 0
            ? 'You have no appointments scheduled yet.'
            : 'No appointments match the selected filters.'}
        </div>
      ) : (
        <div className="appointments-list">
          {filteredAppointments.map((appointment) => {
            const doctorName =
              appointment.doctorId?.name ??
              appointment.doctor?.name ??
              appointment.doctorName ??
              'Doctor';

            return (
              <AppointmentCard
                key={appointment._id ?? appointment.appointmentNo}
                appointmentNo={appointment.appointmentNo}
                doctorName={doctorName}
                date={appointment.date}
                timeSlot={appointment.timeSlot}
                visitType={appointment.visitType}
                status={appointment.status}
                fee={appointment.fee ?? appointment.payableFee}
                onCancel={handleCancel}
              />
            );
          })}
        </div>
      )}
    </section>
  );
}

export default MyAppointmentsPage;

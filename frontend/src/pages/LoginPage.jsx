import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

/**
 * Clinic login and patient registration page for MediSlot.
 */
function LoginPage() {
  const { token, user, role, login } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setStatusMessage('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setStatusMessage('');

    const trimmedEmail = email.trim();

    if (mode === 'register') {
      const trimmedName = name.trim();
      const trimmedPhone = phone.trim();

      if (!trimmedName || !trimmedEmail || !trimmedPhone || !password) {
        setError('Please fill in name, email, phone, and password.');
        return;
      }

      setIsSubmitting(true);
      try {
        await axios.post('/api/v1/auth/register', {
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          password,
        });

        setStatusMessage(
          'Registration successful. Please sign in with your email and password.'
        );
        setMode('login');
        setName('');
        setPhone('');
        setPassword('');
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Unable to register. Please verify your details and try again.'
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (!trimmedEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post('/api/v1/auth/login', {
        email: trimmedEmail,
        password,
      });

      const loggedInUser = response.data?.user ?? null;
      const authToken = response.data?.token ?? null;
      const userRole = loggedInUser?.role ?? null;

      if (!authToken) {
        setError('Authentication failed: no token received from server.');
        return;
      }

      login(loggedInUser, authToken, userRole);
      navigate(userRole === 'doctor' ? '/doctor' : '/book', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Invalid credentials or server error. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="login-page" aria-labelledby="login-heading">
      <div className="login-grid">
        <div className="login-info-panel">
          <div className="clinic-pill">MediSlot Healthcare Portal</div>
          <h1 id="login-heading" className="login-title">
            Simple, reliable clinic appointment scheduling
          </h1>
          <p className="login-description">
            Sign in to schedule consultations with clinic specialists, review
            your upcoming appointments, and manage daily care schedules.
          </p>

          <ul className="clinic-highlights">
            <li>
              <span className="highlight-dot" aria-hidden="true" />
              <div>
                <strong>Real-time Slot Booking</strong>
                <span>Choose available consultation times with ease.</span>
              </div>
            </li>
            <li>
              <span className="highlight-dot" aria-hidden="true" />
              <div>
                <strong>Patient Visit History</strong>
                <span>Track confirmed, pending, and completed appointments.</span>
              </div>
            </li>
            <li>
              <span className="highlight-dot" aria-hidden="true" />
              <div>
                <strong>Dedicated Doctor Workspace</strong>
                <span>Role-protected schedule management for clinicians.</span>
              </div>
            </li>
          </ul>
        </div>

        <div className="login-card">
          <div className="login-card-header">
            <div className="card-brand-row">
              <span className="card-brand-icon" aria-hidden="true">
                +
              </span>
              <span className="card-brand-name">MediSlot</span>
            </div>
            <h2>
              {mode === 'register'
                ? 'Create a patient account'
                : 'Sign in to your account'}
            </h2>
            <p>
              {mode === 'register'
                ? 'Register with your contact details to book clinic appointments.'
                : 'Enter your registered clinic email and password to continue.'}
            </p>
          </div>

          {token ? (
            <div className="signed-in-box">
              <p className="signed-in-status">
                Signed in as{' '}
                <strong>{user?.name || user?.email || 'Authenticated User'}</strong>
                {role ? ` (${role})` : ''}.
              </p>
              <div className="signed-in-actions">
                <Link to="/book" className="btn-primary">
                  Book Appointment
                </Link>
                <Link to="/my-appointments" className="btn-secondary">
                  My Appointments
                </Link>
                {role === 'doctor' && (
                  <Link to="/doctor" className="btn-secondary">
                    Doctor Panel
                  </Link>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="auth-mode-tabs" role="tablist" aria-label="Authentication mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  className={`auth-mode-tab${mode === 'login' ? ' auth-mode-tab-active' : ''}`}
                  onClick={() => switchMode('login')}
                >
                  Login
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  className={`auth-mode-tab${mode === 'register' ? ' auth-mode-tab-active' : ''}`}
                  onClick={() => switchMode('register')}
                >
                  Register
                </button>
              </div>

              <form onSubmit={handleSubmit} className="login-form" noValidate>
                {error && (
                  <div className="alert alert-error" role="alert">
                    {error}
                  </div>
                )}

                {statusMessage && (
                  <div className="alert alert-info" role="status">
                    {statusMessage}
                  </div>
                )}

                {mode === 'register' && (
                  <>
                    <div className="form-group">
                      <label htmlFor="name">Full Name</label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="Enter your full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label htmlFor="phone">Phone Number</label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="10-digit mobile number"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                  </>
                )}

                <div className="form-group">
                  <label htmlFor="email">Email Address</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="patient@clinic.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete={
                      mode === 'register' ? 'new-password' : 'current-password'
                    }
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn-primary btn-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? mode === 'register'
                      ? 'Creating account...'
                      : 'Signing in...'
                    : mode === 'register'
                      ? 'Register'
                      : 'Login'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default LoginPage;

import { useState, useEffect } from 'react';
import { useOrganization } from '../../context/OrganizationContext';
import { registerInternalAttendee, registerExternalAttendee, getInternalUsers } from '../../services/api';
import LoadingSpinner from '../LoadingSpinner';
import ErrorMessage from '../ErrorMessage';

const AttendeeRegistration = ({ event, onRegistrationComplete }) => {
  const { selectedOrganization } = useOrganization();
  const [registrationType, setRegistrationType] = useState('internal');
  const [selectedUserId, setSelectedUserId] = useState('');
  const [email, setEmail] = useState('');
  const [internalUsers, setInternalUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    if (registrationType === 'internal') {
      loadInternalUsers();
    }
  }, [registrationType, selectedOrganization]);

  const loadInternalUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const orgId = selectedOrganization?.id || null;
      const response = await getInternalUsers(orgId);
      setInternalUsers(response.data);
    } catch (err) {
      setError(err.message || 'Failed to load internal users');
      // Mock data for development
      setInternalUsers([
        { id: 1, name: 'John Doe', email: 'john@example.com' },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
        { id: 3, name: 'Bob Johnson', email: 'bob@example.com' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegistering(true);
    setError(null);
    setSuccessMessage(null);

    try {
      if (registrationType === 'internal') {
        if (!selectedUserId) {
          setError('Please select a user');
          setRegistering(false);
          return;
        }
        await registerInternalAttendee(null, event.id, selectedUserId);
      } else {
        if (!email) {
          setError('Please enter an email address');
          setRegistering(false);
          return;
        }
        await registerExternalAttendee(null, event.id, email);
      }

      setSuccessMessage('Attendee registered successfully!');
      setTimeout(() => {
        onRegistrationComplete();
        setEmail('');
        setSelectedUserId('');
      }, 1000);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to register attendee');
    } finally {
      setRegistering(false);
    }
  };

  return (
    <div className="attendee-registration">
      <h3>Register Attendee for: {event.title || event.name}</h3>

      {error && <ErrorMessage error={error} />}
      {successMessage && (
        <div className="success-message">{successMessage}</div>
      )}

      <div className="registration-type-selector">
        <label>
          <input
            type="radio"
            value="internal"
            checked={registrationType === 'internal'}
            onChange={(e) => setRegistrationType(e.target.value)}
          />
          Internal User
        </label>
        <label>
          <input
            type="radio"
            value="external"
            checked={registrationType === 'external'}
            onChange={(e) => setRegistrationType(e.target.value)}
          />
          External Attendee
        </label>
      </div>

      <form onSubmit={handleRegister}>
        {registrationType === 'internal' ? (
          <div className="form-group">
            <label htmlFor="user-select">Select User *</label>
            {loading ? (
              <LoadingSpinner message="Loading users..." />
            ) : (
              <select
                id="user-select"
                value={selectedUserId}
                onChange={(e) => setSelectedUserId(e.target.value)}
                required
              >
                <option value="">-- Select User --</option>
                {internalUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.email})
                  </option>
                ))}
              </select>
            )}
          </div>
        ) : (
          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="attendee@example.com"
              required
            />
          </div>
        )}

        <button type="submit" disabled={registering} className="register-button">
          {registering ? 'Registering...' : 'Register Attendee'}
        </button>
      </form>
    </div>
  );
};

export default AttendeeRegistration;


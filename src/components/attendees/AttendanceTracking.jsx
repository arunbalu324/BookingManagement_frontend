import { useState, useEffect } from 'react';
import { useOrganization } from '../../context/OrganizationContext';
import { getAttendees, checkInAttendee } from '../../services/api';
import LoadingSpinner from '../LoadingSpinner';
import ErrorMessage from '../ErrorMessage';
import EmptyState from '../EmptyState';

const AttendanceTracking = ({ event }) => {
  const { selectedOrganization } = useOrganization();
  const [attendees, setAttendees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (event) {
      loadAttendees();
    }
  }, [event]);

  const loadAttendees = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await getAttendees(event.id);
      setAttendees(response.data);
    } catch (err) {
      setError(err.message || 'Failed to load attendees');
      // Mock data for development
      setAttendees([
        {
          id: 1,
          userId: 1,
          userName: 'John Doe',
          email: 'john@example.com',
          isInternal: true,
          checkedInAt: null,
        },
        {
          id: 2,
          email: 'external@example.com',
          isInternal: false,
          checkedInAt: null,
        },
        {
          id: 3,
          userId: 2,
          userName: 'Jane Smith',
          email: 'jane@example.com',
          isInternal: true,
          checkedInAt: '2024-01-15T10:05:00Z',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async (attendeeId) => {
    try {
      await checkInAttendee(null, event.id, attendeeId);
      // Update local state
      setAttendees((prev) =>
        prev.map((a) =>
          a.id === attendeeId
            ? { ...a, checkedInAt: new Date().toISOString() }
            : a
        )
      );
    } catch (err) {
      setError(err.message || 'Failed to check in attendee');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not checked in';
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  if (loading) return <LoadingSpinner message="Loading attendees..." />;
  if (error) return <ErrorMessage error={error} onRetry={loadAttendees} />;

  return (
    <div className="attendance-tracking">
      <div className="attendance-header">
        <h3>Attendance Tracking: {event.title || event.name}</h3>
        <button onClick={loadAttendees} className="refresh-button">
          Refresh
        </button>
      </div>

      {attendees.length === 0 ? (
        <EmptyState message="No attendees registered for this event." />
      ) : (
        <div className="attendees-table">
          <table>
            <thead>
              <tr>
                <th>Name/Email</th>
                <th>Type</th>
                <th>Check-in Status</th>
                <th>Check-in Time</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {attendees.map((attendee) => {
                const isInternal = attendee.userId || attendee.user;
                const userName = attendee.user?.name || attendee.userName;
                const email = attendee.user?.email || attendee.externalEmail || attendee.email;
                
                return (
                <tr key={attendee.id}>
                  <td>
                    {isInternal
                      ? `${userName || 'User'} (${email})`
                      : email}
                  </td>
                  <td>{isInternal ? 'Internal' : 'External'}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        (attendee.attendances?.[0]?.checkInTime || attendee.checkedInAt) ? 'checked-in' : 'not-checked-in'
                      }`}
                    >
                      {(attendee.attendances?.[0]?.checkInTime || attendee.checkedInAt) ? 'Checked In' : 'Not Checked In'}
                    </span>
                  </td>
                  <td>{formatDate(attendee.attendances?.[0]?.checkInTime || attendee.checkedInAt)}</td>
                  <td>
                    {!attendee.attendances?.[0]?.checkInTime && !attendee.checkedInAt && (
                      <button
                        onClick={() => handleCheckIn(attendee.id)}
                        className="checkin-button"
                      >
                        Check In
                      </button>
                    )}
                  </td>
                </tr>
              )})}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AttendanceTracking;


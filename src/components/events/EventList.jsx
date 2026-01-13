import { useState, useEffect } from 'react';
import { useOrganization } from '../../context/OrganizationContext';
import { getEvents, deleteEvent } from '../../services/api';
import LoadingSpinner from '../LoadingSpinner';
import ErrorMessage from '../ErrorMessage';
import EmptyState from '../EmptyState';
import EventCard from './EventCard';

const EventList = ({ onEventSelect, onCreateEvent, onEditEvent }) => {
  const { selectedOrganization } = useOrganization();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadEvents();
  }, [selectedOrganization]);

  const loadEvents = async () => {
    try {
      setLoading(true);
      setError(null);
      const orgId = selectedOrganization?.id || null;
      const response = await getEvents(orgId);
      setEvents(response.data);
    } catch (err) {
      setError(err.message || 'Failed to load events');
      // Mock data for development
      setEvents([
        {
          id: 1,
          title: 'Team Meeting',
          description: 'Monthly team sync',
          startTime: '2024-01-15T10:00:00Z',
          endTime: '2024-01-15T11:00:00Z',
          capacity: 20,
          parentEventId: null,
        },
        {
          id: 2,
          title: 'Workshop Session 1',
          description: 'Technical workshop',
          startTime: '2024-01-16T14:00:00Z',
          endTime: '2024-01-16T16:00:00Z',
          capacity: 30,
          parentEventId: null,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (eventId) => {
    try {
      setDeleting(true);
      await deleteEvent(eventId);
      // Reload events after deletion
      await loadEvents();
    } catch (err) {
      setError(err.message || 'Failed to delete event');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading events..." />;
  if (error) return <ErrorMessage error={error} onRetry={loadEvents} />;

  return (
    <div className="event-list">
      <div className="event-list-header">
        <h2>Events</h2>
        <button onClick={onCreateEvent} className="create-button">
          Create Event
        </button>
      </div>
      {events.length === 0 ? (
        <EmptyState
          message="No events found. Create your first event!"
          actionLabel="Create Event"
          onAction={onCreateEvent}
        />
      ) : (
        <div className="event-grid">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onClick={() => onEventSelect(event)}
              onEdit={onEditEvent}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default EventList;


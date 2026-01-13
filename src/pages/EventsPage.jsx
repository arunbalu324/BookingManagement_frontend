import { useState } from 'react';
import EventList from '../components/events/EventList';
import EventForm from '../components/events/EventForm';
import ResourceAllocation from '../components/resources/ResourceAllocation';
import AttendeeRegistration from '../components/attendees/AttendeeRegistration';
import AttendanceTracking from '../components/attendees/AttendanceTracking';

const EventsPage = () => {
  const [view, setView] = useState('list');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [subView, setSubView] = useState(null);

  const handleEventSelect = (event) => {
    setSelectedEvent(event);
    setView('details');
    setSubView(null);
  };

  const handleCreateEvent = () => {
    setSelectedEvent(null);
    setView('form');
    setSubView(null);
  };

  const handleEditEvent = (event) => {
    setSelectedEvent(event);
    setView('form');
    setSubView(null);
  };

  const handleFormSave = () => {
    setView('list');
    setSelectedEvent(null);
  };

  const handleFormCancel = () => {
    setView('list');
    setSelectedEvent(null);
  };

  const handleBackToList = () => {
    setView('list');
    setSelectedEvent(null);
    setSubView(null);
  };

  if (view === 'form') {
    return (
      <div className="events-page">
        <button onClick={handleBackToList} className="back-button">
          ← Back to Events
        </button>
        <EventForm event={selectedEvent} onSave={handleFormSave} onCancel={handleFormCancel} />
      </div>
    );
  }

  if (view === 'details' && selectedEvent) {
    return (
      <div className="events-page">
        <button onClick={handleBackToList} className="back-button">
          ← Back to Events
        </button>
        <div className="event-details">
          <h2>{selectedEvent.title || selectedEvent.name}</h2>
          <div className="event-actions">
            <button onClick={() => setSubView('allocation')} className="action-button">
              Allocate Resource
            </button>
            <button onClick={() => setSubView('register')} className="action-button">
              Register Attendee
            </button>
            <button onClick={() => setSubView('attendance')} className="action-button">
              View Attendance
            </button>
          </div>

          {subView === 'allocation' && (
            <ResourceAllocation
              event={selectedEvent}
              onAllocationComplete={() => setSubView(null)}
            />
          )}
          {subView === 'register' && (
            <AttendeeRegistration
              event={selectedEvent}
              onRegistrationComplete={() => setSubView(null)}
            />
          )}
          {subView === 'attendance' && <AttendanceTracking event={selectedEvent} />}
        </div>
      </div>
    );
  }

  return (
    <div className="events-page">
      <EventList 
        onEventSelect={handleEventSelect} 
        onCreateEvent={handleCreateEvent}
        onEditEvent={handleEditEvent}
      />
    </div>
  );
};

export default EventsPage;


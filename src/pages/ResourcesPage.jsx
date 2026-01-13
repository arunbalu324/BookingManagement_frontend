import { useState, useEffect } from 'react';
import ResourceList from '../components/resources/ResourceList';
import ResourceForm from '../components/resources/ResourceForm';
import ResourceAllocation from '../components/resources/ResourceAllocation';
import { useOrganization } from '../context/OrganizationContext';
import { getEvents } from '../services/api';

const ResourcesPage = () => {
  const { selectedOrganization } = useOrganization();
  const [selectedResource, setSelectedResource] = useState(null);
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [view, setView] = useState('list');

  useEffect(() => {
    if (view === 'allocate') {
      loadEvents();
    }
  }, [view, selectedOrganization]);

  const loadEvents = async () => {
    try {
      const orgId = selectedOrganization?.id || null;
      const response = await getEvents(orgId);
      setEvents(response.data);
    } catch (err) {
      // Mock data fallback
      setEvents([
        { id: 1, name: 'Team Meeting' },
        { id: 2, name: 'Workshop Session 1' },
      ]);
    }
  };

  const handleResourceSelect = (resource) => {
    setSelectedResource(resource);
    setView('allocate');
  };

  const handleCreateResource = () => {
    setSelectedResource(null);
    setView('form');
  };

  const handleEditResource = (resource) => {
    setSelectedResource(resource);
    setView('form');
  };

  const handleFormSave = () => {
    setView('list');
    setSelectedResource(null);
  };

  const handleFormCancel = () => {
    setView('list');
    setSelectedResource(null);
  };

  const handleBackToList = () => {
    setView('list');
    setSelectedResource(null);
    setSelectedEvent(null);
  };

  if (view === 'form') {
    return (
      <div className="resources-page">
        <button onClick={handleBackToList} className="back-button">
          ← Back to Resources
        </button>
        <ResourceForm resource={selectedResource} onSave={handleFormSave} onCancel={handleFormCancel} />
      </div>
    );
  }

  if (view === 'allocate' && selectedResource) {
    return (
      <div className="resources-page">
        <button onClick={handleBackToList} className="back-button">
          ← Back to Resources
        </button>
        <h2>Allocate Resource: {selectedResource.name}</h2>
        <div className="form-group">
          <label htmlFor="event-select">Select Event</label>
          <select
            id="event-select"
            value={selectedEvent?.id || ''}
            onChange={(e) => {
              const event = events.find((ev) => String(ev.id) === String(e.target.value));
              setSelectedEvent(event);
            }}
          >
            <option value="">-- Select Event --</option>
            {events.map((event) => (
              <option key={event.id} value={event.id}>
                {event.title || event.name}
              </option>
            ))}
          </select>
        </div>
        {selectedEvent && (
          <ResourceAllocation
            event={selectedEvent}
            onAllocationComplete={handleBackToList}
          />
        )}
      </div>
    );
  }

  return (
    <div className="resources-page">
      <ResourceList 
        onResourceSelect={handleResourceSelect}
        onCreateResource={handleCreateResource}
        onEditResource={handleEditResource}
      />
    </div>
  );
};

export default ResourcesPage;


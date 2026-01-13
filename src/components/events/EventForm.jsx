import { useState, useEffect } from 'react';
import { useOrganization } from '../../context/OrganizationContext';
import { createEvent, updateEvent, getEvents } from '../../services/api';
import ErrorMessage from '../ErrorMessage';

const EventForm = ({ event, onSave, onCancel }) => {
  const { selectedOrganization } = useOrganization();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startTime: '',
    endTime: '',
    capacity: '',
    parentEventId: '',
  });
  const [parentEvents, setParentEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title || '',
        description: event.description || '',
        startTime: event.startTime ? event.startTime.slice(0, 16) : '',
        endTime: event.endTime ? event.endTime.slice(0, 16) : '',
        capacity: event.capacity || '',
        parentEventId: event.parentEventId || '',
      });
    }
    loadParentEvents();
  }, [event, selectedOrganization]);

  const loadParentEvents = async () => {
    try {
      const orgId = selectedOrganization?.id || null;
      const response = await getEvents(orgId);
      // Filter out current event if editing
      const events = response.data.filter((e) => !event || e.id !== event.id);
      setParentEvents(events);
    } catch (err) {
      // Mock data fallback
      setParentEvents([]);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (!selectedOrganization) {
        setError('Please select an organization');
        setLoading(false);
        return;
      }

      // Get organizationId - convert to string if needed
      const orgId = selectedOrganization.id;
      if (!orgId) {
        setError('Invalid organization ID. Please select a valid organization.');
        setLoading(false);
        return;
      }

      // Convert to string and validate UUID format
      const organizationId = String(orgId);
      
      // UUID v4 format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      
      if (!uuidRegex.test(organizationId)) {
        setError(`Invalid organization ID format. Expected UUID format, got: ${organizationId}`);
        console.error('Invalid UUID format:', organizationId);
        setLoading(false);
        return;
      }

      // Validate time constraints
      const startTime = new Date(formData.startTime);
      const endTime = new Date(formData.endTime);

      if (endTime <= startTime) {
        setError('End time must be after start time');
        setLoading(false);
        return;
      }

      // Validate parent-child time boundaries if parent event is selected
      if (formData.parentEventId) {
        const parentEvent = parentEvents.find((e) => String(e.id) === String(formData.parentEventId));
        if (parentEvent) {
          const parentStart = new Date(parentEvent.startTime);
          const parentEnd = new Date(parentEvent.endTime);

          if (startTime < parentStart || endTime > parentEnd) {
            setError(
              `Child event time must be within parent event time boundaries. ` +
              `Parent: ${parentStart.toLocaleString()} - ${parentEnd.toLocaleString()}`
            );
            setLoading(false);
            return;
          }
        }
      }

      console.log('Creating event with organizationId:', organizationId, 'Type:', typeof organizationId);

      const eventData = {
        title: formData.title,
        description: formData.description || '',
        startTime: startTime.toISOString(),
        endTime: endTime.toISOString(),
        capacity: parseInt(formData.capacity),
        organizationId: organizationId,
        parentEventId: formData.parentEventId ? String(formData.parentEventId) : null,
      };

      console.log('Event data being sent:', eventData);

      if (event) {
        await updateEvent(event.id, eventData);
      } else {
        await createEvent(eventData);
      }

      onSave();
    } catch (err) {
      // Handle business rule violations from backend
      const errorMessage = err.response?.data?.message || err.message || 'Failed to save event';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Debug: Log selected organization
  useEffect(() => {
    if (selectedOrganization) {
      console.log('Selected Organization:', selectedOrganization);
      console.log('Organization ID:', selectedOrganization.id, 'Type:', typeof selectedOrganization.id);
    }
  }, [selectedOrganization]);

  return (
    <div className="event-form">
      <h2>{event ? 'Edit Event' : 'Create Event'}</h2>
      {selectedOrganization && (
        <div style={{ 
          color: '#666', 
          marginBottom: '1rem', 
          fontSize: '0.9rem',
          padding: '0.5rem',
          backgroundColor: '#f0f0f0',
          borderRadius: '4px'
        }}>
          <p><strong>Organization:</strong> {selectedOrganization.name}</p>
          <p><strong>ID:</strong> {selectedOrganization.id} <em>({typeof selectedOrganization.id})</em></p>
        </div>
      )}
      {!selectedOrganization && (
        <div style={{ 
          color: '#c33', 
          marginBottom: '1rem', 
          padding: '0.5rem',
          backgroundColor: '#fee',
          borderRadius: '4px'
        }}>
          ⚠️ No organization selected. Please select an organization from the dropdown above.
        </div>
      )}
      {error && <ErrorMessage error={error} />}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Event Title *</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
          />
        </div>

        <div className="form-group">
          <label htmlFor="startTime">Start Time *</label>
          <input
            type="datetime-local"
            id="startTime"
            name="startTime"
            value={formData.startTime}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="endTime">End Time *</label>
          <input
            type="datetime-local"
            id="endTime"
            name="endTime"
            value={formData.endTime}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="capacity">Capacity *</label>
          <input
            type="number"
            id="capacity"
            name="capacity"
            value={formData.capacity}
            onChange={handleChange}
            min="1"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="parentEventId">Parent Event (Optional)</label>
          <select
            id="parentEventId"
            name="parentEventId"
            value={formData.parentEventId}
            onChange={handleChange}
          >
            <option value="">None</option>
            {parentEvents.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title}
              </option>
            ))}
          </select>
        </div>

        <div className="form-actions">
          <button type="submit" disabled={loading} className="save-button">
            {loading ? 'Saving...' : 'Save'}
          </button>
          <button type="button" onClick={onCancel} className="cancel-button">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default EventForm;


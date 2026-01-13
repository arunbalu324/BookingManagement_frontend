const EventCard = ({ event, onClick, onEdit, onDelete }) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString();
  };

  const handleCardClick = (e) => {
    // Don't trigger onClick if clicking on action buttons
    if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
      return;
    }
    onClick();
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    onEdit(event);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${event.title || event.name}"?`)) {
      onDelete(event.id);
    }
  };

  return (
    <div className="event-card" onClick={handleCardClick}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
        <div style={{ flex: 1 }}>
          <h3>{event.title || event.name}</h3>
          {event.description && (
            <p style={{ color: '#666', marginBottom: '0.5rem' }}>{event.description}</p>
          )}
          <div className="event-details">
            <p><strong>Start:</strong> {formatDate(event.startTime)}</p>
            <p><strong>End:</strong> {formatDate(event.endTime)}</p>
            <p><strong>Capacity:</strong> {event.capacity}</p>
            {event.parentEventId && (
              <p><strong>Parent Event ID:</strong> {event.parentEventId}</p>
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', marginLeft: '1rem' }}>
          {onEdit && (
            <button
              onClick={handleEdit}
              className="edit-button"
              style={{
                padding: '0.5rem',
                backgroundColor: '#3498db',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.875rem',
              }}
              title="Edit Event"
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              onClick={handleDelete}
              className="delete-button"
              style={{
                padding: '0.5rem',
                backgroundColor: '#e74c3c',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '0.875rem',
              }}
              title="Delete Event"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventCard;


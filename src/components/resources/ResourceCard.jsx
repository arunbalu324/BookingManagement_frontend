const ResourceCard = ({ resource, onClick, onEdit, onDelete }) => {
  const getTypeLabel = (type) => {
    const labels = {
      exclusive: 'Exclusive',
      shareable: 'Shareable',
      consumable: 'Consumable',
    };
    return labels[type] || type;
  };

  const handleCardClick = (e) => {
    if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
      return;
    }
    onClick();
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    onEdit(resource);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete resource "${resource.name}"?`)) {
      onDelete(resource.id);
    }
  };

  return (
    <div className="resource-card" onClick={handleCardClick}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
        <div style={{ flex: 1 }}>
          <h3>{resource.name}</h3>
          {resource.description && (
            <p style={{ color: '#666', marginBottom: '0.5rem' }}>{resource.description}</p>
          )}
          <div className="resource-details">
            <p><strong>Type:</strong> {getTypeLabel(resource.type)}</p>
            <p>
              <strong>Scope:</strong> {resource.organizationId ? 'Organization' : 'Global (Shared)'}
            </p>
            {resource.maxConcurrentUsage && (
              <p><strong>Max Concurrent Usage:</strong> {resource.maxConcurrentUsage}</p>
            )}
            {resource.totalQuantity !== undefined && resource.totalQuantity !== null && (
              <p><strong>Total Quantity:</strong> {resource.totalQuantity}</p>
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
              title="Edit Resource"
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
              title="Delete Resource"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResourceCard;


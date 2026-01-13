const UserCard = ({ user, onClick, onEdit, onDelete }) => {
  const handleCardClick = (e) => {
    if (e.target.tagName === 'BUTTON' || e.target.closest('button')) {
      return;
    }
    onClick();
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    onEdit(user);
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete user "${user.name}"?`)) {
      onDelete(user.id);
    }
  };

  return (
    <div className="user-card" onClick={handleCardClick}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
        <div style={{ flex: 1 }}>
          <h3>{user.name}</h3>
          <div className="user-details">
            <p><strong>Email:</strong> {user.email}</p>
            {user.organizationId && (
              <p><strong>Organization ID:</strong> {user.organizationId}</p>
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
              title="Edit User"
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
              title="Delete User"
            >
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserCard;


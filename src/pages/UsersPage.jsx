import { useState } from 'react';
import UserList from '../components/users/UserList';
import UserForm from '../components/users/UserForm';

const UsersPage = () => {
  const [view, setView] = useState('list');
  const [selectedUser, setSelectedUser] = useState(null);

  const handleUserSelect = (user) => {
    setSelectedUser(user);
    setView('details');
  };

  const handleCreateUser = () => {
    setSelectedUser(null);
    setView('form');
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setView('form');
  };

  const handleFormSave = () => {
    setView('list');
    setSelectedUser(null);
  };

  const handleFormCancel = () => {
    setView('list');
    setSelectedUser(null);
  };

  const handleBackToList = () => {
    setView('list');
    setSelectedUser(null);
  };

  if (view === 'form') {
    return (
      <div className="users-page">
        <button onClick={handleBackToList} className="back-button">
          ← Back to Users
        </button>
        <UserForm user={selectedUser} onSave={handleFormSave} onCancel={handleFormCancel} />
      </div>
    );
  }

  if (view === 'details' && selectedUser) {
    return (
      <div className="users-page">
        <button onClick={handleBackToList} className="back-button">
          ← Back to Users
        </button>
        <div className="user-details">
          <h2>{selectedUser.name}</h2>
          <div className="user-info">
            <p><strong>Email:</strong> {selectedUser.email}</p>
            <p><strong>Organization ID:</strong> {selectedUser.organizationId}</p>
            {selectedUser.createdAt && (
              <p><strong>Created:</strong> {new Date(selectedUser.createdAt).toLocaleString()}</p>
            )}
          </div>
          <div className="user-actions">
            <button onClick={() => handleEditUser(selectedUser)} className="action-button">
              Edit User
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="users-page">
      <UserList 
        onUserSelect={handleUserSelect} 
        onCreateUser={handleCreateUser}
        onEditUser={handleEditUser}
      />
    </div>
  );
};

export default UsersPage;


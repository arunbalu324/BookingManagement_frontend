import { useState, useEffect } from 'react';
import { useOrganization } from '../../context/OrganizationContext';
import { getUsers, deleteUser } from '../../services/api';
import LoadingSpinner from '../LoadingSpinner';
import ErrorMessage from '../ErrorMessage';
import EmptyState from '../EmptyState';
import UserCard from './UserCard';

const UserList = ({ onUserSelect, onCreateUser, onEditUser }) => {
  const { selectedOrganization } = useOrganization();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadUsers();
  }, [selectedOrganization]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const orgId = selectedOrganization?.id || null;
      const response = await getUsers(orgId);
      setUsers(response.data);
    } catch (err) {
      setError(err.message || 'Failed to load users');
      // Mock data for development
      setUsers([
        {
          id: '550e8400-e29b-41d4-a716-446655440010',
          email: 'john@example.com',
          name: 'John Doe',
          organizationId: selectedOrganization?.id || null,
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440011',
          email: 'jane@example.com',
          name: 'Jane Smith',
          organizationId: selectedOrganization?.id || null,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (userId) => {
    try {
      setDeleting(true);
      await deleteUser(userId);
      await loadUsers();
    } catch (err) {
      setError(err.message || 'Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading users..." />;
  if (error) return <ErrorMessage error={error} onRetry={loadUsers} />;

  return (
    <div className="user-list">
      <div className="user-list-header">
        <h2>Users</h2>
        <button onClick={onCreateUser} className="create-button">
          Create User
        </button>
      </div>
      {users.length === 0 ? (
        <EmptyState
          message="No users found. Create your first user!"
          actionLabel="Create User"
          onAction={onCreateUser}
        />
      ) : (
        <div className="user-grid">
          {users.map((user) => (
            <UserCard
              key={user.id}
              user={user}
              onClick={() => onUserSelect(user)}
              onEdit={onEditUser}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default UserList;


import { useState, useEffect } from 'react';
import { useOrganization } from '../../context/OrganizationContext';
import { createUser, updateUser } from '../../services/api';
import ErrorMessage from '../ErrorMessage';

const UserForm = ({ user, onSave, onCancel }) => {
  const { selectedOrganization } = useOrganization();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
      });
    }
  }, [user]);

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

      const orgId = String(selectedOrganization.id);
      const userData = {
        name: formData.name,
        email: formData.email,
        organizationId: orgId,
      };

      if (user) {
        await updateUser(user.id, userData);
      } else {
        await createUser(userData);
      }

      onSave();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save user');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-form">
      <h2>{user ? 'Edit User' : 'Create User'}</h2>
      {selectedOrganization && (
        <p style={{ color: '#666', marginBottom: '1rem', fontSize: '0.9rem' }}>
          Organization: <strong>{selectedOrganization.name}</strong>
        </p>
      )}
      {error && <ErrorMessage error={error} />}
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Name *</label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email *</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />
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

export default UserForm;


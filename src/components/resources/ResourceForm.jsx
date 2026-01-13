import { useState, useEffect } from 'react';
import { useOrganization } from '../../context/OrganizationContext';
import { createResource, updateResource } from '../../services/api';
import ErrorMessage from '../ErrorMessage';

const ResourceForm = ({ resource, onSave, onCancel }) => {
  const { selectedOrganization } = useOrganization();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'exclusive',
    maxConcurrentUsage: '',
    totalQuantity: '',
    organizationId: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (resource) {
      setFormData({
        name: resource.name || '',
        description: resource.description || '',
        type: resource.type || 'exclusive',
        maxConcurrentUsage: resource.maxConcurrentUsage || '',
        totalQuantity: resource.totalQuantity || '',
        organizationId: resource.organizationId || '',
      });
    } else if (selectedOrganization) {
      setFormData((prev) => ({
        ...prev,
        organizationId: selectedOrganization.id,
      }));
    }
  }, [resource, selectedOrganization]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // Handle organizationId - can be null for global resources
      let organizationId = null;
      if (formData.organizationId && formData.organizationId.trim() !== '') {
        organizationId = formData.organizationId.trim();
      }

      const resourceData = {
        name: formData.name,
        description: formData.description || '',
        type: formData.type,
        organizationId: organizationId,
      };

      // Add type-specific fields
      if (formData.type === 'shareable') {
        if (!formData.maxConcurrentUsage) {
          setError('Max Concurrent Usage is required for shareable resources');
          setLoading(false);
          return;
        }
        resourceData.maxConcurrentUsage = parseInt(formData.maxConcurrentUsage);
      }

      if (formData.type === 'consumable') {
        if (!formData.totalQuantity) {
          setError('Total Quantity is required for consumable resources');
          setLoading(false);
          return;
        }
        resourceData.totalQuantity = parseInt(formData.totalQuantity);
      }

      if (resource) {
        await updateResource(resource.id, resourceData);
      } else {
        await createResource(resourceData);
      }

      onSave();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save resource');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="resource-form">
      <h2>{resource ? 'Edit Resource' : 'Create Resource'}</h2>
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
          <label htmlFor="type">Type *</label>
          <select
            id="type"
            name="type"
            value={formData.type}
            onChange={handleChange}
            required
          >
            <option value="exclusive">Exclusive</option>
            <option value="shareable">Shareable</option>
            <option value="consumable">Consumable</option>
          </select>
        </div>

        {formData.type === 'shareable' && (
          <div className="form-group">
            <label htmlFor="maxConcurrentUsage">Max Concurrent Usage *</label>
            <input
              type="number"
              id="maxConcurrentUsage"
              name="maxConcurrentUsage"
              value={formData.maxConcurrentUsage}
              onChange={handleChange}
              min="1"
              required
            />
          </div>
        )}

        {formData.type === 'consumable' && (
          <div className="form-group">
            <label htmlFor="totalQuantity">Total Quantity *</label>
            <input
              type="number"
              id="totalQuantity"
              name="totalQuantity"
              value={formData.totalQuantity}
              onChange={handleChange}
              min="1"
              required
            />
          </div>
        )}

        <div className="form-group">
          <label htmlFor="organizationId">Organization ID (optional, leave empty for global)</label>
          <input
            type="text"
            id="organizationId"
            name="organizationId"
            value={formData.organizationId}
            onChange={handleChange}
            placeholder="Leave empty for global resource"
          />
          {selectedOrganization && (
            <button
              type="button"
              onClick={() => setFormData((prev) => ({ ...prev, organizationId: selectedOrganization.id }))}
              style={{
                marginTop: '0.5rem',
                padding: '0.25rem 0.5rem',
                fontSize: '0.875rem',
                backgroundColor: '#95a5a6',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Use Current Organization
            </button>
          )}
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

export default ResourceForm;


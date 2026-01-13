import { useState, useEffect } from 'react';
import { useOrganization } from '../../context/OrganizationContext';
import { getResources, allocateResource } from '../../services/api';
import LoadingSpinner from '../LoadingSpinner';
import ErrorMessage from '../ErrorMessage';

const ResourceAllocation = ({ event, onAllocationComplete }) => {
  const { selectedOrganization } = useOrganization();
  const [resources, setResources] = useState([]);
  const [selectedResourceId, setSelectedResourceId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [allocating, setAllocating] = useState(false);
  const [error, setError] = useState(null);
  const [validationMessage, setValidationMessage] = useState(null);

  useEffect(() => {
    if (event) {
      loadResources();
    }
  }, [event, selectedOrganization]);

  const loadResources = async () => {
    try {
      setLoading(true);
      setError(null);
      const orgId = selectedOrganization?.id || null;
      const response = await getResources(orgId);
      setResources(response.data);
    } catch (err) {
      setError(err.message || 'Failed to load resources');
      // Mock data fallback
      setResources([
        { id: 1, name: 'Conference Room A', type: 'exclusive' },
        { id: 2, name: 'Projector', type: 'shareable' },
        { id: 3, name: 'Coffee', type: 'consumable', quantity: 100 },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAllocate = async () => {
    if (!selectedResourceId) {
      setValidationMessage('Please select a resource');
      return;
    }

    setAllocating(true);
    setError(null);
    setValidationMessage(null);

    try {
      // Validate quantity based on resource type
      if (selectedResource) {
        if (selectedResource.type === 'consumable' && quantity < 1) {
          setError('Quantity must be at least 1 for consumable resources');
          setAllocating(false);
          return;
        }
        if (selectedResource.type === 'shareable' && quantity < 1) {
          setError('Quantity must be at least 1 for shareable resources');
          setAllocating(false);
          return;
        }
      }

      const allocationData = {
        resourceId: String(selectedResourceId),
        quantityUsed: quantity || 1,
      };

      await allocateResource(event.id, allocationData);

      setValidationMessage('Resource allocated successfully!');
      setTimeout(() => {
        onAllocationComplete();
      }, 1000);
    } catch (err) {
      // Handle business rule violations from backend
      const errorMsg = err.response?.data?.message || err.message || 'Failed to allocate resource';
      setError(errorMsg);
      setValidationMessage(errorMsg);
    } finally {
      setAllocating(false);
    }
  };

  const selectedResource = resources.find((r) => String(r.id) === String(selectedResourceId));

  if (loading) return <LoadingSpinner message="Loading resources..." />;

  return (
    <div className="resource-allocation">
      <h3>Allocate Resource to Event: {event.title || event.name}</h3>
      
      {error && <ErrorMessage error={error} />}
      {validationMessage && !error && (
        <div className="success-message" style={{ color: '#27ae60', marginBottom: '1rem', padding: '0.5rem', backgroundColor: '#d4edda', borderRadius: '4px' }}>
          {validationMessage}
        </div>
      )}
      {selectedResource && (
        <div style={{ marginBottom: '1rem', padding: '0.5rem', backgroundColor: '#f8f9fa', borderRadius: '4px', fontSize: '0.9rem' }}>
          <p><strong>Resource Type:</strong> {selectedResource.type}</p>
          <p><strong>Scope:</strong> {selectedResource.organizationId ? 'Organization-scoped' : 'Global (can be shared across organizations)'}</p>
          {selectedResource.maxConcurrentUsage && (
            <p><strong>Max Concurrent Usage:</strong> {selectedResource.maxConcurrentUsage}</p>
          )}
          {selectedResource.totalQuantity !== null && selectedResource.totalQuantity !== undefined && (
            <p><strong>Total Quantity Available:</strong> {selectedResource.totalQuantity}</p>
          )}
        </div>
      )}

      <div className="allocation-form">
        <div className="form-group">
          <label htmlFor="resource-select">Select Resource *</label>
          <select
            id="resource-select"
            value={selectedResourceId}
            onChange={(e) => {
              setSelectedResourceId(e.target.value);
              setValidationMessage(null);
            }}
          >
            <option value="">-- Select Resource --</option>
            {resources.map((resource) => (
              <option key={resource.id} value={resource.id}>
                {resource.name} ({resource.type}) - {resource.organizationId ? 'Org' : 'Global'}
              </option>
            ))}
          </select>
        </div>

        {selectedResource && selectedResource.type === 'consumable' && (
          <div className="form-group">
            <label htmlFor="quantity">Quantity</label>
            <input
              type="number"
              id="quantity"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              min="1"
            />
          </div>
        )}

        <button
          onClick={handleAllocate}
          disabled={allocating || !selectedResourceId}
          className="allocate-button"
        >
          {allocating ? 'Allocating...' : 'Allocate Resource'}
        </button>
      </div>
    </div>
  );
};

export default ResourceAllocation;


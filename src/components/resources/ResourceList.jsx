import { useState, useEffect } from 'react';
import { useOrganization } from '../../context/OrganizationContext';
import { getResources, deleteResource } from '../../services/api';
import LoadingSpinner from '../LoadingSpinner';
import ErrorMessage from '../ErrorMessage';
import EmptyState from '../EmptyState';
import ResourceCard from './ResourceCard';

const ResourceList = ({ onResourceSelect, onCreateResource, onEditResource }) => {
  const { selectedOrganization } = useOrganization();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadResources();
  }, [selectedOrganization]);

  const loadResources = async () => {
    try {
      setLoading(true);
      setError(null);
      const orgId = selectedOrganization?.id || null;
      const response = await getResources(orgId);
      setResources(response.data);
    } catch (err) {
      setError(err.message || 'Failed to load resources');
      // Mock data for development
      setResources([
        {
          id: 1,
          name: 'Conference Room A',
          type: 'exclusive',
          capacity: 20,
        },
        {
          id: 2,
          name: 'Projector',
          type: 'shareable',
          capacity: null,
        },
        {
          id: 3,
          name: 'Coffee',
          type: 'consumable',
          quantity: 100,
          unit: 'cups',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (resourceId) => {
    try {
      setDeleting(true);
      await deleteResource(resourceId);
      await loadResources();
    } catch (err) {
      setError(err.message || 'Failed to delete resource');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner message="Loading resources..." />;
  if (error) return <ErrorMessage error={error} onRetry={loadResources} />;

  return (
    <div className="resource-list">
      <div className="resource-list-header">
        <h2>Resources</h2>
        <button onClick={onCreateResource} className="create-button">
          Create Resource
        </button>
      </div>
      {resources.length === 0 ? (
        <EmptyState
          message="No resources found. Create your first resource!"
          actionLabel="Create Resource"
          onAction={onCreateResource}
        />
      ) : (
        <div className="resource-grid">
          {resources.map((resource) => (
            <ResourceCard
              key={resource.id}
              resource={resource}
              onClick={() => onResourceSelect(resource)}
              onEdit={onEditResource}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ResourceList;


import { useOrganization } from '../context/OrganizationContext';

const OrganizationSwitcher = () => {
  const { organizations, selectedOrganization, selectOrganization } = useOrganization();

  if (!selectedOrganization || organizations.length === 0) {
    return <div className="organization-switcher">No organizations available</div>;
  }

  return (
    <div className="organization-switcher">
      <label htmlFor="org-select">Organization: </label>
      <select
        id="org-select"
        value={selectedOrganization?.id || ''}
        onChange={(e) => {
          const selectedId = e.target.value;
          const org = organizations.find((o) => String(o.id) === String(selectedId));
          if (org) {
            console.log('Selecting organization:', org);
            selectOrganization(org);
          } else {
            console.error('Organization not found for ID:', selectedId);
          }
        }}
      >
        {organizations.map((org) => (
          <option key={org.id} value={org.id}>
            {org.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default OrganizationSwitcher;


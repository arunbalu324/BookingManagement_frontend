import { createContext, useContext, useState, useEffect } from 'react';
import { getOrganizations } from '../services/api';

const OrganizationContext = createContext();

export const useOrganization = () => {
  const context = useContext(OrganizationContext);
  if (!context) {
    throw new Error('useOrganization must be used within OrganizationProvider');
  }
  return context;
};

export const OrganizationProvider = ({ children }) => {
  const [organizations, setOrganizations] = useState([]);
  const [selectedOrganization, setSelectedOrganization] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log('🔄 OrganizationContext: Loading organizations...');
    loadOrganizations();
  }, []);

  const loadOrganizations = async () => {
    console.log('🔄 OrganizationContext: Starting load...');
    setLoading(true);
    setError(null);
    
    // Mock data as fallback
    const mockOrgs = [
      { id: '550e8400-e29b-41d4-a716-446655440001', name: 'Acme Corporation' },
      { id: '550e8400-e29b-41d4-a716-446655440002', name: 'TechStart Inc' },
      { id: '550e8400-e29b-41d4-a716-446655440003', name: 'Global Events Ltd' },
    ];
    
    try {
      // Try to fetch from API
      console.log('🔄 OrganizationContext: Fetching from API...');
      const response = await getOrganizations();
      const orgs = response.data;
      
      if (orgs && orgs.length > 0) {
        console.log('✅ OrganizationContext: Got API data', orgs);
        setOrganizations(orgs);
        if (!selectedOrganization) {
          setSelectedOrganization(orgs[0]);
        }
      } else {
        // API returned empty array, use mock data
        console.log('⚠️ OrganizationContext: API returned empty, using mock data');
        setOrganizations(mockOrgs);
        if (!selectedOrganization) {
          setSelectedOrganization(mockOrgs[0]);
        }
      }
    } catch (err) {
      // API failed, use mock data as fallback
      console.log('⚠️ OrganizationContext: API unavailable, using mock data:', err.message);
      setOrganizations(mockOrgs);
      if (!selectedOrganization) {
        setSelectedOrganization(mockOrgs[0]);
      }
    } finally {
      setLoading(false);
      console.log('✅ OrganizationContext: Loading complete');
    }
  };

  const selectOrganization = (org) => {
    setSelectedOrganization(org);
  };

  return (
    <OrganizationContext.Provider
      value={{
        organizations,
        selectedOrganization,
        selectOrganization,
        loading,
        error,
      }}
    >
      {children}
    </OrganizationContext.Provider>
  );
};


import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 3000, // 3 second timeout
});

// Add request interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle network errors
    if (error.code === 'ECONNABORTED') {
      error.message = 'Request timeout - using mock data';
    } else if (error.message === 'Network Error') {
      error.message = 'Network error - using mock data';
    }
    
    // Log detailed error information for debugging
    if (error.response) {
      console.error('API Error Details:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
        url: error.config?.url,
        method: error.config?.method,
        params: error.config?.params,
      });
      
      // Provide more helpful error messages
      if (error.response.status === 500) {
        const serverMessage = error.response.data?.message || error.response.data?.error;
        error.message = serverMessage || 
          `Server error (500): ${error.response.data?.error || 'Internal server error'}. Check backend logs.`;
      } else if (error.response.status === 400) {
        error.message = error.response.data?.message || 'Invalid request. Please check your input.';
      } else if (error.response.status === 404) {
        error.message = 'Resource not found.';
      }
    }
    
    return Promise.reject(error);
  }
);

// Organizations
export const getOrganizations = () => api.get('/organizations');
export const getOrganization = (organizationId) => api.get(`/organizations/${organizationId}`);

// Events
export const getEvents = (organizationId = null) => {
  const params = {};
  // Only add organizationId if it's a valid UUID string
  if (organizationId && typeof organizationId === 'string' && organizationId.length > 10) {
    params.organizationId = organizationId;
  }
  return api.get('/events', { params });
};
export const getEvent = (eventId) => api.get(`/events/${eventId}`);
export const createEvent = (eventData) => api.post('/events', eventData);
export const updateEvent = (eventId, eventData) => api.patch(`/events/${eventId}`, eventData);
export const deleteEvent = (eventId) => api.delete(`/events/${eventId}`);

// Resources
export const getResources = (organizationId = null) => {
  const params = {};
  // Only add organizationId if it's a valid UUID string
  // When provided, returns both org-scoped AND global resources
  if (organizationId && typeof organizationId === 'string' && organizationId.length > 10) {
    params.organizationId = organizationId;
  }
  return api.get('/resources', { params });
};
export const getResource = (resourceId) => api.get(`/resources/${resourceId}`);
export const createResource = (resourceData) => api.post('/resources', resourceData);
export const updateResource = (resourceId, resourceData) => api.patch(`/resources/${resourceId}`, resourceData);
export const deleteResource = (resourceId) => api.delete(`/resources/${resourceId}`);

// Resource-specific endpoints
export const getConsumableUsage = (resourceId) => 
  api.get(`/resources/${resourceId}/consumable-usage`);
export const getConsumableTotal = (resourceId) => 
  api.get(`/resources/${resourceId}/consumable-total`);
export const getShareableConcurrent = (resourceId, startTime, endTime) => 
  api.get(`/resources/${resourceId}/shareable-concurrent`, { 
    params: { startTime, endTime } 
  });
export const getExclusiveAllocations = (resourceId) => 
  api.get(`/resources/${resourceId}/exclusive-allocations`);

// Resource Allocation
export const allocateResource = (eventId, allocationData) => 
  api.post(`/events/${eventId}/allocate-resource`, allocationData);
export const deallocateResource = (eventId, resourceId) => 
  api.delete(`/events/${eventId}/resources/${resourceId}`);

// Users
export const getUsers = (organizationId = null) => {
  const params = {};
  // Only add organizationId if it's a valid UUID string
  if (organizationId && typeof organizationId === 'string' && organizationId.length > 10) {
    params.organizationId = organizationId;
  }
  return api.get('/users', { params });
};
export const getUser = (userId) => api.get(`/users/${userId}`);
export const createUser = (userData) => api.post('/users', userData);
export const updateUser = (userId, userData) => api.patch(`/users/${userId}`, userData);
export const deleteUser = (userId) => api.delete(`/users/${userId}`);

// Registration & Attendance
export const registerForEvent = (eventId, registrationData) => 
  api.post(`/events/${eventId}/register`, registrationData);
export const checkInToEvent = (eventId, attendeeId, checkInTime = null) => {
  const params = { attendeeId };
  if (checkInTime) params.checkInTime = checkInTime;
  return api.post(`/events/${eventId}/check-in`, {}, { params });
};
export const getAttendees = (eventId) => 
  api.get(`/events/${eventId}/attendees`);

// Legacy registration methods (for backward compatibility with components)
export const registerInternalAttendee = (organizationId, eventId, userId) => 
  registerForEvent(eventId, { userId });
export const registerExternalAttendee = (organizationId, eventId, email) => 
  registerForEvent(eventId, { externalEmail: email });
export const checkInAttendee = (organizationId, eventId, attendeeId) => 
  checkInToEvent(eventId, attendeeId);

// Internal Users (for registration dropdown)
export const getInternalUsers = (organizationId = null) => getUsers(organizationId);

// Reports
export const getDoubleBookingsReport = (params = {}) => 
  api.get('/reports/double-bookings', { params });
export const getResourceViolationsReport = (params = {}) => 
  api.get('/reports/resource-violations', { params });
export const getResourceUtilizationReport = (params = {}) => 
  api.get('/reports/resource-utilization', { params });
export const getResourceUtilizationPerOrganization = (organizationId = null, params = {}) => {
  const queryParams = { ...params };
  if (organizationId && typeof organizationId === 'string' && organizationId.length > 10) {
    queryParams.organizationId = organizationId;
  }
  return api.get('/reports/resource-utilization-per-organization', { params: queryParams });
};
export const getParentChildValidationReport = (params = {}) => 
  api.get('/reports/parent-child-validation', { params });
export const getExternalAttendeeThresholdsReport = (threshold = null, params = {}) => {
  const queryParams = { ...params };
  if (threshold !== null) {
    queryParams.threshold = threshold;
  }
  return api.get('/reports/external-attendee-thresholds', { params: queryParams });
};
export const getGlobalResourceUsageReport = (params = {}) => 
  api.get('/reports/global-resource-usage', { params });

// Legacy report methods (for backward compatibility)
export const getResourceUsageReport = (organizationId, params = {}) => 
  getResourceUtilizationReport(params);
export const getOverAllocationsReport = (organizationId, params = {}) => 
  getResourceViolationsReport(params);
export const getViolationsReport = (organizationId, params = {}) => 
  getResourceViolationsReport(params);

export default api;


import { useState, useEffect } from 'react';
import { useOrganization } from '../../context/OrganizationContext';
import {
  getResourceUtilizationReport,
  getResourceUtilizationPerOrganization,
  getResourceViolationsReport,
  getDoubleBookingsReport,
  getParentChildValidationReport,
  getExternalAttendeeThresholdsReport,
  getGlobalResourceUsageReport,
} from '../../services/api';
import LoadingSpinner from '../LoadingSpinner';
import ErrorMessage from '../ErrorMessage';

const ReportingDashboard = () => {
  const { selectedOrganization } = useOrganization();
  const [activeTab, setActiveTab] = useState('utilization');
  const [utilizationData, setUtilizationData] = useState([]);
  const [utilizationPerOrg, setUtilizationPerOrg] = useState([]);
  const [violations, setViolations] = useState([]);
  const [doubleBookings, setDoubleBookings] = useState([]);
  const [parentChildValidation, setParentChildValidation] = useState([]);
  const [externalThresholds, setExternalThresholds] = useState([]);
  const [globalResourceUsage, setGlobalResourceUsage] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [externalThreshold, setExternalThreshold] = useState(10);

  useEffect(() => {
    loadReports();
  }, [activeTab, selectedOrganization, externalThreshold]);

  const loadReports = async () => {
    setLoading(true);
    setError(null);

    try {
      if (activeTab === 'utilization') {
        const response = await getResourceUtilizationReport();
        setUtilizationData(response.data);
      } else if (activeTab === 'utilization-per-org') {
        const orgId = selectedOrganization?.id || null;
        const response = await getResourceUtilizationPerOrganization(orgId);
        setUtilizationPerOrg(response.data);
      } else if (activeTab === 'violations') {
        const response = await getResourceViolationsReport();
        setViolations(response.data);
      } else if (activeTab === 'double-bookings') {
        const response = await getDoubleBookingsReport();
        setDoubleBookings(response.data);
      } else if (activeTab === 'parent-child') {
        const response = await getParentChildValidationReport();
        setParentChildValidation(response.data);
      } else if (activeTab === 'external-thresholds') {
        const response = await getExternalAttendeeThresholdsReport(externalThreshold);
        setExternalThresholds(response.data);
      } else if (activeTab === 'global-resources') {
        const response = await getGlobalResourceUsageReport();
        setGlobalResourceUsage(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const renderUtilizationReport = () => {
    if (loading) return <LoadingSpinner message="Loading utilization report..." />;
    if (error) return <ErrorMessage error={error} onRetry={loadReports} />;

    return (
      <div className="utilization-report">
        <h3>Resource Utilization Report</h3>
        {utilizationData.length === 0 ? (
          <p>No utilization data available.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Resource ID</th>
                <th>Resource Name</th>
                <th>Type</th>
                <th>Organization</th>
                <th>Total Allocations</th>
                <th>Total Hours</th>
                <th>Peak Usage</th>
                <th>Total Quantity Used</th>
                <th>Utilization %</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {utilizationData.map((item, index) => (
                <tr key={item.resource_id || item.resourceId || index}>
                  <td>{item.resource_id || item.resourceId}</td>
                  <td>{item.resource_name || item.resourceName}</td>
                  <td>{item.resource_type || item.resourceType}</td>
                  <td>{item.organization_id || item.organizationId || 'Global'}</td>
                  <td>{item.total_allocations || item.totalAllocations || 0}</td>
                  <td>{item.total_hours || item.totalHours || 0}</td>
                  <td>{item.peak_usage || item.peakUsage || 'N/A'}</td>
                  <td>{item.total_quantity_used || item.totalQuantityUsed || 'N/A'}</td>
                  <td>
                    {(() => {
                      const percentage = item.utilization_percentage !== null && item.utilization_percentage !== undefined
                        ? item.utilization_percentage
                        : item.utilizationPercentage !== null && item.utilizationPercentage !== undefined
                        ? item.utilizationPercentage
                        : null;
                      
                      if (percentage !== null && typeof percentage === 'number' && !isNaN(percentage)) {
                        return `${percentage.toFixed(2)}%`;
                      }
                      return 'N/A';
                    })()}
                  </td>
                  <td>{item.status || item.utilization_status || 'Normal'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  };

  const renderUtilizationPerOrgReport = () => {
    if (loading) return <LoadingSpinner message="Loading utilization per organization report..." />;
    if (error) return <ErrorMessage error={error} onRetry={loadReports} />;

    return (
      <div className="utilization-per-org-report">
        <h3>Resource Utilization Per Organization</h3>
        {selectedOrganization && (
          <p style={{ marginBottom: '1rem', color: '#666' }}>
            Filtered by: <strong>{selectedOrganization.name}</strong>
          </p>
        )}
        {utilizationPerOrg.length === 0 ? (
          <p>No utilization data available.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Organization</th>
                <th>Resource Name</th>
                <th>Type</th>
                <th>Total Allocations</th>
                <th>Total Hours</th>
                <th>Peak Usage</th>
                <th>Peak Concurrent</th>
                <th>Total Quantity Used</th>
                <th>Utilization %</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {utilizationPerOrg.map((item, index) => (
                <tr key={index}>
                  <td>{item.organization_name || item.organizationName}</td>
                  <td>{item.resource_name || item.resourceName}</td>
                  <td>{item.resource_type || item.resourceType}</td>
                  <td>{item.total_allocations || item.totalAllocations || 0}</td>
                  <td>{item.total_hours || item.totalHours || 0}</td>
                  <td>{item.peak_usage || item.peakUsage || 'N/A'}</td>
                  <td>{item.peak_concurrent_usage || item.peakConcurrentUsage || 'N/A'}</td>
                  <td>{item.total_quantity_used || item.totalQuantityUsed || 'N/A'}</td>
                  <td>
                    {(() => {
                      const percentage = item.utilization_percentage !== null && item.utilization_percentage !== undefined
                        ? item.utilization_percentage
                        : item.utilizationPercentage !== null && item.utilizationPercentage !== undefined
                        ? item.utilizationPercentage
                        : null;
                      
                      if (percentage !== null && typeof percentage === 'number' && !isNaN(percentage)) {
                        return `${percentage.toFixed(2)}%`;
                      }
                      return 'N/A';
                    })()}
                  </td>
                  <td>{item.utilization_status || item.status || 'Normal'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  };

  const renderViolationsReport = () => {
    if (loading) return <LoadingSpinner message="Loading violations report..." />;
    if (error) return <ErrorMessage error={error} onRetry={loadReports} />;

    return (
      <div className="violations-report">
        <h3>Resource Allocation Violations</h3>
        {violations.length === 0 ? (
          <p>No violations found. All resource allocations are valid.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Allocation ID</th>
                <th>Event</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Resource</th>
                <th>Type</th>
                <th>Quantity Used</th>
                <th>Violation Reason</th>
              </tr>
            </thead>
            <tbody>
              {violations.map((violation, index) => (
                <tr key={violation.allocation_id || violation.allocationId || index}>
                  <td>{violation.allocation_id || violation.allocationId}</td>
                  <td>{violation.event_title || violation.eventTitle}</td>
                  <td>{violation.start_time || violation.startTime}</td>
                  <td>{violation.end_time || violation.endTime}</td>
                  <td>{violation.resource_name || violation.resourceName}</td>
                  <td>{violation.resource_type || violation.resourceType}</td>
                  <td>{violation.quantity_used || violation.quantityUsed}</td>
                  <td style={{ color: '#e74c3c', fontWeight: 'bold' }}>
                    {violation.violation_reason || violation.violationReason}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  };

  const renderDoubleBookingsReport = () => {
    if (loading) return <LoadingSpinner message="Loading double bookings report..." />;
    if (error) return <ErrorMessage error={error} onRetry={loadReports} />;

    return (
      <div className="double-bookings-report">
        <h3>Double-Booked Users</h3>
        {doubleBookings.length === 0 ? (
          <p>No double bookings found. All users are properly scheduled.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Event 1</th>
                <th>Event 1 Time</th>
                <th>Event 2</th>
                <th>Event 2 Time</th>
              </tr>
            </thead>
            <tbody>
              {doubleBookings.map((booking, index) => (
                <tr key={index}>
                  <td>{booking.user_name || booking.userName}</td>
                  <td>{booking.user_email || booking.userEmail}</td>
                  <td>{booking.event1_title || booking.event1Title}</td>
                  <td>
                    {booking.event1_start || booking.event1Start} - {booking.event1_end || booking.event1End}
                  </td>
                  <td>{booking.event2_title || booking.event2Title}</td>
                  <td>
                    {booking.event2_start || booking.event2Start} - {booking.event2_end || booking.event2End}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  };

  const renderParentChildValidationReport = () => {
    if (loading) return <LoadingSpinner message="Loading parent-child validation report..." />;
    if (error) return <ErrorMessage error={error} onRetry={loadReports} />;

    return (
      <div className="parent-child-validation-report">
        <h3>Parent-Child Event Validation</h3>
        {parentChildValidation.length === 0 ? (
          <p>No validation issues found. All parent-child relationships are valid.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Parent Event</th>
                <th>Parent Time</th>
                <th>Organization</th>
                <th>Total Children</th>
                <th>Violating Children</th>
                <th>Violation Details</th>
                <th>Hours Before Start</th>
                <th>Hours After End</th>
              </tr>
            </thead>
            <tbody>
              {parentChildValidation.map((item, index) => (
                <tr key={index}>
                  <td>{item.parent_event_title || item.parentEventTitle}</td>
                  <td>
                    {item.parent_start_time || item.parentStartTime} - {item.parent_end_time || item.parentEndTime}
                  </td>
                  <td>{item.parent_organization_name || item.parentOrganizationName}</td>
                  <td>{item.total_children || item.totalChildren}</td>
                  <td style={{ color: '#e74c3c', fontWeight: 'bold' }}>
                    {item.violating_children_count || item.violatingChildrenCount}
                  </td>
                  <td>{item.violating_children_list || item.violatingChildrenList || 'N/A'}</td>
                  <td>{item.hours_before_parent_start || item.hoursBeforeParentStart || 0}</td>
                  <td>{item.hours_after_parent_end || item.hoursAfterParentEnd || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  };

  const renderExternalThresholdsReport = () => {
    if (loading) return <LoadingSpinner message="Loading external attendee thresholds report..." />;
    if (error) return <ErrorMessage error={error} onRetry={loadReports} />;

    return (
      <div className="external-thresholds-report">
        <h3>Events Exceeding External Attendee Thresholds</h3>
        <div style={{ marginBottom: '1rem' }}>
          <label>
            Threshold: 
            <input
              type="number"
              value={externalThreshold}
              onChange={(e) => setExternalThreshold(parseInt(e.target.value) || 10)}
              min="1"
              style={{ marginLeft: '0.5rem', padding: '0.25rem' }}
            />
          </label>
        </div>
        {externalThresholds.length === 0 ? (
          <p>No events exceed the threshold of {externalThreshold} external attendees.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Event</th>
                <th>Time</th>
                <th>Capacity</th>
                <th>External Attendees</th>
                <th>External %</th>
              </tr>
            </thead>
            <tbody>
              {externalThresholds.map((item, index) => (
                <tr key={index}>
                  <td>{item.event_title || item.eventTitle}</td>
                  <td>
                    {item.start_time || item.startTime} - {item.end_time || item.endTime}
                  </td>
                  <td>{item.capacity}</td>
                  <td style={{ color: '#e74c3c', fontWeight: 'bold' }}>
                    {item.external_attendee_count || item.externalAttendeeCount}
                  </td>
                  <td>
                    {(() => {
                      const percentage = item.external_attendee_percentage !== null && item.external_attendee_percentage !== undefined
                        ? item.external_attendee_percentage
                        : item.externalAttendeePercentage !== null && item.externalAttendeePercentage !== undefined
                        ? item.externalAttendeePercentage
                        : null;
                      
                      if (percentage !== null && typeof percentage === 'number' && !isNaN(percentage)) {
                        return `${percentage.toFixed(2)}%`;
                      }
                      return 'N/A';
                    })()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  };

  const renderGlobalResourceUsageReport = () => {
    if (loading) return <LoadingSpinner message="Loading global resource usage report..." />;
    if (error) return <ErrorMessage error={error} onRetry={loadReports} />;

    return (
      <div className="global-resource-usage-report">
        <h3>Global Resource Usage</h3>
        {globalResourceUsage.length === 0 ? (
          <p>No global resources found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Resource Name</th>
                <th>Type</th>
                <th>Max Concurrent Usage</th>
                <th>Organizations Using</th>
                <th>Total Allocations</th>
                <th>Total Hours</th>
                <th>Organizations List</th>
              </tr>
            </thead>
            <tbody>
              {globalResourceUsage.map((item, index) => (
                <tr key={index}>
                  <td>{item.resource_name || item.resourceName}</td>
                  <td>{item.resource_type || item.resourceType}</td>
                  <td>{item.max_concurrent_usage || item.maxConcurrentUsage || 'N/A'}</td>
                  <td>{item.organizations_using_count || item.organizationsUsingCount || 0}</td>
                  <td>{item.total_allocations || item.totalAllocations || 0}</td>
                  <td>{item.total_hours || item.totalHours || 0}</td>
                  <td>{item.organizations_using || item.organizationsUsing || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  };

  return (
    <div className="reporting-dashboard">
      <h2>Reporting Dashboard</h2>
      <div className="report-tabs">
        <button
          className={activeTab === 'utilization' ? 'active' : ''}
          onClick={() => setActiveTab('utilization')}
        >
          Resource Utilization
        </button>
        <button
          className={activeTab === 'utilization-per-org' ? 'active' : ''}
          onClick={() => setActiveTab('utilization-per-org')}
        >
          Utilization Per Org
        </button>
        <button
          className={activeTab === 'violations' ? 'active' : ''}
          onClick={() => setActiveTab('violations')}
        >
          Resource Violations
        </button>
        <button
          className={activeTab === 'double-bookings' ? 'active' : ''}
          onClick={() => setActiveTab('double-bookings')}
        >
          Double Bookings
        </button>
        <button
          className={activeTab === 'parent-child' ? 'active' : ''}
          onClick={() => setActiveTab('parent-child')}
        >
          Parent-Child Validation
        </button>
        <button
          className={activeTab === 'external-thresholds' ? 'active' : ''}
          onClick={() => setActiveTab('external-thresholds')}
        >
          External Thresholds
        </button>
        <button
          className={activeTab === 'global-resources' ? 'active' : ''}
          onClick={() => setActiveTab('global-resources')}
        >
          Global Resources
        </button>
      </div>

      <div className="report-content">
        {activeTab === 'utilization' && renderUtilizationReport()}
        {activeTab === 'utilization-per-org' && renderUtilizationPerOrgReport()}
        {activeTab === 'violations' && renderViolationsReport()}
        {activeTab === 'double-bookings' && renderDoubleBookingsReport()}
        {activeTab === 'parent-child' && renderParentChildValidationReport()}
        {activeTab === 'external-thresholds' && renderExternalThresholdsReport()}
        {activeTab === 'global-resources' && renderGlobalResourceUsageReport()}
      </div>
    </div>
  );
};

export default ReportingDashboard;

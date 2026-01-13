import { useState, useEffect } from 'react';
import { useOrganization } from '../../context/OrganizationContext';
import {
  getResourceUtilizationReport,
  getResourceViolationsReport,
  getDoubleBookingsReport,
  getParentChildValidationReport,
  getExternalAttendeeThresholdsReport,
} from '../../services/api';
import LoadingSpinner from '../LoadingSpinner';
import ErrorMessage from '../ErrorMessage';

const ReportingDashboard = () => {
  const { selectedOrganization } = useOrganization();
  const [activeTab, setActiveTab] = useState('utilization');
  const [utilizationData, setUtilizationData] = useState([]);
  const [violations, setViolations] = useState([]);
  const [doubleBookings, setDoubleBookings] = useState([]);
  const [parentChildValidation, setParentChildValidation] = useState([]);
  const [externalThresholds, setExternalThresholds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadReports();
  }, [activeTab]);

  const loadReports = async () => {
    setLoading(true);
    setError(null);

    try {
      if (activeTab === 'utilization') {
        const response = await getResourceUtilizationReport();
        setUtilizationData(response.data);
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
        const response = await getExternalAttendeeThresholdsReport();
        setExternalThresholds(response.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load reports');
      // Mock data for development
      if (activeTab === 'utilization') {
        setUtilizationData([
          {
            resourceId: 1,
            resourceName: 'Conference Room A',
            totalAllocations: 5,
            totalHours: 25,
            utilizationRate: 0.75,
          },
          {
            resourceId: 2,
            resourceName: 'Projector',
            totalAllocations: 8,
            totalHours: 40,
            utilizationRate: 0.85,
          },
        ]);
      } else if (activeTab === 'violations') {
        setViolations([
          {
            id: 1,
            type: 'capacity_exceeded',
            eventId: 2,
            eventName: 'Workshop Session 1',
            resourceId: 1,
            resourceName: 'Conference Room A',
            message: 'Event capacity exceeds resource capacity',
          },
        ]);
      }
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
                <th>Resource</th>
                <th>Total Allocations</th>
                <th>Total Hours</th>
                <th>Utilization Rate</th>
              </tr>
            </thead>
            <tbody>
              {utilizationData.map((item, index) => (
                <tr key={item.resourceId || index}>
                  <td>{item.resourceName || item.name}</td>
                  <td>{item.totalAllocations || item.allocations}</td>
                  <td>{item.totalHours || item.hours}</td>
                  <td>{item.utilizationRate ? (item.utilizationRate * 100).toFixed(1) + '%' : 'N/A'}</td>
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
        <h3>Violations Report</h3>
        {violations.length === 0 ? (
          <p>No violations found.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Type</th>
                <th>Event</th>
                <th>Resource</th>
                <th>Message</th>
              </tr>
            </thead>
            <tbody>
              {violations.map((violation) => (
                <tr key={violation.id}>
                  <td>{violation.type}</td>
                  <td>{violation.eventName}</td>
                  <td>{violation.resourceName}</td>
                  <td>{violation.message}</td>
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
          External Attendee Thresholds
        </button>
      </div>

      <div className="report-content">
        {activeTab === 'utilization' && renderUtilizationReport()}
        {activeTab === 'violations' && renderViolationsReport()}
        {activeTab === 'double-bookings' && (
          <div>
            <h3>Double Bookings Report</h3>
            {loading ? <LoadingSpinner /> : doubleBookings.length === 0 ? <p>No double bookings found.</p> : <pre>{JSON.stringify(doubleBookings, null, 2)}</pre>}
          </div>
        )}
        {activeTab === 'parent-child' && (
          <div>
            <h3>Parent-Child Validation Report</h3>
            {loading ? <LoadingSpinner /> : parentChildValidation.length === 0 ? <p>No validation issues found.</p> : <pre>{JSON.stringify(parentChildValidation, null, 2)}</pre>}
          </div>
        )}
        {activeTab === 'external-thresholds' && (
          <div>
            <h3>External Attendee Thresholds Report</h3>
            {loading ? <LoadingSpinner /> : externalThresholds.length === 0 ? <p>No threshold violations found.</p> : <pre>{JSON.stringify(externalThresholds, null, 2)}</pre>}
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportingDashboard;


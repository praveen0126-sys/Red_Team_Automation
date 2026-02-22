import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Reports.css';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [scans, setScans] = useState([]);
  const [exploits, setExploits] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    scan_id: '',
    exploit_id: '',
    severity: 'medium'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [reportsRes, scansRes, exploitsRes] = await Promise.all([
        axios.get('/api/reports'),
        axios.get('/api/scans'),
        axios.get('/api/exploits')
      ]);
      setReports(reportsRes.data);
      setScans(scansRes.data);
      setExploits(exploitsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/reports', formData);
      fetchData();
      setShowForm(false);
      setFormData({
        title: '',
        content: '',
        scan_id: '',
        exploit_id: '',
        severity: 'medium'
      });
    } catch (error) {
      console.error('Error creating report:', error);
    }
  };

  const handleView = (report) => {
    setSelectedReport(report);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return '#e74c3c';
      case 'high': return '#f39c12';
      case 'medium': return '#3498db';
      case 'low': return '#27ae60';
      default: return '#95a5a6';
    }
  };

  if (loading) {
    return <div className="loading">Loading reports...</div>;
  }

  return (
    <div className="reports">
      <div className="reports-header">
        <h1>Reports</h1>
        <button 
          className="add-btn"
          onClick={() => {
            setShowForm(true);
            setFormData({
              title: '',
              content: '',
              scan_id: '',
              exploit_id: '',
              severity: 'medium'
            });
          }}
        >
          Create Report
        </button>
      </div>

      {showForm && (
        <div className="modal">
          <div className="modal-content">
            <h2>Create Report</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Severity</label>
                <select
                  name="severity"
                  value={formData.severity}
                  onChange={handleChange}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div className="form-group">
                <label>Associated Scan</label>
                <select
                  name="scan_id"
                  value={formData.scan_id}
                  onChange={handleChange}
                >
                  <option value="">Select a scan (optional)</option>
                  {scans.map(scan => (
                    <option key={scan.id} value={scan.id}>
                      {scan.scan_type} - {scan.target_name} ({new Date(scan.created_at).toLocaleDateString()})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Associated Exploit</label>
                <select
                  name="exploit_id"
                  value={formData.exploit_id}
                  onChange={handleChange}
                >
                  <option value="">Select an exploit (optional)</option>
                  {exploits.map(exploit => (
                    <option key={exploit.id} value={exploit.id}>
                      {exploit.name} ({exploit.status})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Content *</label>
                <textarea
                  name="content"
                  value={formData.content}
                  onChange={handleChange}
                  rows="8"
                  required
                  placeholder="Enter detailed report content..."
                />
              </div>
              <div className="form-actions">
                <button type="submit">Create Report</button>
                <button type="button" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="reports-list">
        {reports.length === 0 ? (
          <p>No reports created yet. Create your first report to document your findings.</p>
        ) : (
          reports.map(report => (
            <div key={report.id} className="report-card">
              <div className="report-header">
                <h3>{report.title}</h3>
                <span 
                  className="severity"
                  style={{ color: getSeverityColor(report.severity) }}
                >
                  {report.severity}
                </span>
              </div>
              <div className="report-info">
                <p><strong>Date:</strong> {new Date(report.created_at).toLocaleString()}</p>
                {report.scan_type && <p><strong>Scan:</strong> {report.scan_type}</p>}
                {report.exploit_name && <p><strong>Exploit:</strong> {report.exploit_name}</p>}
                <p><strong>Summary:</strong> {report.content.substring(0, 150)}...</p>
              </div>
              <div className="report-actions">
                <button onClick={() => handleView(report)}>View Full Report</button>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedReport && (
        <div className="modal">
          <div className="modal-content report-modal">
            <h2>{selectedReport.title}</h2>
            <div className="report-details">
              <div className="report-meta">
                <p><strong>Date:</strong> {new Date(selectedReport.created_at).toLocaleString()}</p>
                <p><strong>Severity:</strong> <span style={{ color: getSeverityColor(selectedReport.severity) }}>{selectedReport.severity}</span></p>
                {selectedReport.scan_type && <p><strong>Associated Scan:</strong> {selectedReport.scan_type}</p>}
                {selectedReport.exploit_name && <p><strong>Associated Exploit:</strong> {selectedReport.exploit_name}</p>}
              </div>
              <div className="report-content">
                <h3>Report Content</h3>
                <div className="content-text">
                  {selectedReport.content.split('\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </div>
            <div className="form-actions">
              <button onClick={() => setSelectedReport(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;

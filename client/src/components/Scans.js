import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Scans.css';

const Scans = () => {
  const [scans, setScans] = useState([]);
  const [targets, setTargets] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedScan, setSelectedScan] = useState(null);
  const [formData, setFormData] = useState({
    target_id: '',
    scan_type: 'nmap'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [scansRes, targetsRes] = await Promise.all([
        axios.get('/api/scans'),
        axios.get('/api/targets')
      ]);
      setScans(scansRes.data);
      setTargets(targetsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/scans', formData);
      fetchData();
      setShowForm(false);
      setFormData({ target_id: '', scan_type: 'nmap' });
    } catch (error) {
      console.error('Error starting scan:', error);
    }
  };

  const handleViewResults = async (scanId) => {
    try {
      const response = await axios.get(`/api/scans/${scanId}`);
      setSelectedScan(response.data);
    } catch (error) {
      console.error('Error fetching scan results:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#27ae60';
      case 'running': return '#3498db';
      case 'failed': return '#e74c3c';
      default: return '#f39c12';
    }
  };

  if (loading) {
    return <div className="loading">Loading scans...</div>;
  }

  return (
    <div className="scans">
      <div className="scans-header">
        <h1>Scans</h1>
        <button 
          className="add-btn"
          onClick={() => setShowForm(true)}
          disabled={targets.length === 0}
        >
          Start Scan
        </button>
      </div>

      {targets.length === 0 && (
        <div className="warning">
          <p>No targets available. Please add targets first before starting scans.</p>
        </div>
      )}

      {showForm && (
        <div className="modal">
          <div className="modal-content">
            <h2>Start New Scan</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Target *</label>
                <select
                  name="target_id"
                  value={formData.target_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a target</option>
                  {targets.map(target => (
                    <option key={target.id} value={target.id}>
                      {target.name} ({target.ip_address || target.domain})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Scan Type *</label>
                <select
                  name="scan_type"
                  value={formData.scan_type}
                  onChange={handleChange}
                >
                  <option value="nmap">Nmap Port Scan</option>
                  <option value="vulnerability">Vulnerability Scan</option>
                  <option value="quick">Quick Scan</option>
                </select>
              </div>
              <div className="form-actions">
                <button type="submit">Start Scan</button>
                <button type="button" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="scans-list">
        {scans.length === 0 ? (
          <p>No scans performed yet. Start your first scan to see results here.</p>
        ) : (
          scans.map(scan => (
            <div key={scan.id} className="scan-card">
              <div className="scan-header">
                <h3>{scan.scan_type} Scan</h3>
                <span 
                  className="status"
                  style={{ color: getStatusColor(scan.status) }}
                >
                  {scan.status}
                </span>
              </div>
              <div className="scan-info">
                <p><strong>Target:</strong> {scan.target_name || 'Unknown'}</p>
                <p><strong>Started:</strong> {new Date(scan.created_at).toLocaleString()}</p>
                {scan.completed_at && (
                  <p><strong>Completed:</strong> {new Date(scan.completed_at).toLocaleString()}</p>
                )}
              </div>
              <div className="scan-actions">
                <button onClick={() => handleViewResults(scan.id)}>
                  View Results
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedScan && (
        <div className="modal">
          <div className="modal-content results-modal">
            <h2>Scan Results</h2>
            <div className="scan-details">
              <p><strong>Type:</strong> {selectedScan.scan_type}</p>
              <p><strong>Target:</strong> {selectedScan.target_name}</p>
              <p><strong>Status:</strong> {selectedScan.status}</p>
              {selectedScan.started_at && (
                <p><strong>Started:</strong> {new Date(selectedScan.started_at).toLocaleString()}</p>
              )}
              {selectedScan.completed_at && (
                <p><strong>Completed:</strong> {new Date(selectedScan.completed_at).toLocaleString()}</p>
              )}
            </div>
            <div className="results-content">
              <h3>Output:</h3>
              <pre>{selectedScan.results || 'No results available'}</pre>
            </div>
            <div className="form-actions">
              <button onClick={() => setSelectedScan(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Scans;

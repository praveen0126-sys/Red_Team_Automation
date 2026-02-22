import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    targets: 0,
    scans: 0,
    exploits: 0,
    reports: 0
  });
  const [recentScans, setRecentScans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [targetsRes, scansRes, exploitsRes, reportsRes] = await Promise.all([
        axios.get('/api/targets'),
        axios.get('/api/scans'),
        axios.get('/api/exploits'),
        axios.get('/api/reports')
      ]);

      setStats({
        targets: targetsRes.data.length,
        scans: scansRes.data.length,
        exploits: exploitsRes.data.length,
        reports: reportsRes.data.length
      });

      setRecentScans(scansRes.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Targets</h3>
          <div className="stat-number">{stats.targets}</div>
        </div>
        <div className="stat-card">
          <h3>Scans</h3>
          <div className="stat-number">{stats.scans}</div>
        </div>
        <div className="stat-card">
          <h3>Exploits</h3>
          <div className="stat-number">{stats.exploits}</div>
        </div>
        <div className="stat-card">
          <h3>Reports</h3>
          <div className="stat-number">{stats.reports}</div>
        </div>
      </div>

      <div className="recent-activity">
        <h2>Recent Scans</h2>
        <div className="activity-list">
          {recentScans.length === 0 ? (
            <p>No scans performed yet</p>
          ) : (
            recentScans.map(scan => (
              <div key={scan.id} className="activity-item">
                <div className="activity-info">
                  <h4>{scan.scan_type} Scan</h4>
                  <p>Target: {scan.target_name || 'Unknown'}</p>
                  <p>Status: <span className={`status ${scan.status}`}>{scan.status}</span></p>
                </div>
                <div className="activity-time">
                  {new Date(scan.created_at).toLocaleString()}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

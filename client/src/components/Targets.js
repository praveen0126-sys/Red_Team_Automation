import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Targets.css';

const Targets = () => {
  const [targets, setTargets] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingTarget, setEditingTarget] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    ip_address: '',
    domain: '',
    description: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTargets();
  }, []);

  const fetchTargets = async () => {
    try {
      const response = await axios.get('/api/targets');
      setTargets(response.data);
    } catch (error) {
      console.error('Error fetching targets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingTarget) {
        await axios.put(`/api/targets/${editingTarget.id}`, formData);
      } else {
        await axios.post('/api/targets', formData);
      }
      
      fetchTargets();
      setShowForm(false);
      setEditingTarget(null);
      setFormData({ name: '', ip_address: '', domain: '', description: '' });
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Failed to save target. Please try again.';
      setError(errorMsg);
      console.error('Error saving target:', error);
    }
  };

  const handleEdit = (target) => {
    setEditingTarget(target);
    setFormData({
      name: target.name,
      ip_address: target.ip_address || '',
      domain: target.domain || '',
      description: target.description || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this target?')) {
      try {
        await axios.delete(`/api/targets/${id}`);
        fetchTargets();
      } catch (error) {
        console.error('Error deleting target:', error);
      }
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  if (loading) {
    return <div className="loading">Loading targets...</div>;
  }

  return (
    <div className="targets">
      <div className="targets-header">
        <h1>Targets</h1>
        <button 
          className="add-btn"
          onClick={() => {
            setShowForm(true);
            setEditingTarget(null);
            setFormData({ name: '', ip_address: '', domain: '', description: '' });
          }}
        >
          Add Target
        </button>
      </div>

      {showForm && (
        <div className="modal">
          <div className="modal-content">
            <h2>{editingTarget ? 'Edit Target' : 'Add Target'}</h2>
            {error && <div className="error-message">{error}</div>}
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>IP Address</label>
                <input
                  type="text"
                  name="ip_address"
                  value={formData.ip_address}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Domain</label>
                <input
                  type="text"
                  name="domain"
                  value={formData.domain}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="3"
                />
              </div>
              <div className="form-actions">
                <button type="submit">
                  {editingTarget ? 'Update' : 'Create'}
                </button>
                <button type="button" onClick={() => { setShowForm(false); setError(''); }}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="targets-grid">
        {targets.length === 0 ? (
          <p>No targets found. Add your first target to get started.</p>
        ) : (
          targets.map(target => (
            <div key={target.id} className="target-card">
              <h3>{target.name}</h3>
              <div className="target-info">
                {target.ip_address && <p><strong>IP:</strong> {target.ip_address}</p>}
                {target.domain && <p><strong>Domain:</strong> {target.domain}</p>}
                {target.description && <p><strong>Description:</strong> {target.description}</p>}
                <p><strong>Status:</strong> <span className={`status ${target.status}`}>{target.status}</span></p>
              </div>
              <div className="target-actions">
                <button onClick={() => handleEdit(target)}>Edit</button>
                <button onClick={() => handleDelete(target.id)} className="delete-btn">Delete</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Targets;

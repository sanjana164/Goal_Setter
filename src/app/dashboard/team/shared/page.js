"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function PushSharedGoalPage() {
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    thrustArea: 'Revenue & Growth',
    title: '',
    description: '',
    uom: 'Numeric',
    target: '',
    employeeIds: [],
  });

  useEffect(() => {
    fetch('/api/team/shared-goals')
      .then(res => res.json())
      .then(data => setTeam(data || []))
      .catch(err => setError(err.message));
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (empId) => {
    setFormData(prev => {
      const isSelected = prev.employeeIds.includes(empId);
      return {
        ...prev,
        employeeIds: isSelected 
          ? prev.employeeIds.filter(id => id !== empId)
          : [...prev.employeeIds, empId]
      };
    });
  };

  const selectAll = () => {
    setFormData(prev => ({
      ...prev,
      employeeIds: team.map(m => m._id)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (formData.employeeIds.length === 0) {
      setError('Please select at least one team member.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/team/shared-goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccess(`Successfully pushed shared goal to ${data.count} team member(s)!`);
      
      // Reset form
      setFormData({
        thrustArea: 'Revenue & Growth',
        title: '',
        description: '',
        uom: 'Numeric',
        target: '',
        employeeIds: [],
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const thrustAreas = [
    'Revenue & Growth',
    'Operational Excellence',
    'Customer Satisfaction',
    'Innovation',
    'People & Culture'
  ];

  return (
    <div className="animate-fade-in" style={{ maxWidth: '900px' }}>
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 className="heading-1">Push Shared Goal</h1>
        <p className="text-muted">Distribute a departmental KPI to multiple team members at once.</p>
      </div>

      <div className="card">
        {error && <div style={{ color: 'var(--danger)', marginBottom: '1.5rem', padding: '1rem', background: '#FEF2F2', borderRadius: '8px' }}>{error}</div>}
        {success && <div style={{ color: 'var(--success)', marginBottom: '1.5rem', padding: '1rem', background: '#ecfdf5', borderRadius: '8px' }}>{success}</div>}

        <form onSubmit={handleSubmit}>
          
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
            
            {/* Left Column: Goal Details */}
            <div>
              <h3 className="heading-3" style={{ marginBottom: '1.5rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border)' }}>Goal Definition</h3>
              
              <div className="input-group">
                <label>Thrust Area</label>
                <select name="thrustArea" className="input-field" value={formData.thrustArea} onChange={handleChange} required>
                  {thrustAreas.map(area => (
                    <option key={area} value={area}>{area}</option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label>Goal Title</label>
                <input type="text" name="title" className="input-field" value={formData.title} onChange={handleChange} placeholder="e.g., Department Safety Record" required />
              </div>

              <div className="input-group">
                <label>Description (Optional)</label>
                <textarea name="description" className="input-field" value={formData.description} onChange={handleChange} rows="3"></textarea>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div className="input-group">
                  <label>Unit of Measurement</label>
                  <select name="uom" className="input-field" value={formData.uom} onChange={handleChange} required>
                    <option value="Numeric">Numeric</option>
                    <option value="%">% Percentage</option>
                    <option value="Timeline">Timeline</option>
                    <option value="Zero">Zero-based</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>Target Value</label>
                  <input type="number" name="target" className="input-field" value={formData.target} onChange={handleChange} required />
                </div>
              </div>
              <p className="text-muted" style={{ fontSize: '0.875rem' }}>* Weightage will default to 10% and can be adjusted by the employee.</p>
            </div>

            {/* Right Column: Assignees */}
            <div style={{ backgroundColor: 'var(--surface-hover)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3 className="heading-3">Assign To</h3>
                <button type="button" onClick={selectAll} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontWeight: '600', fontSize: '0.875rem' }}>
                  Select All
                </button>
              </div>
              
              {team.length === 0 ? (
                <p className="text-muted">No direct reports found.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '400px', overflowY: 'auto' }}>
                  {team.map(member => (
                    <label key={member._id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', backgroundColor: 'var(--surface)', borderRadius: '0.375rem', border: '1px solid var(--border)', cursor: 'pointer' }}>
                      <input 
                        type="checkbox" 
                        checked={formData.employeeIds.includes(member._id)}
                        onChange={() => handleCheckboxChange(member._id)}
                        style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
                      />
                      <div>
                        <div style={{ fontWeight: '600', fontSize: '0.875rem', color: 'var(--text-main)' }}>{member.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{member.email}</div>
                      </div>
                    </label>
                  ))}
                </div>
              )}
            </div>

          </div>

          <div style={{ marginTop: '2.5rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <Link href="/dashboard/team" className="btn btn-outline">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Pushing Goals...' : 'Push Shared Goal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

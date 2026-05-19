"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CreateGoalPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    thrustArea: '',
    title: '',
    description: '',
    uom: 'Numeric',
    target: '',
    weightage: 10,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create goal');
      }

      router.push('/dashboard/goals');
      router.refresh();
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
    <div className="animate-fade-in" style={{ maxWidth: '800px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <Link href="/dashboard/goals" style={{ color: 'var(--text-muted)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
          &larr; Back to Goals
        </Link>
        <h1 className="heading-1">Create New Goal</h1>
        <p className="text-muted">Define your objectives, targets, and weightage.</p>
      </div>

      <div className="card">
        {error && <div style={{ color: 'var(--danger)', marginBottom: '1.5rem', padding: '1rem', background: '#FEF2F2', borderRadius: '8px' }}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="thrustArea">Thrust Area</label>
            <select
              id="thrustArea"
              name="thrustArea"
              className="input-field"
              value={formData.thrustArea}
              onChange={handleChange}
              required
            >
              <option value="" disabled>Select a thrust area</option>
              {thrustAreas.map(area => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
          </div>

          <div className="input-group">
            <label htmlFor="title">Goal Title</label>
            <input
              type="text"
              id="title"
              name="title"
              className="input-field"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g., Increase Q3 Sales Revenue"
              required
            />
          </div>

          <div className="input-group">
            <label htmlFor="description">Description (Optional)</label>
            <textarea
              id="description"
              name="description"
              className="input-field"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              placeholder="Brief details about how you will achieve this..."
            ></textarea>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="input-group">
              <label htmlFor="uom">Unit of Measurement (UoM)</label>
              <select
                id="uom"
                name="uom"
                className="input-field"
                value={formData.uom}
                onChange={handleChange}
                required
              >
                <option value="Numeric">Numeric</option>
                <option value="%">% Percentage</option>
                <option value="Timeline">Timeline</option>
                <option value="Zero">Zero-based</option>
              </select>
            </div>

            <div className="input-group">
              <label htmlFor="target">Target Value</label>
              <input
                type="number"
                id="target"
                name="target"
                className="input-field"
                value={formData.target}
                onChange={handleChange}
                placeholder="e.g., 500000"
                required
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="weightage">Weightage (%)</label>
            <input
              type="number"
              id="weightage"
              name="weightage"
              className="input-field"
              value={formData.weightage}
              onChange={handleChange}
              min="10"
              max="100"
              required
            />
            <small className="text-muted">Minimum weightage per goal is 10%.</small>
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
            <Link href="/dashboard/goals" className="btn btn-outline">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Draft'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

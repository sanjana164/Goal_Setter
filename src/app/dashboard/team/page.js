"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function TeamGoalsPage() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchGoals = async () => {
    try {
      const res = await fetch('/api/team/goals');
      if (!res.ok) throw new Error('Failed to fetch team goals');
      const data = await res.json();
      setGoals(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const handleAction = async (goalId, action) => {
    try {
      const targetInput = document.getElementById(`target-${goalId}`);
      const weightageInput = document.getElementById(`weightage-${goalId}`);
      
      const payload = { goalId, action };
      
      if (action === 'Approved') {
        if (targetInput) payload.target = Number(targetInput.value);
        if (weightageInput) payload.weightage = Number(weightageInput.value);
      }

      const res = await fetch('/api/team/goals', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Failed to update goal');
      
      // Refresh list
      fetchGoals();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) return <div>Loading pending goals...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="heading-1">Team Goals Approval</h1>
          <p className="text-muted">Review goals submitted by your team members.</p>
        </div>
        <div>
          <Link href="/dashboard/team/shared" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
            Push Shared Goal
          </Link>
        </div>
      </div>

      {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', padding: '1rem', background: '#FEF2F2', borderRadius: '8px' }}>{error}</div>}

      {goals.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <p className="text-muted">No pending goals require your approval at this time.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '2rem' }}>
          {goals.map(goal => (
            <div key={goal._id} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span className="text-muted" style={{ fontWeight: '500' }}>{goal.employeeId.name}</span>
                <span className="badge badge-pending">
                  {goal.status}
                </span>
              </div>
              <h3 className="heading-3" style={{ marginBottom: '0.25rem' }}>{goal.title}</h3>
              <p className="text-muted" style={{ fontSize: '0.75rem', marginBottom: '1rem' }}>Thrust Area: {goal.thrustArea}</p>
              
              <div style={{ padding: '1rem', background: 'var(--surface-hover)', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', alignItems: 'center' }}>
                  <span className="text-muted" style={{ fontSize: '0.875rem' }}>Target:</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input 
                      type="number" 
                      defaultValue={goal.target}
                      id={`target-${goal._id}`}
                      style={{ width: '80px', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border)', fontWeight: '600' }}
                    />
                    <span style={{ fontWeight: '600' }}>{goal.uom !== 'Numeric' && goal.uom !== 'Zero' ? goal.uom : ''}</span>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="text-muted" style={{ fontSize: '0.875rem' }}>Weightage:</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <input 
                      type="number" 
                      defaultValue={goal.weightage}
                      id={`weightage-${goal._id}`}
                      style={{ width: '60px', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border)', textAlign: 'center', fontWeight: '600' }}
                    />
                    <span style={{ fontWeight: '600' }}>%</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto' }}>
                <button 
                  className="btn btn-danger" 
                  style={{ flex: 1 }}
                  onClick={() => handleAction(goal._id, 'Returned')}
                >
                  Return
                </button>
                <button 
                  className="btn btn-primary" 
                  style={{ flex: 1, backgroundColor: 'var(--secondary)' }}
                  onClick={() => handleAction(goal._id, 'Approved')}
                >
                  Approve
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

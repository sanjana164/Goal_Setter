"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function GoalsPage() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  const fetchGoals = async () => {
    try {
      const res = await fetch('/api/goals');
      if (!res.ok) throw new Error('Failed to fetch goals');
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

  const totalWeightage = goals.reduce((sum, g) => sum + g.weightage, 0);
  const draftGoals = goals.filter(g => g.status === 'Draft');
  
  const submitForApproval = async () => {
    setError('');
    setSubmitSuccess('');
    try {
      const res = await fetch('/api/goals/submit', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setSubmitSuccess('Goals successfully submitted for approval!');
      fetchGoals();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div>Loading goals...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="heading-1">My Goals</h1>
        <Link href="/dashboard/goals/create" className="btn btn-primary">
          + Create Goal
        </Link>
      </div>

      {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', padding: '1rem', background: '#FEF2F2', borderRadius: '8px' }}>{error}</div>}
      {submitSuccess && <div style={{ color: 'var(--secondary)', marginBottom: '1rem', padding: '1rem', background: '#D1FAE5', borderRadius: '8px' }}>{submitSuccess}</div>}

      <div className="card" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 className="heading-3">Goal Overview</h3>
          <p className="text-muted">You have {goals.length}/8 goals set.</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: totalWeightage === 100 ? 'var(--secondary)' : 'var(--warning)' }}>
            {totalWeightage}% / 100%
          </div>
          <p className="text-muted">Total Weightage</p>
        </div>
      </div>

      {draftGoals.length > 0 && (
        <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
          <button 
            className="btn btn-primary" 
            onClick={submitForApproval}
            disabled={totalWeightage !== 100 || goals.length > 8}
          >
            Submit for Approval
          </button>
        </div>
      )}

      {goals.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <p className="text-muted">No goals found. Start by creating your first goal.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))', gap: '2rem' }}>
          {goals.map(goal => (
            <div key={goal._id} className="card" style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
              {goal.isSharedGoal && (
                <div style={{ position: 'absolute', top: '-10px', right: '-10px', background: 'var(--primary)', color: 'white', padding: '0.25rem 0.75rem', borderRadius: '1rem', fontSize: '0.75rem', fontWeight: 'bold', boxShadow: 'var(--shadow-sm)', zIndex: 2 }}>
                  Shared KPI
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', alignItems: 'center' }}>
                <div>
                  <span className="text-muted" style={{ fontSize: '0.875rem', marginRight: '0.5rem' }}>{goal.thrustArea}</span>
                  <span className={`badge ${goal.status === 'Draft' ? 'badge-draft' : goal.status === 'Pending Approval' ? 'badge-pending' : goal.status === 'Approved' ? 'badge-approved' : 'badge-returned'}`}>
                    {goal.status}
                  </span>
                </div>
                {goal.status !== 'Approved' && (
                  <button 
                    onClick={async () => {
                      if (confirm('Are you sure you want to delete this goal?')) {
                        try {
                          const res = await fetch(`/api/goals/${goal._id}`, { method: 'DELETE' });
                          if (!res.ok) throw new Error('Failed to delete goal');
                          fetchGoals();
                        } catch (err) {
                          alert(err.message);
                        }
                      }
                    }}
                    style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.25rem' }}
                    title="Delete Goal"
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                  </button>
                )}
              </div>
              <h3 className="heading-3" style={{ marginBottom: '0.5rem', fontSize: '1.25rem' }}>{goal.title}</h3>
              <p className="text-muted" style={{ flex: 1, marginBottom: '1.5rem', fontSize: '0.875rem' }}>{goal.description}</p>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: 'auto' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Target</div>
                  <div style={{ fontWeight: '600' }}>{goal.target} {goal.uom !== 'Numeric' && goal.uom !== 'Zero' ? goal.uom : ''}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Weightage</div>
                  {goal.status === 'Draft' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <input 
                        type="number" 
                        min="10" 
                        max="100" 
                        defaultValue={goal.weightage}
                        onBlur={(e) => {
                          const val = e.target.value;
                          if (val && val !== String(goal.weightage)) {
                            fetch(`/api/goals/${goal._id}/weightage`, {
                              method: 'PATCH',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ weightage: val })
                            }).then(res => {
                               if(!res.ok) { res.json().then(err => alert(err.error)); e.target.value = goal.weightage; }
                               else fetchGoals();
                            });
                          }
                        }}
                        style={{ width: '60px', padding: '0.25rem 0.5rem', borderRadius: '0.25rem', border: '1px solid var(--border)', textAlign: 'center', fontWeight: '600' }}
                      />
                      <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>%</span>
                    </div>
                  ) : (
                    <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{goal.weightage}%</div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

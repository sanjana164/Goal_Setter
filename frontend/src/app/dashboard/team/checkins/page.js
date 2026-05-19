"use client";

import { useState, useEffect } from 'react';

export default function TeamCheckInsPage() {
  const [checkIns, setCheckIns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quarter, setQuarter] = useState('Q1');
  const [savingId, setSavingId] = useState(null);

  const fetchCheckIns = async (q) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/team/checkins?quarter=${q}`);
      if (!res.ok) throw new Error('Failed to fetch team check-ins');
      const data = await res.json();
      setCheckIns(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCheckIns(quarter);
  }, [quarter]);

  const handleReview = async (e, checkInId) => {
    e.preventDefault();
    setSavingId(checkInId);
    
    const formData = new FormData(e.target);
    const managerComment = formData.get('managerComment');

    try {
      const res = await fetch('/api/team/checkins', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkInId, managerComment }),
      });
      
      if (!res.ok) throw new Error('Failed to save review');
      
      const updatedCheckIn = await res.json();
      setCheckIns(prev => prev.map(c => c._id === checkInId ? updatedCheckIn : c));
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingId(null);
    }
  };

  const getProgressScore = (goal, actual) => {
    if (actual == null || actual === '') return 0;
    if (goal.uom === 'Zero') return actual == 0 ? 100 : 0;
    const score = (Number(actual) / Number(goal.target)) * 100;
    return Math.min(Math.max(score, 0), 100).toFixed(0);
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="heading-1">Team Quarterly Check-ins</h1>
          <p className="text-muted">Review progress and add your check-in comments.</p>
        </div>
        <div>
          <select 
            className="input-field" 
            value={quarter} 
            onChange={(e) => setQuarter(e.target.value)}
            style={{ width: '150px' }}
          >
            <option value="Q1">Q1 (July)</option>
            <option value="Q2">Q2 (Oct)</option>
            <option value="Q3">Q3 (Jan)</option>
            <option value="Q4">Q4 (April)</option>
          </select>
        </div>
      </div>

      {error && <div style={{ color: 'var(--danger)', marginBottom: '1rem', padding: '1rem', background: '#FEF2F2', borderRadius: '8px' }}>{error}</div>}

      {loading ? (
        <div>Loading team check-ins...</div>
      ) : checkIns.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <p className="text-muted">No check-ins submitted by team members for {quarter} yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {checkIns.map(checkIn => {
            const goal = checkIn.goalId;
            const score = getProgressScore(goal, checkIn.actualAchievement);
            
            return (
              <div key={checkIn._id} className="card" style={{ display: 'flex', gap: '2rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span className="text-muted" style={{ fontSize: '0.75rem', fontWeight: 'bold' }}>{checkIn.employeeId.name}</span>
                    <span className={`badge ${checkIn.checkInStatus === 'Reviewed' ? 'badge-approved' : 'badge-pending'}`}>
                      {checkIn.checkInStatus}
                    </span>
                  </div>
                  <h3 className="heading-3" style={{ marginBottom: '0.5rem', marginTop: '0.25rem' }}>{goal.title}</h3>
                  
                  <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem', padding: '1rem', background: 'var(--surface-hover)', borderRadius: 'var(--radius-sm)' }}>
                    <div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>Target</div>
                      <div style={{ fontWeight: '600' }}>{goal.target} {goal.uom !== 'Numeric' && goal.uom !== 'Zero' ? goal.uom : ''}</div>
                    </div>
                    <div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>Actual</div>
                      <div style={{ fontWeight: '600' }}>{checkIn.actualAchievement}</div>
                    </div>
                    <div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>Status</div>
                      <div style={{ fontWeight: '600' }}>{checkIn.progressStatus}</div>
                    </div>
                    <div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>Score</div>
                      <div style={{ fontWeight: '600', color: score >= 100 ? 'var(--secondary)' : 'var(--primary)' }}>
                        {score}%
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <form onSubmit={(e) => handleReview(e, checkIn._id)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', height: '100%' }}>
                    <div style={{ flex: 1 }}>
                      <label className="text-muted" style={{ fontSize: '0.875rem', display: 'block', marginBottom: '0.5rem' }}>Manager Check-in Comment</label>
                      <textarea 
                        name="managerComment"
                        className="input-field" 
                        defaultValue={checkIn.managerComment || ''}
                        placeholder="Provide structured feedback..."
                        rows="4"
                        required
                        style={{ height: '100px', resize: 'none' }}
                      />
                    </div>
                    
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button 
                        type="submit" 
                        className="btn btn-primary"
                        disabled={savingId === checkIn._id}
                      >
                        {savingId === checkIn._id ? 'Saving...' : (checkIn.checkInStatus === 'Reviewed' ? 'Update Comment' : 'Submit Review')}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

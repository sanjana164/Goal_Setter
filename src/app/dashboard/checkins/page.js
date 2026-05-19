"use client";

import { useState, useEffect } from 'react';

export default function CheckInsPage() {
  const [data, setData] = useState({ goals: [], checkIns: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quarter, setQuarter] = useState('Q1');
  const [savingId, setSavingId] = useState(null);

  const fetchData = async (q) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/checkins?quarter=${q}`);
      if (!res.ok) throw new Error('Failed to fetch data');
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(quarter);
  }, [quarter]);

  const handleSave = async (e, goalId) => {
    e.preventDefault();
    setSavingId(goalId);
    
    const formData = new FormData(e.target);
    const actualAchievement = formData.get('actualAchievement');
    const progressStatus = formData.get('progressStatus');

    try {
      const res = await fetch('/api/checkins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goalId, quarter, actualAchievement, progressStatus }),
      });
      
      if (!res.ok) throw new Error('Failed to save update');
      
      // Update local state smoothly
      const updatedCheckIn = await res.json();
      setData(prev => {
        const existingIdx = prev.checkIns.findIndex(c => c.goalId._id === goalId || c.goalId === goalId);
        const newCheckIns = [...prev.checkIns];
        if (existingIdx >= 0) newCheckIns[existingIdx] = updatedCheckIn;
        else newCheckIns.push(updatedCheckIn);
        return { ...prev, checkIns: newCheckIns };
      });
      
      // Optional: show a small success indicator
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingId(null);
    }
  };

  const getProgressScore = (goal, actual) => {
    if (actual == null || actual === '') return 0;
    
    if (goal.uom === 'Zero') {
      return actual == 0 ? 100 : 0;
    }
    
    // Default Min formula (Higher is better)
    const score = (Number(actual) / Number(goal.target)) * 100;
    return Math.min(Math.max(score, 0), 100).toFixed(0);
  };

  if (loading && data.goals.length === 0) return <div>Loading check-in data...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 className="heading-1">Quarterly Check-ins</h1>
          <p className="text-muted">Log your actual achievement against your approved goals.</p>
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

      {data.goals.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <p className="text-muted">No approved goals found. Goals must be approved by your manager before check-ins.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {data.goals.map(goal => {
            const checkIn = data.checkIns.find(c => (c.goalId._id || c.goalId) === goal._id) || {};
            const score = getProgressScore(goal, checkIn.actualAchievement);
            
            return (
              <div key={goal._id} className="card" style={{ display: 'flex', gap: '2rem' }}>
                <div style={{ flex: 1 }}>
                  <span className="text-muted" style={{ fontSize: '0.75rem', textTransform: 'uppercase' }}>{goal.thrustArea}</span>
                  <h3 className="heading-3" style={{ marginBottom: '0.5rem' }}>{goal.title}</h3>
                  
                  <div style={{ display: 'flex', gap: '2rem', marginTop: '1rem' }}>
                    <div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>Target</div>
                      <div style={{ fontWeight: '600', fontSize: '1.125rem' }}>{goal.target} {goal.uom !== 'Numeric' && goal.uom !== 'Zero' ? goal.uom : ''}</div>
                    </div>
                    <div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>Weightage</div>
                      <div style={{ fontWeight: '600', fontSize: '1.125rem' }}>{goal.weightage}%</div>
                    </div>
                    <div>
                      <div className="text-muted" style={{ fontSize: '0.75rem' }}>Progress Score</div>
                      <div style={{ fontWeight: '600', fontSize: '1.125rem', color: score >= 100 ? 'var(--secondary)' : 'var(--primary)' }}>
                        {score}%
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ flex: 1, backgroundColor: 'var(--surface-hover)', padding: '1.5rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                  <form onSubmit={(e) => handleSave(e, goal._id)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label className="text-muted" style={{ fontSize: '0.875rem', display: 'block', marginBottom: '0.25rem' }}>Actual Achievement</label>
                        <input 
                          type="number" 
                          name="actualAchievement"
                          className="input-field" 
                          defaultValue={checkIn.actualAchievement || ''}
                          placeholder="Enter value"
                          required
                        />
                      </div>
                      <div>
                        <label className="text-muted" style={{ fontSize: '0.875rem', display: 'block', marginBottom: '0.25rem' }}>Status</label>
                        <select 
                          name="progressStatus"
                          className="input-field" 
                          defaultValue={checkIn.progressStatus || 'Not Started'}
                          required
                        >
                          <option value="Not Started">Not Started</option>
                          <option value="On Track">On Track</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </div>
                    </div>
                    
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.75rem', color: checkIn.checkInStatus === 'Reviewed' ? 'var(--secondary)' : 'var(--text-muted)' }}>
                        {checkIn.managerComment ? `Manager: "${checkIn.managerComment}"` : (checkIn.checkInStatus ? `Status: ${checkIn.checkInStatus}` : 'Draft Mode')}
                      </span>
                      <button 
                        type="submit" 
                        className="btn btn-primary"
                        disabled={savingId === goal._id || checkIn.checkInStatus === 'Reviewed'}
                      >
                        {savingId === goal._id ? 'Saving...' : 'Update Progress'}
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

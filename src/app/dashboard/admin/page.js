"use client";

import { useState, useEffect } from 'react';

export default function AdminPage() {
  const [data, setData] = useState({ users: [], stats: {} });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/stats')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load admin dashboard');
        return res.json();
      })
      .then(json => {
        setData(json);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleExport = () => {
    // Generate a simple CSV from users
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Name,Email,Role,Manager Name\n";
    
    data.users.forEach(user => {
      const row = `${user.name},${user.email},${user.role},${user.managerId ? user.managerId.name : 'N/A'}`;
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "atomquest_users.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) return <div>Loading administration data...</div>;
  if (error) return <div style={{ color: 'var(--danger)', padding: '1rem', background: '#FEF2F2', borderRadius: '8px' }}>{error}</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
        <div>
          <h1 className="heading-1">Administration</h1>
          <p className="text-muted">System governance and completion dashboard.</p>
        </div>
        <div>
          <button className="btn btn-outline" onClick={handleExport} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Export CSV
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem', marginBottom: '4rem' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '3rem 2rem' }}>
          <div style={{ fontSize: '3.5rem', fontWeight: '800', color: 'var(--text-main)', marginBottom: '0.5rem' }}>{data.stats.totalUsers}</div>
          <div className="text-muted" style={{ fontWeight: '600', textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.05em' }}>Total Users</div>
        </div>
        
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '3rem 2rem' }}>
          <div style={{ fontSize: '3.5rem', fontWeight: '800', color: 'var(--primary)', marginBottom: '0.5rem' }}>{data.stats.totalGoals}</div>
          <div className="text-muted" style={{ fontWeight: '600', textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.05em' }}>Total Goals</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--secondary)', marginTop: '0.75rem', fontWeight: '700' }}>{data.stats.approvedGoals} Approved</div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '3rem 2rem' }}>
          <div style={{ fontSize: '3.5rem', fontWeight: '800', color: 'var(--warning)', marginBottom: '0.5rem' }}>{data.stats.totalCheckIns}</div>
          <div className="text-muted" style={{ fontWeight: '600', textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.05em' }}>Total Check-ins</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--secondary)', marginTop: '0.75rem', fontWeight: '700' }}>{data.stats.reviewedCheckIns} Reviewed</div>
        </div>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <h2 className="heading-2" style={{ marginBottom: '1.5rem' }}>User Directory</h2>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '1rem', fontWeight: '600' }}>Name</th>
                <th style={{ padding: '1rem', fontWeight: '600' }}>Email</th>
                <th style={{ padding: '1rem', fontWeight: '600' }}>Role</th>
                <th style={{ padding: '1rem', fontWeight: '600' }}>Manager</th>
              </tr>
            </thead>
            <tbody>
              {data.users.map((u, idx) => (
                <tr key={u._id} style={{ borderBottom: '1px solid var(--border)', backgroundColor: idx % 2 === 0 ? 'transparent' : 'var(--surface-hover)' }}>
                  <td style={{ padding: '1rem', fontWeight: '500', color: 'var(--text-main)' }}>{u.name}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{u.email}</td>
                  <td style={{ padding: '1rem' }}>
                    <span className={`badge ${u.role === 'Admin' ? 'badge-returned' : u.role === 'Manager' ? 'badge-pending' : 'badge-draft'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)' }}>{u.managerId ? u.managerId.name : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

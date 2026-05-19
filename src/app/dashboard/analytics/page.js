"use client";

import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
} from 'chart.js';
import { Bar, Pie, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement
);

export default function AnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/analytics')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch analytics');
        return res.json();
      })
      .then(json => setData(json))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>Loading analytics...</div>;
  if (error) return <div style={{ color: 'var(--danger)', padding: '1rem', background: '#FEF2F2', borderRadius: '8px' }}>{error}</div>;

  const distributionData = {
    labels: ['Completed', 'On Track', 'Not Started'],
    datasets: [
      {
        data: [data.distribution.completed, data.distribution.onTrack, data.distribution.notStarted],
        backgroundColor: ['#34D399', '#FBBF24', '#F87171'],
        borderWidth: 1,
      },
    ],
  };

  const quarterlyData = {
    labels: ['Q1', 'Q2', 'Q3', 'Q4'],
    datasets: [
      {
        label: 'Approved Check-ins',
        data: data.quarterly,
        borderColor: '#818CF8',
        backgroundColor: 'rgba(129, 140, 248, 0.2)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  const deptLabels = Object.keys(data.departmentPerformance);
  const deptValues = Object.values(data.departmentPerformance);
  
  const departmentData = {
    labels: deptLabels.length > 0 ? deptLabels : ['N/A'],
    datasets: [
      {
        label: 'Approved Goals',
        data: deptValues.length > 0 ? deptValues : [0],
        backgroundColor: '#C084FC',
      },
    ],
  };

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 className="heading-1">Analytics Dashboard</h1>
        <p className="text-muted">
          {data.role === 'Admin' ? 'Organization-wide performance metrics.' : 
           data.role === 'Manager' ? 'Team performance and goal tracking.' : 
           'Personal goal completion metrics.'}
        </p>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem 1rem' }}>
          <div style={{ fontSize: '3rem', fontWeight: '800', color: 'var(--primary)', marginBottom: '0.5rem' }}>{data.totalGoals}</div>
          <div className="text-muted" style={{ fontWeight: '600', textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.05em', textAlign: 'center' }}>Total Goals Monitored</div>
        </div>
        
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem 1rem' }}>
          <div style={{ fontSize: '3rem', fontWeight: '800', color: 'var(--secondary)', marginBottom: '0.5rem' }}>{data.completionRate}%</div>
          <div className="text-muted" style={{ fontWeight: '600', textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.05em', textAlign: 'center' }}>Overall Completion</div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem 1rem' }}>
          <div style={{ fontSize: '3rem', fontWeight: '800', color: 'var(--warning)', marginBottom: '0.5rem' }}>{data.sharedGoalsCount}</div>
          <div className="text-muted" style={{ fontWeight: '600', textTransform: 'uppercase', fontSize: '0.875rem', letterSpacing: '0.05em', textAlign: 'center' }}>Shared KPIs</div>
        </div>
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem' }}>
        
        <div className="card">
          <h3 className="heading-3" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Goal Status Distribution</h3>
          <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
            <Pie data={distributionData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>

        <div className="card">
          <h3 className="heading-3" style={{ marginBottom: '1.5rem', textAlign: 'center' }}>Quarterly Check-in Progress</h3>
          <div style={{ height: '300px' }}>
            <Line data={quarterlyData} options={{ maintainAspectRatio: false, scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } } }} />
          </div>
        </div>

        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h3 className="heading-3" style={{ marginBottom: '1.5rem' }}>Department & Team Performance</h3>
          <p className="text-muted" style={{ marginBottom: '1.5rem' }}>Number of approved goals actively being worked on per segment.</p>
          <div style={{ height: '350px' }}>
            <Bar 
              data={departmentData} 
              options={{ 
                maintainAspectRatio: false, 
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
              }} 
            />
          </div>
        </div>

      </div>
    </div>
  );
}

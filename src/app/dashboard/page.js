import { cookies } from 'next/headers';
import { decrypt } from '@/lib/auth';
import Link from 'next/link';

export default async function DashboardHome() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;
  const user = await decrypt(token);

  return (
    <div className="animate-fade-in">
      <h1 className="heading-1" style={{ marginBottom: '0.5rem' }}>
        Welcome back, {user?.name.split(' ')[0]} 👋
      </h1>
      <p className="text-muted" style={{ marginBottom: '2rem' }}>
        Here's an overview of your goals and team progress.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', right: '-15px', top: '-15px', opacity: '0.05' }}>
            <svg width="120" height="120" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01" fill="none" stroke="currentColor" strokeWidth="2"></polyline>
            </svg>
          </div>
          <h3 className="heading-3">My Goals</h3>
          <p className="text-muted" style={{ marginTop: '0.5rem', zIndex: 1 }}>Manage and track your objectives.</p>
          <div style={{ marginTop: 'auto', paddingTop: '1.5rem', zIndex: 1 }}>
            <Link href="/dashboard/goals" className="btn btn-primary" style={{ width: '100%', display: 'inline-block', textAlign: 'center' }}>View Goals</Link>
          </div>
        </div>
        
        {user?.role !== 'Employee' && (
          <div className="card" style={{ display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', right: '-10px', top: '-10px', opacity: '0.05' }}>
              <svg width="120" height="120" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                <circle cx="9" cy="7" r="4"></circle>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
              </svg>
            </div>
            <h3 className="heading-3">Team Approvals</h3>
            <p className="text-muted" style={{ marginTop: '0.5rem', zIndex: 1 }}>Review pending team goals.</p>
            <div style={{ marginTop: 'auto', paddingTop: '1.5rem', zIndex: 1 }}>
              <Link href="/dashboard/team" className="btn btn-outline" style={{ width: '100%', display: 'inline-block', textAlign: 'center' }}>Review Team</Link>
            </div>
          </div>
        )}
      </div>

      <div className="card" style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.5rem' }}>
          <div style={{ backgroundColor: '#FEF3C7', color: '#D97706', padding: '1.5rem', borderRadius: '1rem' }}>
            <svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
          </div>
          <div>
            <h2 className="heading-2" style={{ marginBottom: '0.5rem' }}>Quarterly Check-in Status</h2>
            <p style={{ color: '#475569', lineHeight: '1.6' }}>
              The <strong>Q1 Check-in Window</strong> is approaching in July. 
              Ensure all your goals are approved by your manager so you can log your actual progress.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

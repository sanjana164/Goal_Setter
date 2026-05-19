"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.css';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Check if we need to seed the db (we can skip this now)
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to login');
      }

      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const autofill = (roleEmail) => {
    setEmail(roleEmail);
    setPassword('password123');
  };

  return (
    <div className={styles.loginContainer}>
      
      {/* Left side: Premium SVG Illustration */}
      <div className={styles.illustrationSection}>
        <svg className={styles.svgGraphic} viewBox="0 0 500 400" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Abstract geometric composition representing goals and targets */}
          <circle cx="250" cy="200" r="160" stroke="url(#paint0_linear)" strokeWidth="4" strokeDasharray="10 10"/>
          <circle cx="250" cy="200" r="120" stroke="url(#paint1_linear)" strokeWidth="2"/>
          <circle cx="250" cy="200" r="80" fill="url(#paint2_radial)" fillOpacity="0.2"/>
          <circle cx="250" cy="200" r="20" fill="#818CF8"/>
          
          <path d="M250 200 L350 100" stroke="#C084FC" strokeWidth="4" strokeLinecap="round"/>
          <circle cx="350" cy="100" r="10" fill="#C084FC"/>
          
          <path d="M250 200 L120 250" stroke="#34D399" strokeWidth="4" strokeLinecap="round"/>
          <circle cx="120" cy="250" r="10" fill="#34D399"/>
          
          <path d="M250 200 L280 340" stroke="#FBBF24" strokeWidth="4" strokeLinecap="round"/>
          <circle cx="280" cy="340" r="10" fill="#FBBF24"/>
          
          <rect x="50" y="50" width="40" height="40" rx="8" fill="#4F46E5" fillOpacity="0.8"/>
          <rect x="420" y="280" width="30" height="30" rx="6" fill="#F43F5E" fillOpacity="0.8"/>
          
          <defs>
            <linearGradient id="paint0_linear" x1="90" y1="40" x2="410" y2="360" gradientUnits="userSpaceOnUse">
              <stop stopColor="#818CF8" />
              <stop offset="1" stopColor="#C084FC" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="paint1_linear" x1="130" y1="80" x2="370" y2="320" gradientUnits="userSpaceOnUse">
              <stop stopColor="#34D399" />
              <stop offset="1" stopColor="#34D399" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="paint2_radial" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(250 200) rotate(90) scale(80)">
              <stop stopColor="#4F46E5" />
              <stop offset="1" stopColor="#4F46E5" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>

        <div className={styles.brandText}>
          <h1>AtomQuest</h1>
          <p>The structured, digital Goal Setting & Tracking Portal that drives alignment, visibility, and accountability across the organization.</p>
        </div>
      </div>

      {/* Right side: Login Form */}
      <div className={styles.formSection}>
        <div className={styles.loginBox}>
          
          <div className={styles.logo}>
            <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
            AtomQuest
          </div>

          <div className={styles.header}>
            <h2>Welcome back</h2>
            <p className={styles.subtitle}>Enter your credentials to access your dashboard.</p>
          </div>

          {error && (
            <div className={styles.error}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className={styles.form}>
            <div className={styles.inputGroup}>
              <label htmlFor="email">Email address</label>
              <div className={styles.inputWrapper}>
                <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                <input
                  id="email"
                  type="email"
                  className={styles.inputField}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@atomquest.com"
                  required
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="password">Password</label>
              <div className={styles.inputWrapper}>
                <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                <input
                  id="password"
                  type="password"
                  className={styles.inputField}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              className={styles.submitBtn}
              disabled={loading}
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <div className={styles.demoAccounts}>
            <div className={styles.demoTitle}>One-Click Demo Login</div>
            <div className={styles.demoRow}>
              <button type="button" className={styles.demoBtn} onClick={() => autofill('employee@atomquest.com')}>
                Employee
              </button>
              <button type="button" className={styles.demoBtn} onClick={() => autofill('manager@atomquest.com')}>
                Manager
              </button>
              <button type="button" className={styles.demoBtn} onClick={() => autofill('admin@atomquest.com')}>
                Admin
              </button>
            </div>
            
            <div style={{ textAlign: 'center', marginTop: '2rem', fontSize: '0.875rem' }}>
              <span style={{ color: '#64748b' }}>Don't have an account? </span>
              <a href="/register" style={{ color: '#4f46e5', fontWeight: '600', textDecoration: 'none' }}>
                Sign Up
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

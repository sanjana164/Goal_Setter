"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../login/page.module.css';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Employee',
    managerId: '',
  });
  const [managers, setManagers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Fetch managers for the dropdown
    fetch('/api/users/managers')
      .then(res => res.json())
      .then(data => setManagers(data || []))
      .catch(console.error);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to register');
      }

      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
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
          <p>Join the structured, digital Goal Setting & Tracking Portal.</p>
        </div>
      </div>

      {/* Right side: Register Form */}
      <div className={styles.formSection}>
        <div className={styles.loginBox}>
          
          <div className={styles.header}>
            <h2>Create an Account</h2>
            <p className={styles.subtitle}>Set up your profile to get started.</p>
          </div>

          {error && (
            <div className={styles.error}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleRegister} className={styles.form}>
            
            <div className={styles.inputGroup}>
              <label htmlFor="name">Full Name</label>
              <div className={styles.inputWrapper}>
                <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>
                </svg>
                <input
                  id="name"
                  name="name"
                  type="text"
                  className={styles.inputField}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Jane Doe"
                  required
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="email">Email address</label>
              <div className={styles.inputWrapper}>
                <svg className={styles.inputIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline>
                </svg>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={styles.inputField}
                  value={formData.email}
                  onChange={handleChange}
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
                  name="password"
                  type="password"
                  className={styles.inputField}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="role">Role</label>
              <div className={styles.inputWrapper}>
                <select
                  id="role"
                  name="role"
                  className={styles.inputField}
                  value={formData.role}
                  onChange={handleChange}
                  style={{ paddingLeft: '1rem' }}
                  required
                >
                  <option value="Employee">Employee</option>
                  <option value="Manager">Manager</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </div>

            {formData.role === 'Employee' && (
              <div className={styles.inputGroup}>
                <label htmlFor="managerId">Select Manager</label>
                <div className={styles.inputWrapper}>
                  <select
                    id="managerId"
                    name="managerId"
                    className={styles.inputField}
                    value={formData.managerId}
                    onChange={handleChange}
                    style={{ paddingLeft: '1rem' }}
                    required
                  >
                    <option value="" disabled>Select your manager...</option>
                    {managers.map(m => (
                      <option key={m._id} value={m._id}>{m.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <button 
              type="submit" 
              className={styles.submitBtn}
              disabled={loading}
              style={{ marginTop: '0.5rem' }}
            >
              {loading ? 'Creating Account...' : 'Sign Up'}
            </button>
            
            <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem' }}>
              <span style={{ color: '#64748b' }}>Already have an account? </span>
              <Link href="/login" style={{ color: '#4f46e5', fontWeight: '600', textDecoration: 'none' }}>
                Sign In
              </Link>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}

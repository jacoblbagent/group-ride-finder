import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { login, register, setUser, setUserType } from '../../features/auth/authSlice';
import { createProfile } from '../../features/profile/profileSlice';
import type { User } from '../../types';

const demoUsers = [
  { id: 'demo-user-1', email: 'demo@rideleader.com', displayName: 'Ride Leader', createdAt: new Date().toISOString(), userType: 'club' as const, password: 'demo1234' },
  { id: 'demo-rider-1', email: 'demo@weekendrider.com', displayName: 'Weekend Rider', createdAt: new Date().toISOString(), userType: 'rider' as const, password: 'demo1234' },
];

const AuthPage: React.FC = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error } = useAppSelector((s) => s.auth);
  const userType = useAppSelector((s) => s.auth.userType);

  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'signup') {
      const result = await dispatch(register({ email, password, displayName, userType }));
      if (register.fulfilled.match(result)) {
        const user = result.payload;
        await dispatch(createProfile({ userId: user.id, displayName: user.displayName }));
        navigate('/profile', { replace: true });
      }
    } else {
      const result = await dispatch(login({ email, password }));
      if (login.fulfilled.match(result)) {
        navigate('/', { replace: true });
      }
    }
  };

  const loadDemo = async (user: typeof demoUsers[0]) => {
    const u: User = { id: user.id, email: user.email, displayName: user.displayName, createdAt: user.createdAt, userType: user.userType };
    dispatch(setUser(u));
    await dispatch(createProfile({ userId: u.id, displayName: u.displayName }));
    navigate('/', { replace: true });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h1>Group Ride Finder</h1>
          <p className="subtitle">Find and organize group bicycle rides</p>
          <div className="user-type-options" style={{ marginTop: 12 }}>
            <label className={`user-type-option ${userType === 'club' ? 'active' : ''}`}>
              <input type="radio" name="userType" checked={userType === 'club'} onChange={() => dispatch(setUserType('club'))} />
              <span className="uto-label">Ride Leader / Club</span>
              <span className="uto-desc">Create and manage group rides</span>
            </label>
            <label className={`user-type-option ${userType === 'rider' ? 'active' : ''}`}>
              <input type="radio" name="userType" checked={userType === 'rider'} onChange={() => dispatch(setUserType('rider'))} />
              <span className="uto-label">Rider</span>
              <span className="uto-desc">Join group rides and explore routes</span>
            </label>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <h2>{mode === 'login' ? 'Sign In' : 'Create Account'}</h2>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="your@email.com" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="At least 6 characters" minLength={6} />
          </div>
          {mode === 'signup' && (
            <div className="form-group">
              <label>Display Name</label>
              <input type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} required placeholder="How others will see you" />
            </div>
          )}
          {error && <p className="form-error">{error}</p>}
          <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
            {loading ? 'Loading…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="auth-toggle">
          {mode === 'login' ? (
            <span>Don't have an account? <button className="link-btn" onClick={() => setMode('signup')}>Sign Up</button></span>
          ) : (
            <span>Already have an account? <button className="link-btn" onClick={() => setMode('login')}>Sign In</button></span>
          )}
        </div>

        <div className="demo-section">
          <div className="demo-label">Quick Demo</div>
          <div className="demo-toggles">
            <button className="demo-btn active" onClick={() => loadDemo(demoUsers[0])}>
              Ride Leader
            </button>
            <button className="demo-btn" onClick={() => loadDemo(demoUsers[1])}>
              Weekend Rider
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
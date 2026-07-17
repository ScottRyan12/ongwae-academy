import React, { useState } from 'react';
import { api } from '../api';
import { toast } from 'react-toastify';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await api.post('/auth/login', { username, password });
      onLogin(data.token, data.user);
      toast.success(`Welcome back, ${data.user.full_name}!`);
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="logo-icon">OA</div>
          <h1>Ongwae Academy</h1>
          <p>School Management System</p>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              className="form-control"
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder="Enter username"
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '11px 20px', fontSize: 14 }} disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <div style={{ marginTop: 24, padding: 16, background: '#f8fafc', borderRadius: 10, fontSize: 12, color: 'var(--text-light)' }}>
          <p style={{ fontWeight: 600, marginBottom: 6, color: 'var(--text)' }}>Demo Accounts:</p>
          <p><strong>Admin:</strong> admin / password123</p>
          <p><strong>Teacher:</strong> teacher1 / password123</p>
          <p><strong>Parent:</strong> parent1 / password123</p>
          <p><strong>Student:</strong> student1 / password123</p>
        </div>
      </div>
    </div>
  );
}

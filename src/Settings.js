import React, { useEffect, useState } from 'react';
import { apiFetch } from './api';

export default function Settings() {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', gender: 'other', avatarUrl: '' });
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pref, setPref] = useState({ showGrid: true });
  const [privacy, setPrivacy] = useState({ shareAnalytics: false, publicProfile: false });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    apiFetch('/api/auth/profile', {
      headers: { Authorization: `Bearer ${token}` }
    }).then(async (res) => {
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
        setForm({
          name: data.user.name || '',
          email: data.user.email || '',
          gender: data.user.gender || 'other',
          avatarUrl: data.user.avatarUrl || ''
        });
      }
    });
  }, []);

  const updateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const token = localStorage.getItem('token');
    const res = await apiFetch('/api/auth/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(form)
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    setMessage(res.ok ? 'Profile updated' : data.message || 'Failed to update profile');
  };

  const updatePassword = async (e) => {
    e.preventDefault();
    if (pwd.newPassword !== pwd.confirmPassword) {
      setMessage('New password and confirmation do not match');
      return;
    }
    setSaving(true);
    const token = localStorage.getItem('token');
    const res = await apiFetch('/api/auth/password', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ currentPassword: pwd.currentPassword, newPassword: pwd.newPassword })
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    setMessage(res.ok ? 'Password updated' : data.message || 'Failed to update password');
  };

  const Card = ({ title, children }) => (
    <div style={{ background: '#181818', border: '1px solid #2a2a2a', borderRadius: 12, padding: 20, boxShadow: '0 8px 24px rgba(0,0,0,0.25)' }}>
      <h3 style={{ marginTop: 0, color: '#fff', marginBottom: 12, fontSize: 18 }}>{title}</h3>
      {children}
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#111', color: '#fff', fontFamily: 'sans-serif' }}>
      <header style={{ padding: '20px 32px', borderBottom: '1px solid #2c2c2c', background: '#181818', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <a href="/" style={{ color: '#e53935', textDecoration: 'none', fontWeight: 800, fontSize: 22 }}>SnapLayer</a>
        <a href="/editor" style={{ color: '#fff' }}>Open Editor</a>
      </header>
      <main style={{ maxWidth: 900, margin: '0 auto', padding: 24, display: 'grid', gap: 16 }}>
        <h1 style={{ color: '#e53935', marginTop: 0 }}>Settings</h1>

        {message && (
          <div style={{ background: '#2c1a1a', border: '1px solid #e53935', color: '#e53935', padding: 10, borderRadius: 6 }}>{message}</div>
        )}

        {/* Profile */}
        <Card title="Profile">
          <form onSubmit={updateProfile} style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <label>Name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={{ width: '100%', padding: 10, background: '#151515', border: '1px solid #333', color: '#fff', borderRadius: 6 }} />
              </div>
              <div style={{ flex: 1 }}>
                <label>Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={{ width: '100%', padding: 10, background: '#151515', border: '1px solid #333', color: '#fff', borderRadius: 6 }} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <label>Gender</label>
                <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} style={{ width: '100%', padding: 10, background: '#151515', border: '1px solid #333', color: '#fff', borderRadius: 6 }}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label>Photo URL</label>
                <input value={form.avatarUrl} onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })} style={{ width: '100%', padding: 10, background: '#151515', border: '1px solid #333', color: '#fff', borderRadius: 6 }} />
              </div>
            </div>
            <div>
              <button type="submit" disabled={saving} style={{ background: '#e53935', color: '#fff', border: 'none', borderRadius: 6, padding: '10px 16px', fontWeight: 700 }}>{saving ? 'Saving...' : 'Save Profile'}</button>
            </div>
          </form>
        </Card>

        {/* Login credentials */}
        <Card title="Security">
          <form onSubmit={updatePassword} style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <label>Current Password</label>
                <input type="password" value={pwd.currentPassword} onChange={(e) => setPwd({ ...pwd, currentPassword: e.target.value })} style={{ width: '100%', padding: 10, background: '#151515', border: '1px solid #333', color: '#fff', borderRadius: 6 }} />
              </div>
              <div style={{ flex: 1 }}>
                <label>New Password</label>
                <input type="password" value={pwd.newPassword} onChange={(e) => setPwd({ ...pwd, newPassword: e.target.value })} style={{ width: '100%', padding: 10, background: '#151515', border: '1px solid #333', color: '#fff', borderRadius: 6 }} />
              </div>
              <div style={{ flex: 1 }}>
                <label>Confirm Password</label>
                <input type="password" value={pwd.confirmPassword} onChange={(e) => setPwd({ ...pwd, confirmPassword: e.target.value })} style={{ width: '100%', padding: 10, background: '#151515', border: '1px solid #333', color: '#fff', borderRadius: 6 }} />
              </div>
            </div>
            <div>
              <button type="submit" disabled={saving} style={{ background: '#e53935', color: '#fff', border: 'none', borderRadius: 6, padding: '10px 16px', fontWeight: 700 }}>{saving ? 'Saving...' : 'Update Password'}</button>
            </div>
          </form>
        </Card>

        {/* Preferences */}
        <Card title="Preferences">
          <div style={{ display: 'grid', gap: 12 }}>
            <label><input type="checkbox" checked={pref.showGrid} onChange={(e) => setPref({ ...pref, showGrid: e.target.checked })} /> Show grid while editing</label>
          </div>
        </Card>

        {/* Privacy */}
        <Card title="Privacy">
          <div style={{ display: 'grid', gap: 12 }}>
            <label><input type="checkbox" checked={privacy.shareAnalytics} onChange={(e) => setPrivacy({ ...privacy, shareAnalytics: e.target.checked })} /> Share anonymous usage analytics</label>
            <label><input type="checkbox" checked={privacy.publicProfile} onChange={(e) => setPrivacy({ ...privacy, publicProfile: e.target.checked })} /> Make my profile public</label>
          </div>
        </Card>

      </main>
    </div>
  );
}



import React from 'react';

export default function About() {
  const sectionStyle = {
    background: '#181818',
    border: '1px solid #2a2a2a',
    borderRadius: 10,
    padding: 20,
    color: '#ddd'
  };

  return (
    <div style={{ minHeight: '100vh', background: '#111', color: '#fff', fontFamily: 'sans-serif' }}>
      <header style={{ padding: '20px 32px', borderBottom: '1px solid #2c2c2c', background: '#181818', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <a href="/" style={{ display: 'flex', alignItems: 'center', color: '#e53935', textDecoration: 'none', fontWeight: 800, fontSize: 22 }}>SnapLayer</a>
        <nav style={{ display: 'flex', gap: 18 }}>
          <a href="/features" style={{ color: '#fff', textDecoration: 'none' }}>Features</a>
          <a href="/help" style={{ color: '#fff', textDecoration: 'none' }}>Help & Learning</a>
          <a href="/about" style={{ color: '#fff', textDecoration: 'none' }}>About Us</a>
        </nav>
      </header>

      <main style={{ maxWidth: 900, margin: '0 auto', padding: 32 }}>
        <h1 style={{ color: '#e53935', marginTop: 0 }}>About SnapLayer</h1>
        <div style={{ display: 'grid', gap: 16 }}>
          <div style={sectionStyle}>
            <h3 style={{ marginTop: 0, color: '#fff' }}>Our Mission</h3>
            <p>Make graphic overlay creation fast and approachable for everyone—no heavy design suite required.</p>
          </div>
          <div style={sectionStyle}>
            <h3 style={{ marginTop: 0, color: '#fff' }}>Tech</h3>
            <p>React powers the editor UI. A Node.js/Express backend handles authentication, storage, and image metadata.</p>
          </div>
          <div style={sectionStyle}>
            <h3 style={{ marginTop: 0, color: '#fff' }}>Roadmap</h3>
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              <li>Shareable links and collaboration</li>
              <li>Template presets and guides</li>
              <li>Advanced export options</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}



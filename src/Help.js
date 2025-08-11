import React from 'react';

export default function Help() {
  const stepStyle = {
    background: '#181818',
    border: '1px solid #2a2a2a',
    borderRadius: 10,
    padding: 16,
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
        <h1 style={{ color: '#e53935', marginTop: 0 }}>Help & Learning</h1>
        <p style={{ color: '#bbb' }}>Follow these quick steps to build and export your composition.</p>
        <div style={{ display: 'grid', gap: 12 }}>
          <div style={stepStyle}><strong>1. Open the editor:</strong> Click “OVERLAY STUDIO”.</div>
          <div style={stepStyle}><strong>2. Background:</strong> Click “+ Add Background” and pick an image.</div>
          <div style={stepStyle}><strong>3. Frames & images:</strong> Use “+ Add Frame” and “+ Add Image”. Drag to position.
          </div>
          <div style={stepStyle}><strong>4. Resize:</strong> Drag edges or use the size panel. Width and height adjust independently.</div>
          <div style={stepStyle}><strong>5. Save:</strong> Log in and click Save Canvas to store your work.</div>
          <div style={stepStyle}><strong>6. Load:</strong> Use Load Canvas to restore previous designs.</div>
          <div style={stepStyle}><strong>7. Export:</strong> Click Download to get a PNG.</div>
        </div>
      </main>
    </div>
  );
}



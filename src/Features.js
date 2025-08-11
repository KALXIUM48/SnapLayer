import React from 'react';

export default function Features() {
  const cardStyle = {
    background: '#181818',
    border: '1px solid #2a2a2a',
    borderRadius: 10,
    padding: 20,
    color: '#ddd',
    boxShadow: '0 8px 24px rgba(0,0,0,0.25)'
  };
  const iconStyle = { fontSize: 22, marginRight: 10 };

  return (
    <div style={{ minHeight: '100vh', background: '#111', color: '#fff', fontFamily: 'sans-serif' }}>
      <header style={{ padding: '20px 32px', borderBottom: '1px solid #2c2c2c', background: '#181818', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <a href="/" style={{ display: 'flex', alignItems: 'center', color: '#e53935', textDecoration: 'none', fontWeight: 800, fontSize: 22 }}>
          SnapLayer
        </a>
        <nav style={{ display: 'flex', gap: 18 }}>
          <a href="/features" style={{ color: '#fff', textDecoration: 'none' }}>Features</a>
          <a href="/help" style={{ color: '#fff', textDecoration: 'none' }}>Help & Learning</a>
          <a href="/about" style={{ color: '#fff', textDecoration: 'none' }}>About Us</a>
        </nav>
      </header>

      <main style={{ maxWidth: 1100, margin: '0 auto', padding: '40px 32px' }}>
        <section style={{ marginBottom: 28 }}>
          <h1 style={{ color: '#e53935', margin: 0, fontSize: 36 }}>What you can do with SnapLayer</h1>
          <p style={{ color: '#bbb', marginTop: 10, lineHeight: 1.7 }}>Compose backgrounds, frames, and images visually. Resize by width or height only, save your compositions, and export a clean PNG ready for social, thumbnails, or mockups.</p>
        </section>

        <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
              <span style={iconStyle}>🖼️</span>
              <h3 style={{ color: '#fff', margin: 0 }}>Layered Composition</h3>
            </div>
            <p style={{ margin: 0 }}>Add a background, place frames on top, then drop in multiple images. Drag to position with pixel-level control.</p>
          </div>
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
              <span style={iconStyle}>↔️</span>
              <h3 style={{ color: '#fff', margin: 0 }}>Single‑Axis Resize</h3>
            </div>
            <p style={{ margin: 0 }}>Stretch along width or height independently for on‑brand aspect accents without warping the other dimension.</p>
          </div>
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
              <span style={iconStyle}>💾</span>
              <h3 style={{ color: '#fff', margin: 0 }}>Save & Load</h3>
            </div>
            <p style={{ margin: 0 }}>Create multiple canvases per account and reopen them later to continue where you left off.</p>
          </div>
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
              <span style={iconStyle}>📤</span>
              <h3 style={{ color: '#fff', margin: 0 }}>PNG Export</h3>
            </div>
            <p style={{ margin: 0 }}>Download a crisp PNG of your canvas that’s ready for posting, presentations, or mockups.</p>
          </div>
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
              <span style={iconStyle}>🎯</span>
              <h3 style={{ color: '#fff', margin: 0 }}>Precise Controls</h3>
            </div>
            <p style={{ margin: 0 }}>Use numeric inputs and sliders to fine‑tune size. Move items accurately using drag and snap boundaries.</p>
          </div>
          <div style={cardStyle}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}>
              <span style={iconStyle}>🔒</span>
              <h3 style={{ color: '#fff', margin: 0 }}>Protected by Login</h3>
            </div>
            <p style={{ margin: 0 }}>Authenticate to access your saved canvases securely from any device.</p>
          </div>
        </section>

        <div style={{ marginTop: 28 }}>
          <a href="/editor" style={{ background: '#e53935', color: '#fff', padding: '12px 18px', borderRadius: 6, textDecoration: 'none', fontWeight: 700 }}>Open Overlay Studio</a>
        </div>
      </main>
    </div>
  );
}



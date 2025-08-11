import React from "react";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from 'react';
import { apiFetch } from './api';

function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'
  const [showAuthModal, setShowAuthModal] = useState(false); // New state to control modal visibility
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: ''
  });
  const [errors, setErrors] = useState({}); // New state for field-specific errors

  // Check if user is logged in on component mount
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchUserProfile(token);
    }
  }, []);

  const fetchUserProfile = async (token) => {
    try {
      const response = await apiFetch('/api/auth/profile', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        localStorage.removeItem('token');
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      localStorage.removeItem('token');
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({}); // Clear previous errors

    try {
      const endpoint = authMode === 'register' ? '/register' : '/login';
      const url = `/api/auth${endpoint}`;
      
      console.log('Attempting to connect to:', url);
      
      const response = await apiFetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      console.log('Response status:', response.status);
      
      const data = await response.json();
      console.log('Response data:', data);

      if (response.ok) {
        localStorage.setItem('token', data.token);
        setUser(data.user);
        setFormData({ email: '', password: '', name: '' });
        setShowAuthModal(false); // Close modal after successful auth
        setErrors({}); // Clear any errors
      } else {
        // Handle detailed error messages
        if (data.details) {
          setErrors(data.details);
        } else {
          setErrors({ general: data.message || 'Authentication failed' });
        }
      }
    } catch (error) {
      console.error('Authentication error:', error);
      let errorMessage = 'Network error. Please check your connection and try again.';
      
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        errorMessage = 'Cannot connect to server. Please make sure the backend server is running.';
      } else if (error.message) {
        errorMessage = `Connection error: ${error.message}`;
      }
      
      setErrors({ general: errorMessage });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  // New functions to handle modal visibility
  const handleShowLogin = () => {
    setAuthMode('login');
    setShowAuthModal(true);
    setErrors({}); // Clear errors when opening modal
  };

  const handleShowSignup = () => {
    setAuthMode('register');
    setShowAuthModal(true);
    setErrors({}); // Clear errors when opening modal
  };

  const handleCloseModal = () => {
    setShowAuthModal(false);
    setFormData({ email: '', password: '', name: '' });
    setErrors({}); // Clear errors when closing modal
  };

  // Helper function to get error message for a field
  const getFieldError = (fieldName) => {
    return errors[fieldName] || '';
  };

  // Helper function to check if field has error
  const hasFieldError = (fieldName) => {
    return !!errors[fieldName];
  };

  return (
    <div style={{ minHeight: '100vh', background: '#111', fontFamily: 'sans-serif' }}>
      {/* Navigation Bar */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 48px', background: '#181818', borderBottom: '1px solid #2c2c2c' }}>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <img
            src={process.env.PUBLIC_URL + '/projectwebsitelogo.png'}
            alt="SnapLayer Logo"
            style={{ height: 48, marginRight: 12 }}
            onError={(e) => { e.currentTarget.src = process.env.PUBLIC_URL + '/logo512.png'; }}
          />
          <div style={{ fontWeight: 'bold', fontSize: 28, color: '#e53935', marginRight: 12 }}>SnapLayer</div>
        </div>
        <div style={{ display: 'flex', gap: 24, alignItems: 'center', fontSize: 16 }}>
          <a href="/features" style={{ cursor: 'pointer', color: '#fff', textDecoration: 'none' }}>FEATURES</a>
          <a href="/settings" style={{ cursor: 'pointer', color: '#fff', textDecoration: 'none' }}>SETTINGS</a>
          <a href="/help" style={{ cursor: 'pointer', color: '#fff', textDecoration: 'none' }}>HELP & LEARNING</a>
          <a href="/about" style={{ cursor: 'pointer', color: '#fff', textDecoration: 'none' }}>ABOUT US</a>
          {user ? (
            <>
              <span style={{ color: '#fff', marginLeft: 24, display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#e53935', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 'bold' }}>
                  {user.name.charAt(0).toUpperCase()}
                </div>
                {user.name}
              </span>
              <button onClick={handleSignOut} style={{ border: '1px solid #e53935', background: '#181818', color: '#e53935', borderRadius: 4, padding: '6px 18px', marginLeft: 8, cursor: 'pointer' }}>Sign out</button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={handleShowLogin} style={{ border: '1px solid #e53935', background: '#181818', color: '#e53935', borderRadius: 4, padding: '6px 18px', cursor: 'pointer' }}>Log in</button>
              <button onClick={handleShowSignup} style={{ border: '1px solid #e53935', background: '#e53935', color: '#fff', borderRadius: 4, padding: '6px 18px', cursor: 'pointer', fontWeight: 700 }}>Sign up</button>
            </div>
          )}
        </div>
      </nav>

      {/* Auth Modal - Only show when showAuthModal is true */}
      {showAuthModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: '#181818', padding: 32, borderRadius: 8, width: 400, border: '1px solid #2c2c2c', position: 'relative' }}>
            {/* Close button */}
            <button 
              onClick={handleCloseModal}
              style={{ 
                position: 'absolute', 
                top: 16, 
                right: 16, 
                background: 'none', 
                border: 'none', 
                color: '#aaa', 
                fontSize: 24, 
                cursor: 'pointer',
                width: 32,
                height: 32,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              ×
            </button>
            <h2 style={{ color: '#e53935', marginBottom: 24, textAlign: 'center' }}>
              {authMode === 'register' ? 'Create Account' : 'Log In'}
            </h2>
            
            {/* General error message */}
            {errors.general && (
              <div style={{ 
                background: '#2c1a1a', 
                border: '1px solid #e53935', 
                borderRadius: 4, 
                padding: 12, 
                marginBottom: 16, 
                color: '#e53935',
                fontSize: 14
              }}>
                {errors.general}
              </div>
            )}

            <form onSubmit={handleAuth}>
              {authMode === 'register' && (
                <div style={{ marginBottom: 16 }}>
                  <input
                    type="text"
                    name="name"
                    placeholder="Full Name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    style={{ 
                      width: '100%', 
                      padding: 12, 
                      background: '#222', 
                      border: hasFieldError('name') ? '1px solid #e53935' : '1px solid #444', 
                      borderRadius: 4, 
                      color: '#fff',
                      boxSizing: 'border-box'
                    }}
                  />
                  {hasFieldError('name') && (
                    <div style={{ color: '#e53935', fontSize: 12, marginTop: 4 }}>
                      {getFieldError('name')}
                    </div>
                  )}
                </div>
              )}
              
              <div style={{ marginBottom: 16 }}>
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  style={{ 
                    width: '100%', 
                    padding: 12, 
                    background: '#222', 
                    border: hasFieldError('email') ? '1px solid #e53935' : '1px solid #444', 
                    borderRadius: 4, 
                    color: '#fff',
                    boxSizing: 'border-box'
                  }}
                />
                {hasFieldError('email') && (
                  <div style={{ color: '#e53935', fontSize: 12, marginTop: 4 }}>
                    {getFieldError('email')}
                  </div>
                )}
              </div>
              
              <div style={{ marginBottom: 24 }}>
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  style={{ 
                    width: '100%', 
                    padding: 12, 
                    background: '#222', 
                    border: hasFieldError('password') ? '1px solid #e53935' : '1px solid #444', 
                    borderRadius: 4, 
                    color: '#fff',
                    boxSizing: 'border-box'
                  }}
                />
                {hasFieldError('password') && (
                  <div style={{ color: '#e53935', fontSize: 12, marginTop: 4 }}>
                    {getFieldError('password')}
                  </div>
                )}
              </div>
              
              <button
                type="submit"
                disabled={isLoading}
                style={{ 
                  width: '100%', 
                  background: '#e53935', 
                  color: '#fff', 
                  border: 'none', 
                  borderRadius: 4, 
                  padding: 12, 
                  cursor: isLoading ? 'not-allowed' : 'pointer', 
                  fontWeight: 700, 
                  marginBottom: 16,
                  opacity: isLoading ? 0.7 : 1
                }}
              >
                {isLoading ? 'Loading...' : (authMode === 'register' ? 'Sign Up' : 'Log In')}
              </button>
            </form>
            <div style={{ textAlign: 'center', color: '#aaa' }}>
              {authMode === 'login' ? (
                <span>
                  Don't have an account?{' '}
                  <button onClick={() => {
                    setAuthMode('register');
                    setErrors({});
                    setFormData({ email: '', password: '', name: '' });
                  }} style={{ background: 'none', border: 'none', color: '#e53935', cursor: 'pointer' }}>Sign up</button>
                </span>
              ) : (
                <span>
                  Already have an account?{' '}
                  <button onClick={() => {
                    setAuthMode('login');
                    setErrors({});
                    setFormData({ email: '', password: '', name: '' });
                  }} style={{ background: 'none', border: 'none', color: '#e53935', cursor: 'pointer' }}>Log in</button>
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 80px)' }}>
        <div style={{ maxWidth: 600, color: '#fff', marginRight: 48 }}>
          <h1 style={{ fontSize: 48, fontWeight: 800, marginBottom: 16, lineHeight: 1.1 }}>
            Design striking image overlays in minutes
          </h1>
          <p style={{ fontSize: 20, marginBottom: 24, lineHeight: 1.5, color: '#e0e0e0' }}>
            SnapLayer lets you compose images with backgrounds and frames, drag to position, and resize width or height independently for perfect layouts. Save, load, and download your designs with a click.
          </p>
          <ul style={{ color: '#cfcfcf', fontSize: 16, marginBottom: 28, lineHeight: 1.6, paddingLeft: 18 }}>
            <li>Upload backgrounds, frames, and multiple images</li>
            <li>Drag, resize on one axis, and fine-tune with precise controls</li>
            <li>Save canvases to your account and reload anytime</li>
            <li>Export a high-quality PNG</li>
          </ul>
          <button
            style={{ background: '#e53935', color: '#fff', fontWeight: 700, fontSize: 20, border: 'none', borderRadius: 4, padding: '16px 32px', cursor: 'pointer', letterSpacing: 1 }}
            onClick={() => navigate('/editor')}
          >
            OVERLAY STUDIO
          </button>
        </div>
        {/* Placeholder for device image */}
        <div style={{ width: 400, height: 260, background: '#181818', borderRadius: 16, boxShadow: '0 4px 24px rgba(229,57,53,0.10)', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
          <div style={{ width: 320, height: 180, background: '#2c2c2c', borderRadius: 8 }} />
          <div style={{ position: 'absolute', right: 24, top: 24, fontSize: 64, color: '#e53935' }}>★</div>
        </div>
      </div>
    </div>
  );
}

export default Home; 
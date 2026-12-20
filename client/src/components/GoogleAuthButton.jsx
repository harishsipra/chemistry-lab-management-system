import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { User, Plus, X, ArrowRight, ShieldCheck, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Modal from './Modal';
import Toast from './Toast';

// Official Multi-color Google "G" SVG Icon
export const GoogleIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      fill="#EA4335"
    />
  </svg>
);

const DEMO_GOOGLE_PROFILES = [
  {
    name: 'Alex Miller',
    email: 'alex.miller.chem@gmail.com',
    role: 'Student',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
    googleId: 'google_1029384756'
  },
  {
    name: 'Priya Sharma',
    email: 'priya.sharma.chem@gmail.com',
    role: 'Student',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=120&q=80',
    googleId: 'google_2938475610'
  },
  {
    name: 'Jordan Chen',
    email: 'jordan.chen.lab@gmail.com',
    role: 'Student',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=120&q=80',
    googleId: 'google_3847561029'
  }
];

const GoogleAuthButton = ({
  text = 'Continue with Google',
  fullWidth = true,
  style = {}
}) => {
  const { googleLogin, getDashboardRoute } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [customMode, setCustomMode] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');

  const executeGoogleAuth = async (profile) => {
    try {
      setLoading(true);
      setErrorMsg('');
      const user = await googleLogin({
        email: profile.email,
        name: profile.name,
        picture: profile.avatar || '',
        googleId: profile.googleId || 'google_' + Date.now()
      });

      setModalOpen(false);
      const from = location.state?.from?.pathname || getDashboardRoute(user.role);
      navigate(from, { replace: true });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Google Sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSubmit = (e) => {
    e.preventDefault();
    if (!customEmail || !customEmail.includes('@')) {
      setErrorMsg('Please enter a valid Google account email.');
      return;
    }
    executeGoogleAuth({
      name: customName || customEmail.split('@')[0],
      email: customEmail,
      avatar: '',
      googleId: 'google_custom_' + Date.now()
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        className="btn"
        style={{
          width: fullWidth ? '100%' : 'auto',
          backgroundColor: '#ffffff',
          color: '#374151',
          border: '1px solid #d1d5db',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.08)',
          fontWeight: 600,
          fontSize: '0.9rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.65rem',
          padding: '0.72rem 1.2rem',
          borderRadius: 'var(--radius-lg)',
          transition: 'all 0.2s ease',
          ...style
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#f9fafb';
          e.currentTarget.style.boxShadow = '0 3px 8px rgba(0, 0, 0, 0.12)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#ffffff';
          e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.08)';
        }}
      >
        <GoogleIcon size={19} />
        <span>{text}</span>
      </button>

      {/* Google Account Chooser Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          if (!loading) {
            setModalOpen(false);
            setCustomMode(false);
            setErrorMsg('');
          }
        }}
        title="Sign in with Google"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {errorMsg && <Toast type="error" message={errorMsg} onClose={() => setErrorMsg('')} />}

          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                backgroundColor: '#ffffff',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                border: '1px solid #e5e7eb',
                marginBottom: '0.5rem'
              }}
            >
              <GoogleIcon size={24} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Choose an account
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              to continue to <strong style={{ color: 'var(--primary-600)' }}>3DChem Virtual Lab</strong>
            </p>
          </div>

          {!customMode ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {/* Selectable Google profiles */}
              {DEMO_GOOGLE_PROFILES.map((p) => (
                <div
                  key={p.email}
                  onClick={() => !loading && executeGoogleAuth(p)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.85rem',
                    padding: '0.75rem 0.9rem',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-surface)',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    transition: 'all 0.15s ease',
                    opacity: loading ? 0.6 : 1
                  }}
                  onMouseEnter={(e) => {
                    if (!loading) {
                      e.currentTarget.style.backgroundColor = 'var(--primary-50)';
                      e.currentTarget.style.borderColor = 'var(--primary-400)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'var(--bg-surface)';
                    e.currentTarget.style.borderColor = 'var(--border-color)';
                  }}
                >
                  <img
                    src={p.avatar}
                    alt={p.name}
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                      border: '2px solid #ffffff',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.15)'
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                        {p.name}
                      </span>
                      <span className="badge badge-blue" style={{ fontSize: '0.68rem', padding: '0.1rem 0.4rem' }}>
                        {p.role}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {p.email}
                    </div>
                  </div>
                  <ArrowRight size={16} color="var(--text-muted)" />
                </div>
              ))}

              {/* Use custom / another account */}
              <button
                type="button"
                onClick={() => setCustomMode(true)}
                disabled={loading}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.85rem',
                  padding: '0.75rem 0.9rem',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px dashed var(--border-color)',
                  backgroundColor: 'transparent',
                  color: 'var(--primary-600)',
                  fontWeight: 600,
                  fontSize: '0.86rem',
                  cursor: 'pointer',
                  marginTop: '0.25rem',
                  transition: 'all 0.15s ease'
                }}
              >
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--primary-100)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--primary-600)'
                  }}
                >
                  <Plus size={18} />
                </div>
                <span>Use another Google account</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleCustomSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="custom-google-name">Your Full Name</label>
                <input
                  id="custom-google-name"
                  type="text"
                  className="form-input"
                  placeholder="e.g. Samuel Green"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="custom-google-email">Google Email Address</label>
                <input
                  id="custom-google-email"
                  type="email"
                  className="form-input"
                  placeholder="yourname@gmail.com"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                <button
                  type="button"
                  onClick={() => setCustomMode(false)}
                  className="btn btn-outline"
                  style={{ flex: 1 }}
                  disabled={loading}
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 2 }}
                  disabled={loading}
                >
                  {loading ? 'Authenticating...' : 'Sign in with Google'}
                </button>
              </div>
            </form>
          )}

          {loading && (
            <div style={{ textAlign: 'center', fontSize: '0.84rem', color: 'var(--primary-600)', fontWeight: 600 }}>
              Connecting to Google Identity Services...
            </div>
          )}

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.4 }}>
            To continue, Google will share your name, email address, and profile picture with 3DChem.
          </div>
        </div>
      </Modal>
    </>
  );
};

export default GoogleAuthButton;

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import {
  FlaskConical,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  GraduationCap,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import Modal from '../components/Modal';
import GoogleAuthButton from '../components/GoogleAuthButton';
import api from '../services/api';

const LoginPage = () => {
  const { login, getDashboardRoute } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Forgot password modal state
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotNotice, setForgotNotice] = useState('');
  const [resetTokenReceived, setResetTokenReceived] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    if (searchParams.get('expired') === 'true') {
      setErrorMsg('Your previous session expired. Please sign in again.');
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email || !password) {
      setErrorMsg('Please enter both your academic email and password.');
      return;
    }

    try {
      setLoading(true);
      const user = await login(email, password);
      setSuccessMsg(`Welcome back, ${user.name}! Redirecting to ${user.role} dashboard...`);

      setTimeout(() => {
        const from = location.state?.from?.pathname || getDashboardRoute(user.role);
        navigate(from, { replace: true });
      }, 700);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMsg('');
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (!forgotEmail) return;
    try {
      setForgotLoading(true);
      setForgotNotice('');
      const res = await api.post('/auth/forgot-password', { email: forgotEmail });
      if (res.data.success) {
        setForgotNotice(res.data.message);
        if (res.data.resetToken) {
          setResetTokenReceived(res.data.resetToken);
        }
      }
    } catch (err) {
      setForgotNotice(err.response?.data?.message || 'Error requesting password reset.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!newPassword || newPassword.length < 6) {
      setForgotNotice('New password must be at least 6 characters.');
      return;
    }
    try {
      setForgotLoading(true);
      const res = await api.put(`/auth/reset-password/${resetTokenReceived}`, { newPassword });
      if (res.data.success) {
        setResetSuccess(true);
        setForgotNotice('Password has been successfully reset! You can now log in.');
        setTimeout(() => {
          setForgotModalOpen(false);
          setPassword(newPassword);
          setEmail(forgotEmail);
          setResetSuccess(false);
          setResetTokenReceived('');
        }, 1500);
      }
    } catch (err) {
      setForgotNotice(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: 'calc(100vh - var(--navbar-height, 62px))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(1rem, 2.5vh, 2rem) 1rem',
        background: 'radial-gradient(ellipse at top, var(--primary-50) 0%, var(--bg-main) 70%)',
        boxSizing: 'border-box'
      }}
    >
      <div
        className="chem-card chem-glass"
        style={{
          width: '100%',
          maxWidth: '460px',
          padding: 'clamp(1.25rem, 2vw, 2.25rem)',
          boxShadow: 'var(--shadow-xl)',
          border: '1px solid var(--border-color)'
        }}
      >
        {/* Top Header & Flask Icon */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div
            style={{
              width: '50px',
              height: '50px',
              borderRadius: 'var(--radius-xl)',
              background: 'linear-gradient(135deg, var(--primary-600), var(--cyan-500))',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(2, 132, 199, 0.35)',
              marginBottom: '0.75rem'
            }}
          >
            <FlaskConical size={28} color="#ffffff" />
          </div>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-main)' }}>
            Welcome to 3DChem
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Single Sign-On • Student, Teacher & Admin Access
          </p>
        </div>

        {errorMsg && <Toast type="error" message={errorMsg} onClose={() => setErrorMsg('')} />}
        {successMsg && <Toast type="success" message={successMsg} />}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">Academic Email</label>
            <div style={{ position: 'relative' }}>
              <input
                id="email"
                type="email"
                className="form-input"
                placeholder="name@chemlab.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={{ paddingLeft: '2.5rem' }}
              />
              <Mail
                size={18}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }}
              />
            </div>
          </div>

          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label" htmlFor="password">Password</label>
              <button
                type="button"
                onClick={() => setForgotModalOpen(true)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary-600)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Forgot password?
              </button>
            </div>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
              />
              <Lock
                size={18}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '0.85rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--text-muted)',
                  display: 'flex'
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem', padding: '0.8rem' }}
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
            <ArrowRight size={18} />
          </button>
        </form>

        {/* Google Sign-in at Bottom */}
        <div style={{ display: 'flex', alignItems: 'center', margin: '1.25rem 0 1rem', gap: '0.75rem' }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
            OR CONTINUE WITH GOOGLE
          </span>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
        </div>

        <GoogleAuthButton text="Sign in with Google" />

        {/* 1-Click Demo Credentials Buttons for Quick Review / College Presentation */}
        <div style={{ marginTop: '1.75rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
              Demo Academic Accounts (1-Click Fill)
            </span>
            <Sparkles size={14} color="var(--primary-600)" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
            <button
              type="button"
              onClick={() => handleDemoFill('student@chemlab.edu', 'Student@123')}
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.78rem', padding: '0.5rem 0.25rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}
            >
              <GraduationCap size={16} color="var(--primary-600)" />
              <span>Student</span>
            </button>

            <button
              type="button"
              onClick={() => handleDemoFill('teacher@chemlab.edu', 'Teacher@123')}
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.78rem', padding: '0.5rem 0.25rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}
            >
              <UserCheck size={16} color="var(--emerald-500)" />
              <span>Teacher</span>
            </button>

            <button
              type="button"
              onClick={() => handleDemoFill('admin@chemlab.edu', 'Admin@123')}
              className="btn btn-outline btn-sm"
              style={{ fontSize: '0.78rem', padding: '0.5rem 0.25rem', display: 'flex', flexDirection: 'column', gap: '0.2rem' }}
            >
              <ShieldCheck size={16} color="var(--purple-600)" />
              <span>Admin</span>
            </button>
          </div>
        </div>

        {/* Register Link */}
        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Don't have an academic account?{' '}
          <Link to="/register" style={{ color: 'var(--primary-600)', fontWeight: 700, textDecoration: 'none' }}>
            Register Now
          </Link>
        </div>
      </div>

      {/* Forgot Password Modal Flow */}
      <Modal
        isOpen={forgotModalOpen}
        onClose={() => {
          setForgotModalOpen(false);
          setForgotNotice('');
          setResetTokenReceived('');
          setNewPassword('');
          setResetSuccess(false);
        }}
        title="Reset Account Password"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {forgotNotice && (
            <Toast
              type={resetSuccess ? 'success' : 'info'}
              message={forgotNotice}
              onClose={() => setForgotNotice('')}
            />
          )}

          {!resetTokenReceived ? (
            <form onSubmit={handleForgotPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Enter the registered email associated with your student or teacher account. We will issue a secure reset token.
              </p>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="forgot-email">Registered Email</label>
                <input
                  id="forgot-email"
                  type="email"
                  className="form-input"
                  placeholder="e.g. student@chemlab.edu"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={forgotLoading}>
                {forgotLoading ? 'Verifying...' : 'Generate Reset Token'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <p style={{ fontSize: '0.875rem', color: 'var(--emerald-500)', fontWeight: 600 }}>
                Token verified! Enter your new password below:
              </p>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="new-password">New Password (min 6 chars)</label>
                <input
                  id="new-password"
                  type="password"
                  className="form-input"
                  placeholder="Enter new strong password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={forgotLoading}>
                {forgotLoading ? 'Updating...' : 'Set New Password & Complete'}
              </button>
            </form>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default LoginPage;

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FlaskConical,
  Mail,
  Lock,
  User,
  GraduationCap,
  Building,
  Hash,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import GoogleAuthButton from '../components/GoogleAuthButton';

const RegisterPage = () => {
  const { register, getDashboardRoute } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'student',
    department: 'Chemistry & Chemical Sciences',
    rollNo: '',
    teacherId: ''
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrorMsg('');
  };

  const calculatePasswordStrength = (pass) => {
    if (!pass) return 0;
    let score = 0;
    if (pass.length >= 6) score += 25;
    if (pass.length >= 8) score += 25;
    if (/[A-Z]/.test(pass)) score += 25;
    if (/[0-9!@#$%^&*]/.test(pass)) score += 25;
    return score;
  };

  const passwordStrength = calculatePasswordStrength(formData.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Passwords do not match. Please recheck.');
      return;
    }

    if (formData.password.length < 6) {
      setErrorMsg('Password must contain at least 6 characters.');
      return;
    }

    try {
      setLoading(true);
      const user = await register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        department: formData.department,
        rollNo: formData.rollNo,
        teacherId: formData.teacherId
      });

      navigate(getDashboardRoute(user.role), { replace: true });
    } catch (err) {
      setErrorMsg(err.response?.data?.message || err.message || 'Registration failed.');
    } finally {
      setLoading(false);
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
          maxWidth: '520px',
          padding: 'clamp(1.25rem, 2vw, 2.25rem)',
          boxShadow: 'var(--shadow-xl)',
          border: '1px solid var(--border-color)'
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: 'var(--radius-xl)',
              background: 'linear-gradient(135deg, var(--primary-600), var(--cyan-500))',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px rgba(2, 132, 199, 0.35)',
              marginBottom: '0.6rem'
            }}
          >
            <FlaskConical size={26} color="#ffffff" />
          </div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)' }}>
            Create Academic Account
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Join the 3DChem Virtual Laboratory Platform
          </p>
        </div>

        {errorMsg && <Toast type="error" message={errorMsg} onClose={() => setErrorMsg('')} />}

        <form onSubmit={handleSubmit}>
          {/* Role Selector Tabs (Student / Teacher) */}
          <div style={{ marginBottom: '1.25rem' }}>
            <label className="form-label" style={{ marginBottom: '0.4rem', display: 'block' }}>I am registering as:</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'student' })}
                style={{
                  padding: '0.65rem',
                  borderRadius: 'var(--radius-lg)',
                  border: formData.role === 'student' ? '2px solid var(--primary-600)' : '1px solid var(--border-color)',
                  backgroundColor: formData.role === 'student' ? 'var(--primary-100)' : 'var(--bg-surface)',
                  color: formData.role === 'student' ? 'var(--primary-700)' : 'var(--text-main)',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <GraduationCap size={18} />
                Student
              </button>

              <button
                type="button"
                onClick={() => setFormData({ ...formData, role: 'teacher' })}
                style={{
                  padding: '0.65rem',
                  borderRadius: 'var(--radius-lg)',
                  border: formData.role === 'teacher' ? '2px solid var(--emerald-500)' : '1px solid var(--border-color)',
                  backgroundColor: formData.role === 'teacher' ? '#dcfce7' : 'var(--bg-surface)',
                  color: formData.role === 'teacher' ? '#15803d' : 'var(--text-main)',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                <User size={18} />
                Teacher / Instructor
              </button>
            </div>
          </div>

          {/* Full Name */}
          <div className="form-group">
            <label className="form-label" htmlFor="reg-name">Full Name</label>
            <div style={{ position: 'relative' }}>
              <input
                id="reg-name"
                name="name"
                type="text"
                className="form-input"
                placeholder="e.g. Jordan Miller"
                value={formData.name}
                onChange={handleChange}
                required
                style={{ paddingLeft: '2.5rem' }}
              />
              <User size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">College / Institutional Email</label>
            <div style={{ position: 'relative' }}>
              <input
                id="reg-email"
                name="email"
                type="email"
                className="form-input"
                placeholder="student@college.edu"
                value={formData.email}
                onChange={handleChange}
                required
                style={{ paddingLeft: '2.5rem' }}
              />
              <Mail size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          {/* Role specific ID */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-id">
                {formData.role === 'student' ? 'Student Roll No.' : 'Faculty ID'}
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="reg-id"
                  name={formData.role === 'student' ? 'rollNo' : 'teacherId'}
                  type="text"
                  className="form-input"
                  placeholder={formData.role === 'student' ? 'CHM-2024-001' : 'TCH-902'}
                  value={formData.role === 'student' ? formData.rollNo : formData.teacherId}
                  onChange={handleChange}
                  style={{ paddingLeft: '2.5rem' }}
                />
                <Hash size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-dept">Department</label>
              <select
                id="reg-dept"
                name="department"
                className="form-select"
                value={formData.department}
                onChange={handleChange}
              >
                <option value="Chemistry & Chemical Sciences">Chemistry</option>
                <option value="Applied Chemical Engineering">Chemical Eng.</option>
                <option value="Biochemistry & Biotechnology">Biochemistry</option>
                <option value="Physical & Analytical Sciences">Physical Chem</option>
              </select>
            </div>
          </div>

          {/* Password & Confirm */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-pass">Password</label>
              <input
                id="reg-pass"
                name="password"
                type="password"
                className="form-input"
                placeholder="Min 6 characters"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-confirm">Confirm Password</label>
              <input
                id="reg-confirm"
                name="confirmPassword"
                type="password"
                className="form-input"
                placeholder="Re-enter password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Password Strength Indicator */}
          {formData.password && (
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                <span>Password Strength</span>
                <span>{passwordStrength}%</span>
              </div>
              <div style={{ height: '4px', background: 'var(--border-color)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${passwordStrength}%`,
                    background: passwordStrength > 70 ? 'var(--emerald-500)' : passwordStrength > 40 ? 'var(--amber-500)' : 'var(--rose-500)',
                    transition: 'width 0.3s ease'
                  }}
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.5rem', padding: '0.8rem' }}
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Complete Academic Registration'}
            <ArrowRight size={18} />
          </button>
        </form>

        {/* Google Sign-up at Bottom */}
        <div style={{ display: 'flex', alignItems: 'center', margin: '1.25rem 0 1rem', gap: '0.75rem' }}>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
          <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.05em' }}>
            OR SIGN UP WITH GOOGLE
          </span>
          <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-color)' }} />
        </div>

        <GoogleAuthButton text="Sign up with Google" />

        <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
          Already have an academic account?{' '}
          <Link to="/login" style={{ color: 'var(--primary-600)', fontWeight: 700, textDecoration: 'none' }}>
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;

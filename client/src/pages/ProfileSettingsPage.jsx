import React, { useState } from 'react';
import {
  User,
  Mail,
  Building,
  Hash,
  Lock,
  Moon,
  Sun,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
  Save
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../services/api';
import Toast from '../components/Toast';

const ProfileSettingsPage = () => {
  const { user, updateUser } = useAuth();
  const { theme, toggleTheme, isDark } = useTheme();

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    department: user?.department || '',
    bio: user?.bio || '',
    rollNo: user?.rollNo || '',
    teacherId: user?.teacherId || ''
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [toastMsg, setToastMsg] = useState({ type: 'info', text: '' });
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      setProfileSaving(true);
      const res = await api.put('/auth/profile', profileData);
      if (res.data.success) {
        updateUser(res.data.user);
        setToastMsg({ type: 'success', text: 'Profile updated successfully!' });
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'Failed to update profile' });
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setToastMsg({ type: 'error', text: 'New passwords do not match' });
      return;
    }
    if (passwordData.newPassword.length < 6) {
      setToastMsg({ type: 'error', text: 'New password must be at least 6 characters' });
      return;
    }
    try {
      setPasswordSaving(true);
      const res = await api.put('/auth/change-password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      if (res.data.success) {
        setToastMsg({ type: 'success', text: 'Password updated successfully!' });
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'Password update failed' });
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div style={{ padding: 'clamp(1.25rem, 2.5vw, 2.5rem) clamp(1rem, 2vw, 1.5rem)', background: 'var(--bg-main)' }}>
      <div className="container" style={{ maxWidth: '900px', display: 'flex', flexDirection: 'column', gap: 'clamp(1.25rem, 2vw, 2rem)' }}>
        <div>
          <span className="badge badge-blue" style={{ marginBottom: '0.4rem' }}>Account Preferences</span>
          <h1 style={{ fontSize: 'clamp(1.6rem, 2.8vw, 2.25rem)', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            User Profile & Laboratory Settings
          </h1>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            Manage your personal profile, credentials, visual theme, and institutional identifiers.
          </p>
        </div>

        {toastMsg.text && (
          <Toast type={toastMsg.type} message={toastMsg.text} onClose={() => setToastMsg({ type: 'info', text: '' })} />
        )}

        {/* Profile Card */}
        <div className="chem-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1.25rem' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary-600), var(--cyan-500))',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.6rem',
                fontWeight: 800
              }}
            >
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {user?.name}
              </h2>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                {user?.email}
              </div>
              <span className={`badge ${user?.role === 'admin' ? 'badge-purple' : user?.role === 'teacher' ? 'badge-green' : 'badge-blue'}`} style={{ marginTop: '0.4rem' }}>
                {user?.role?.toUpperCase()} ACCOUNT
              </span>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="prof-name">Full Name</label>
              <input
                id="prof-name"
                type="text"
                className="form-input"
                value={profileData.name}
                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: '1rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="prof-dept">Academic Department</label>
                <input
                  id="prof-dept"
                  type="text"
                  className="form-input"
                  value={profileData.department}
                  onChange={(e) => setProfileData({ ...profileData, department: e.target.value })}
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="prof-id">
                  {user?.role === 'student' ? 'Student Roll Number' : 'Faculty ID'}
                </label>
                <input
                  id="prof-id"
                  type="text"
                  className="form-input"
                  value={user?.role === 'student' ? profileData.rollNo : profileData.teacherId}
                  onChange={(e) => {
                    if (user?.role === 'student') setProfileData({ ...profileData, rollNo: e.target.value });
                    else setProfileData({ ...profileData, teacherId: e.target.value });
                  }}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="prof-bio">Bio / Specialization</label>
              <textarea
                id="prof-bio"
                rows="2"
                className="form-textarea"
                value={profileData.bio}
                onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }} disabled={profileSaving}>
              <Save size={16} /> {profileSaving ? 'Saving...' : 'Update Profile Details'}
            </button>
          </form>
        </div>

        {/* Change Password Card */}
        <div className="chem-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1.25rem' }}>
            <KeyRound size={20} color="var(--primary-600)" />
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Security & Password
            </h2>
          </div>

          <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="curr-pass">Current Password</label>
              <input
                id="curr-pass"
                type="password"
                className="form-input"
                placeholder="Enter current password"
                value={passwordData.currentPassword}
                onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: '1rem' }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="new-pass">New Password (min 6 chars)</label>
                <input
                  id="new-pass"
                  type="password"
                  className="form-input"
                  placeholder="New password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                  required
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label" htmlFor="conf-pass">Confirm New Password</label>
                <input
                  id="conf-pass"
                  type="password"
                  className="form-input"
                  placeholder="Re-enter new password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn btn-secondary" style={{ width: 'fit-content' }} disabled={passwordSaving}>
              {passwordSaving ? 'Updating...' : 'Change Password'}
            </button>
          </form>
        </div>

        {/* Interface Preferences */}
        <div className="chem-card">
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.75rem' }}>
            Interface Theme & Laboratory Lighting
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                {isDark ? 'Dark Mode (Low-Glare Lab)' : 'Light Mode (Clean Academic)'}
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Switch between bright laboratory daylight and dark workspace theme.
              </div>
            </div>

            <button onClick={toggleTheme} className="btn btn-secondary">
              {isDark ? <Sun size={18} color="#f59e0b" /> : <Moon size={18} color="#0284c7" />}
              {isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileSettingsPage;

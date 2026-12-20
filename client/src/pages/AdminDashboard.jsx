import React, { useState, useEffect } from 'react';
import {
  Users,
  ShieldCheck,
  Activity,
  Plus,
  Trash2,
  UserCheck,
  UserX,
  Database,
  FlaskConical,
  Atom,
  Wrench,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import api from '../services/api';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

const AdminDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [roleFilter, setRoleFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals
  const [createUserModal, setCreateUserModal] = useState(false);
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    department: 'Chemistry & Chemical Sciences',
    rollNo: '',
    teacherId: ''
  });
  const [toastMsg, setToastMsg] = useState({ type: 'info', text: '' });

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [statsRes, usersRes, logsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users', {
          params: { role: roleFilter, search: searchQuery, limit: 100 }
        }),
        api.get('/admin/audit-logs')
      ]);

      if (statsRes.data.success) setStats(statsRes.data.data);
      if (usersRes.data.success) setUsers(usersRes.data.data);
      if (logsRes.data.success) setAuditLogs(logsRes.data.data);
    } catch (err) {
      console.error('Admin data fetch error:', err);
      setToastMsg({ type: 'error', text: 'Error loading admin datasets' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [roleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAdminData();
  };

  const handleToggleStatus = async (userId) => {
    try {
      const res = await api.put(`/admin/users/${userId}/status`);
      if (res.data.success) {
        setToastMsg({ type: 'success', text: res.data.message });
        fetchAdminData();
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'Action failed' });
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to delete user account "${userName}"?`)) return;
    try {
      const res = await api.delete(`/admin/users/${userId}`);
      if (res.data.success) {
        setToastMsg({ type: 'success', text: res.data.message });
        fetchAdminData();
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/admin/users', newUser);
      if (res.data.success) {
        setToastMsg({ type: 'success', text: `Created user ${res.data.data.name}` });
        setCreateUserModal(false);
        setNewUser({
          name: '',
          email: '',
          password: '',
          role: 'student',
          department: 'Chemistry & Chemical Sciences',
          rollNo: '',
          teacherId: ''
        });
        fetchAdminData();
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'User creation failed' });
    }
  };

  if (loading && !stats) return <LoadingSpinner text="Loading system administrative control center..." />;

  return (
    <div style={{ padding: 'clamp(1rem, 2vw, 2rem)', display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%', boxSizing: 'border-box' }}>
      {/* Admin Header Banner */}
      <div
        className="chem-card"
        style={{
          background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
          color: '#ffffff',
          padding: 'clamp(1.25rem, 2vw, 2rem)',
          borderRadius: 'var(--radius-xl)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1.25rem',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
            <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.2)', color: '#ffffff' }}>
              <ShieldCheck size={14} /> System Administrator
            </span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.4rem, 2.5vw, 1.85rem)', fontWeight: 800, color: '#ffffff', lineHeight: 1.2 }}>
            Central Administration & Audit
          </h1>
          <p style={{ fontSize: '0.925rem', color: '#e0e7ff', marginTop: '0.4rem' }}>
            Monitor institutional platform activity, manage user credentials, and oversee laboratory datasets.
          </p>
        </div>

        <button onClick={() => setCreateUserModal(true)} className="btn" style={{ backgroundColor: '#ffffff', color: '#4f46e5', fontWeight: 700 }}>
          <Plus size={16} /> Provision User Account
        </button>
      </div>

      {toastMsg.text && (
        <Toast type={toastMsg.type} message={toastMsg.text} onClose={() => setToastMsg({ type: 'info', text: '' })} />
      )}

      {/* KPI Overview Grid */}
      {stats && (
        <div className="grid-auto-fit-cards">
          <div className="chem-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Enrolled Students</span>
              <Users size={20} color="var(--primary-600)" />
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem' }}>
              {stats.totalStudents}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Active student accounts</div>
          </div>

          <div className="chem-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Instructors / Faculty</span>
              <UserCheck size={20} color="var(--emerald-500)" />
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem' }}>
              {stats.totalTeachers}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--emerald-500)', fontWeight: 600 }}>Authorized professors</div>
          </div>

          <div className="chem-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Laboratory Catalog</span>
              <Database size={20} color="var(--cyan-600)" />
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem' }}>
              {stats.totalExperiments + stats.totalChemicals + stats.totalEquipment}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--primary-600)', fontWeight: 600 }}>
              {stats.totalExperiments} Practicals • {stats.totalChemicals} Chemicals
            </div>
          </div>

          <div className="chem-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Assessments Taken</span>
              <Activity size={20} color="var(--purple-600)" />
            </div>
            <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem' }}>
              {stats.totalAttempts}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--purple-600)', fontWeight: 600 }}>
              Avg Student Score: {stats.avgScore}%
            </div>
          </div>
        </div>
      )}

      {/* User Management Section */}
      <div className="chem-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>
              User Directory & Role Authorization
            </h2>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
              Activate, deactivate, change permissions, or inspect user accounts
            </p>
          </div>

          {/* Role Filter & Search */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <select
              className="form-select"
              style={{ width: 'auto', padding: '0.45rem 0.75rem' }}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="All">All Roles</option>
              <option value="student">Students</option>
              <option value="teacher">Teachers</option>
              <option value="admin">Admins</option>
            </select>

            <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                placeholder="Search user by name..."
                className="form-input"
                style={{ width: '200px', padding: '0.45rem 0.75rem' }}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-secondary btn-sm">Filter</button>
            </form>
          </div>
        </div>

        {/* Users Table */}
        <div className="table-responsive">
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.75rem 1rem' }}>User</th>
                <th style={{ padding: '0.75rem 1rem' }}>Role</th>
                <th style={{ padding: '0.75rem 1rem' }}>Department / ID</th>
                <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                <th style={{ padding: '0.75rem 1rem' }}>Joined Date</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    {u.name}
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{u.email}</div>
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <span className={`badge ${u.role === 'admin' ? 'badge-purple' : u.role === 'teacher' ? 'badge-green' : 'badge-blue'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>
                    {u.department}
                    <div style={{ fontSize: '0.75rem' }}>{u.rollNo || u.teacherId || 'N/A'}</div>
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <span className={`badge ${u.isActive ? 'badge-green' : 'badge-red'}`}>
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                      <button
                        onClick={() => handleToggleStatus(u._id)}
                        className={`btn btn-sm ${u.isActive ? 'btn-outline' : 'btn-secondary'}`}
                        title={u.isActive ? 'Deactivate Account' : 'Activate Account'}
                      >
                        {u.isActive ? <UserX size={14} color="#f43f5e" /> : <UserCheck size={14} color="#10b981" />}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u._id, u.name)}
                        className="btn btn-danger btn-sm"
                        title="Delete User"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* System Audit & Activity Logs */}
      <div className="chem-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Security Audit Logs
            </h2>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
              Immutable record of administrative operations, logins, and registrations
            </p>
          </div>
          <span className="badge badge-purple">{auditLogs.length} Events Logged</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '300px', overflowY: 'auto' }}>
          {auditLogs.map((log) => (
            <div
              key={log._id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.65rem 0.85rem',
                backgroundColor: 'var(--bg-subtle)',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.85rem'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span className="badge badge-blue">{log.action}</span>
                <span style={{ color: 'var(--text-main)', fontWeight: 500 }}>{log.details}</span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {new Date(log.createdAt).toLocaleTimeString()} • IP: {log.ipAddress || '127.0.0.1'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Provision User Modal */}
      <Modal
        isOpen={createUserModal}
        onClose={() => setCreateUserModal(false)}
        title="Provision Academic User Account"
      >
        <form onSubmit={handleCreateUser} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="prov-name">Full Name</label>
            <input
              id="prov-name"
              type="text"
              className="form-input"
              value={newUser.name}
              onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="prov-email">Academic Email</label>
            <input
              id="prov-email"
              type="email"
              className="form-input"
              value={newUser.email}
              onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="prov-pass">Initial Password</label>
            <input
              id="prov-pass"
              type="password"
              className="form-input"
              placeholder="e.g. Temp@123"
              value={newUser.password}
              onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="prov-role">Role</label>
              <select
                id="prov-role"
                className="form-select"
                value={newUser.role}
                onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="prov-id">ID / Roll No</label>
              <input
                id="prov-id"
                type="text"
                className="form-input"
                placeholder="ID Number"
                value={newUser.role === 'student' ? newUser.rollNo : newUser.teacherId}
                onChange={(e) => setNewUser({
                  ...newUser,
                  rollNo: newUser.role === 'student' ? e.target.value : '',
                  teacherId: newUser.role !== 'student' ? e.target.value : ''
                })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={() => setCreateUserModal(false)} className="btn btn-outline">Cancel</button>
            <button type="submit" className="btn btn-primary">Create User</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminDashboard;

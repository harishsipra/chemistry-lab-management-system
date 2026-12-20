import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FlaskConical,
  BookOpen,
  Atom,
  Wrench,
  Video,
  Radio,
  FileCheck2,
  Award,
  Users,
  ShieldCheck,
  FileText,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ collapsed = false, onToggle }) => {
  const { user } = useAuth();
  const role = user?.role || 'student';

  const studentLinks = [
    { label: 'Student Dashboard', path: '/student/dashboard', icon: LayoutDashboard },
    { label: '3D Virtual Lab', path: '/virtual-lab', icon: FlaskConical, highlight: true },
    { label: 'Practical Library', path: '/experiments', icon: BookOpen },
    { label: 'Chemical Inventory', path: '/chemicals', icon: Atom },
    { label: 'Lab Equipment', path: '/equipment', icon: Wrench },
    { label: 'Video & Media', path: '/learning', icon: Video },
    { label: 'Live Classroom', path: '/classroom', icon: Radio },
    { label: 'Quizzes & Tests', path: '/quizzes', icon: FileCheck2 },
    { label: 'My Progress & Results', path: '/results', icon: Award },
    { label: 'User Profile', path: '/profile', icon: Settings },
    { label: 'Help & Safety', path: '/help', icon: HelpCircle }
  ];

  const teacherLinks = [
    { label: 'Teacher Dashboard', path: '/teacher/dashboard', icon: LayoutDashboard },
    { label: '3D Virtual Lab', path: '/virtual-lab', icon: FlaskConical, highlight: true },
    { label: 'Manage Experiments', path: '/experiments', icon: BookOpen },
    { label: 'Review Reports', path: '/results', icon: FileText },
    { label: 'Live Practical Room', path: '/classroom', icon: Radio },
    { label: 'Quizzes & Tests', path: '/quizzes', icon: FileCheck2 },
    { label: 'Chemical Database', path: '/chemicals', icon: Atom },
    { label: 'Equipment Catalog', path: '/equipment', icon: Wrench },
    { label: 'Learning Resources', path: '/learning', icon: Video },
    { label: 'My Profile', path: '/profile', icon: Settings }
  ];

  const adminLinks = [
    { label: 'Admin Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: '3D Virtual Lab', path: '/virtual-lab', icon: FlaskConical, highlight: true },
    { label: 'Experiment Catalog', path: '/experiments', icon: BookOpen },
    { label: 'Chemical Inventory', path: '/chemicals', icon: Atom },
    { label: 'Equipment Catalog', path: '/equipment', icon: Wrench },
    { label: 'Live Classrooms', path: '/classroom', icon: Radio },
    { label: 'Quizzes & Tests', path: '/quizzes', icon: FileCheck2 },
    { label: 'Practical Reports', path: '/results', icon: FileText },
    { label: 'Admin Profile', path: '/profile', icon: Settings }
  ];

  let links = studentLinks;
  if (role === 'teacher') links = teacherLinks;
  if (role === 'admin') links = adminLinks;

  const sidebarWidth = collapsed ? '68px' : '240px';

  return (
    <aside
      style={{
        width: sidebarWidth,
        minWidth: sidebarWidth,
        maxWidth: sidebarWidth,
        backgroundColor: 'var(--bg-surface)',
        borderRight: '1px solid var(--border-color)',
        minHeight: 'calc(100vh - var(--navbar-height, 62px))',
        padding: collapsed ? '0.75rem 0.4rem' : '1rem 0.65rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flexShrink: 0,
        transition: 'width 0.22s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.22s cubic-bezier(0.4, 0, 0.2, 1), max-width 0.22s cubic-bezier(0.4, 0, 0.2, 1)',
        overflowX: 'hidden',
        overflowY: 'auto'
      }}
    >
      <div>
        {/* Sidebar Header with Collapse Toggle */}
        <div
          style={{
            padding: collapsed ? '0.4rem 0.2rem 0.75rem' : '0.4rem 0.5rem 0.75rem',
            borderBottom: '1px solid var(--border-color)',
            marginBottom: '0.6rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'space-between'
          }}
        >
          {!collapsed && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
                  3D<span style={{ color: 'var(--primary-600)' }}>Chem</span>
                </span>
                <span className="badge badge-blue" style={{ fontSize: '0.6rem', padding: '0.08rem 0.35rem' }}>
                  v1.0
                </span>
              </div>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--primary-600)', marginTop: '0.1rem', textTransform: 'capitalize' }}>
                {role} Workspace
              </div>
            </div>
          )}

          {onToggle && (
            <button
              onClick={onToggle}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              style={{
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-muted)',
                width: '28px',
                height: '28px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'var(--transition)',
                flexShrink: 0
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = 'var(--primary-600)';
                e.currentTarget.style.borderColor = 'var(--primary-400)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = 'var(--text-muted)';
                e.currentTarget.style.borderColor = 'var(--border-color)';
              }}
            >
              {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
            </button>
          )}
        </div>

        {/* Navigation Item Links */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
          {links.map((item, idx) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={idx}
                to={item.path}
                title={collapsed ? item.label : undefined}
                style={({ isActive }) => ({
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  gap: '0.65rem',
                  padding: collapsed ? '0.6rem 0.4rem' : '0.55rem 0.75rem',
                  borderRadius: 'var(--radius-lg)',
                  fontSize: '0.84rem',
                  fontWeight: isActive ? 700 : 500,
                  color: isActive ? 'var(--primary-700)' : 'var(--text-main)',
                  backgroundColor: isActive
                    ? 'var(--primary-100)'
                    : item.highlight
                    ? 'var(--primary-50)'
                    : 'transparent',
                  border: isActive
                    ? '1px solid var(--primary-200)'
                    : item.highlight
                    ? '1px dashed var(--primary-400)'
                    : '1px solid transparent',
                  textDecoration: 'none',
                  transition: 'var(--transition)',
                  whiteSpace: 'nowrap'
                })}
              >
                <Icon
                  size={18}
                  color={item.highlight ? 'var(--primary-600)' : 'currentColor'}
                  style={{ flexShrink: 0 }}
                />
                {!collapsed && (
                  <span
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {item.label}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer with quick toggle */}
      {onToggle && !collapsed && (
        <div
          style={{
            paddingTop: '0.75rem',
            borderTop: '1px solid var(--border-color)',
            marginTop: '0.75rem'
          }}
        >
          <button
            onClick={onToggle}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.4rem',
              padding: '0.45rem',
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-muted)',
              fontSize: '0.76rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'var(--transition)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--text-main)';
              e.currentTarget.style.backgroundColor = 'var(--primary-50)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--text-muted)';
              e.currentTarget.style.backgroundColor = 'var(--bg-subtle)';
            }}
          >
            <PanelLeftClose size={14} />
            <span>Collapse Sidebar</span>
          </button>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;

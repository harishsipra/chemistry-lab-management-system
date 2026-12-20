import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  FlaskConical,
  Sun,
  Moon,
  Menu,
  X,
  User as UserIcon,
  LogOut,
  LayoutDashboard,
  Sparkles,
  BookOpen,
  Atom,
  Video,
  Radio,
  HelpCircle,
  Award,
  ChevronDown,
  Layers,
  FileCheck2,
  Wrench
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import PeriodicTableModal from '../components/PeriodicTableModal';

const Navbar = () => {
  const { user, isAuthenticated, logout, getDashboardRoute } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
  const [periodicTableOpen, setPeriodicTableOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const userDropdownRef = useRef(null);
  const moreDropdownRef = useRef(null);

  // Close dropdowns on route changes
  useEffect(() => {
    setUserDropdownOpen(false);
    setMoreDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Click outside listener for dropdowns
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
      if (moreDropdownRef.current && !moreDropdownRef.current.contains(e.target)) {
        setMoreDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
    navigate('/login');
  };

  // Primary navigation links (always visible on laptops >= 1024px)
  const primaryLinks = [
    { label: 'Home', path: '/' },
    { label: '3D Virtual Lab', path: '/virtual-lab', highlight: true, icon: Sparkles },
    { label: 'Experiments', path: '/experiments' },
    { label: 'Chemicals', path: '/chemicals' },
    { label: 'Equipment', path: '/equipment' }
  ];

  // Secondary navigation links (accessible directly or via "More" on standard laptops)
  const secondaryLinks = [
    { label: 'Classroom', path: '/classroom', icon: Radio },
    { label: 'Quizzes', path: '/quizzes', icon: FileCheck2 },
    { label: 'Results', path: '/results', icon: Award },
    { label: 'Resources', path: '/learning', icon: BookOpen },
    { label: 'Help', path: '/help', icon: HelpCircle }
  ];

  const allNavLinks = [...primaryLinks, ...secondaryLinks];

  const isSecondaryActive = secondaryLinks.some(link => location.pathname === link.path);

  const getRoleBadgeClass = (role) => {
    if (role === 'admin') return 'badge-purple';
    if (role === 'teacher') return 'badge-green';
    return 'badge-blue';
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 1000,
        backgroundColor: 'var(--bg-card)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-color)',
        transition: 'var(--transition)',
        height: 'var(--navbar-height, 62px)',
        display: 'flex',
        alignItems: 'center'
      }}
    >
      <div
        className="container-fluid"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          gap: '0.75rem'
        }}
      >
        {/* Brand / Logo */}
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.65rem',
            textDecoration: 'none',
            flexShrink: 0
          }}
        >
          <div
            style={{
              width: '38px',
              height: '38px',
              borderRadius: 'var(--radius-lg)',
              background: 'linear-gradient(135deg, var(--primary-600), var(--cyan-500))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 3px 10px rgba(2, 132, 199, 0.3)'
            }}
          >
            <FlaskConical size={22} color="#ffffff" />
          </div>
          <div>
            <div
              style={{
                fontSize: '1.2rem',
                fontWeight: 800,
                color: 'var(--text-main)',
                letterSpacing: '-0.02em',
                lineHeight: 1.1
              }}
            >
              3D<span style={{ color: 'var(--primary-600)' }}>Chem</span>
            </div>
            <div
              className="logo-subtitle"
              style={{
                fontSize: '0.62rem',
                fontWeight: 700,
                color: 'var(--text-muted)',
                letterSpacing: '0.08em',
                textTransform: 'uppercase'
              }}
            >
              Virtual Chemistry Lab
            </div>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="desktop-nav">
          <ul
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              listStyle: 'none',
              margin: 0,
              padding: 0
            }}
          >
            {/* Primary links */}
            {primaryLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    className="nav-link-item"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.38rem 0.65rem',
                      fontSize: '0.84rem',
                      fontWeight: isActive ? 700 : 500,
                      color: isActive ? 'var(--primary-600)' : 'var(--text-main)',
                      backgroundColor: isActive
                        ? 'var(--primary-50)'
                        : link.highlight
                        ? 'rgba(14, 165, 233, 0.1)'
                        : 'transparent',
                      borderRadius: 'var(--radius-md)',
                      textDecoration: 'none',
                      transition: 'var(--transition)',
                      whiteSpace: 'nowrap',
                      border: link.highlight ? '1px dashed rgba(14, 165, 233, 0.35)' : '1px solid transparent'
                    }}
                  >
                    {link.highlight && <Sparkles size={13} color="var(--primary-600)" />}
                    {link.label}
                  </Link>
                </li>
              );
            })}

            {/* Wide Screen Full Secondary Links (visible on >= 1400px) */}
            <div className="wide-nav-links" style={{ display: 'contents' }}>
              {secondaryLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <li key={link.path}>
                    <Link
                      to={link.path}
                      className="nav-link-item"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.38rem 0.65rem',
                        fontSize: '0.84rem',
                        fontWeight: isActive ? 700 : 500,
                        color: isActive ? 'var(--primary-600)' : 'var(--text-main)',
                        backgroundColor: isActive ? 'var(--primary-50)' : 'transparent',
                        borderRadius: 'var(--radius-md)',
                        textDecoration: 'none',
                        transition: 'var(--transition)',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </div>

            {/* "More" Dropdown Menu for Standard Laptops (1024px to 1399px) */}
            <li className="laptop-more-dropdown" ref={moreDropdownRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setMoreDropdownOpen(prev => !prev)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  padding: '0.38rem 0.65rem',
                  fontSize: '0.84rem',
                  fontWeight: isSecondaryActive ? 700 : 500,
                  color: isSecondaryActive ? 'var(--primary-600)' : 'var(--text-main)',
                  backgroundColor: isSecondaryActive ? 'var(--primary-50)' : 'transparent',
                  border: '1px solid transparent',
                  borderRadius: 'var(--radius-md)',
                  cursor: 'pointer',
                  transition: 'var(--transition)'
                }}
              >
                <span>More</span>
                <ChevronDown size={14} style={{ transform: moreDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.15s ease' }} />
              </button>

              {moreDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 6px)',
                    left: 0,
                    minWidth: '180px',
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: 'var(--shadow-xl)',
                    padding: '0.4rem',
                    zIndex: 2000,
                    animation: 'dropdownFade 0.15s ease'
                  }}
                >
                  {secondaryLinks.map((link) => {
                    const Icon = link.icon;
                    const isActive = location.pathname === link.path;
                    return (
                      <Link
                        key={link.path}
                        to={link.path}
                        onClick={() => setMoreDropdownOpen(false)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.55rem',
                          padding: '0.5rem 0.75rem',
                          borderRadius: 'var(--radius-md)',
                          fontSize: '0.835rem',
                          fontWeight: isActive ? 700 : 500,
                          color: isActive ? 'var(--primary-600)' : 'var(--text-main)',
                          backgroundColor: isActive ? 'var(--primary-50)' : 'transparent',
                          textDecoration: 'none',
                          transition: 'var(--transition)'
                        }}
                        onMouseEnter={(e) => {
                          if (!isActive) e.currentTarget.style.backgroundColor = 'var(--bg-subtle)';
                        }}
                        onMouseLeave={(e) => {
                          if (!isActive) e.currentTarget.style.backgroundColor = 'transparent';
                        }}
                      >
                        <Icon size={15} color="var(--primary-600)" />
                        <span>{link.label}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </li>
          </ul>
        </nav>

        {/* Right side controls: Periodic Table, Theme Toggle, Auth / Profile */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0 }}>
          {/* Periodic Table Quick Action */}
          <button
            onClick={() => setPeriodicTableOpen(true)}
            aria-label="118-Element Periodic Table"
            title="Interactive 118-Element Periodic Table"
            className="periodic-quick-btn"
            style={{
              background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.12), rgba(6, 182, 212, 0.18))',
              border: '1px solid rgba(2, 132, 199, 0.35)',
              color: 'var(--primary-600)',
              height: '36px',
              padding: '0 0.75rem',
              borderRadius: 'var(--radius-lg)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.8rem',
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'var(--transition)',
              whiteSpace: 'nowrap'
            }}
          >
            <Atom size={16} color="var(--primary-600)" />
            <span className="periodic-btn-text">Periodic Table</span>
          </button>

          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            aria-label="Toggle dark/light mode"
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            style={{
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border-color)',
              color: 'var(--text-main)',
              width: '36px',
              height: '36px',
              borderRadius: 'var(--radius-lg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'var(--transition)',
              flexShrink: 0
            }}
          >
            {isDark ? <Sun size={17} color="#f59e0b" /> : <Moon size={17} color="#0284c7" />}
          </button>

          {/* User Auth Info / Dropdown */}
          {isAuthenticated && user ? (
            <div ref={userDropdownRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.3rem 0.65rem',
                  backgroundColor: 'var(--bg-subtle)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-full)',
                  cursor: 'pointer',
                  color: 'var(--text-main)',
                  height: '36px'
                }}
              >
                <div
                  style={{
                    width: '26px',
                    height: '26px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--primary-600)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    flexShrink: 0
                  }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="user-text-label" style={{ textAlign: 'left' }}>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      maxWidth: '90px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {user.name}
                  </div>
                  <span
                    className={`badge ${getRoleBadgeClass(user.role)}`}
                    style={{ fontSize: '0.6rem', padding: '0.05rem 0.35rem' }}
                  >
                    {user.role}
                  </span>
                </div>
                <ChevronDown size={13} color="var(--text-muted)" />
              </button>

              {userDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: 'calc(100% + 6px)',
                    width: '220px',
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-xl)',
                    boxShadow: 'var(--shadow-xl)',
                    padding: '0.5rem',
                    zIndex: 2000,
                    animation: 'dropdownFade 0.15s ease'
                  }}
                >
                  <div
                    style={{
                      padding: '0.65rem 0.75rem',
                      borderBottom: '1px solid var(--border-color)',
                      marginBottom: '0.35rem'
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-main)' }}>
                      {user.name}
                    </div>
                    <div
                      style={{
                        fontSize: '0.72rem',
                        color: 'var(--text-muted)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {user.email}
                    </div>
                    <span
                      className={`badge ${getRoleBadgeClass(user.role)}`}
                      style={{ marginTop: '0.35rem', fontSize: '0.65rem' }}
                    >
                      {user.role}
                    </span>
                  </div>

                  <Link
                    to={getDashboardRoute()}
                    onClick={() => setUserDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.55rem',
                      padding: '0.55rem 0.75rem',
                      fontSize: '0.835rem',
                      color: 'var(--text-main)',
                      textDecoration: 'none',
                      borderRadius: 'var(--radius-md)',
                      transition: 'var(--transition)'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-subtle)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <LayoutDashboard size={15} color="var(--primary-600)" />
                    My Dashboard
                  </Link>

                  <Link
                    to="/profile"
                    onClick={() => setUserDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.55rem',
                      padding: '0.55rem 0.75rem',
                      fontSize: '0.835rem',
                      color: 'var(--text-main)',
                      textDecoration: 'none',
                      borderRadius: 'var(--radius-md)',
                      transition: 'var(--transition)'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-subtle)')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <UserIcon size={15} color="var(--primary-600)" />
                    Profile & Settings
                  </Link>

                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.55rem',
                      padding: '0.55rem 0.75rem',
                      fontSize: '0.835rem',
                      color: '#ef4444',
                      border: 'none',
                      background: 'none',
                      cursor: 'pointer',
                      borderRadius: 'var(--radius-md)',
                      textAlign: 'left',
                      transition: 'var(--transition)'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#fee2e2')}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                  >
                    <LogOut size={15} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Link to="/login" className="btn btn-outline btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}

          {/* Mobile hamburger menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-toggle"
            aria-label="Toggle navigation menu"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-main)',
              cursor: 'pointer',
              padding: '0.3rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Drawer Menu */}
      {mobileMenuOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'var(--navbar-height, 62px)',
            left: 0,
            right: 0,
            backgroundColor: 'var(--bg-surface)',
            borderBottom: '1px solid var(--border-color)',
            boxShadow: 'var(--shadow-xl)',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.4rem',
            maxHeight: 'calc(100vh - 70px)',
            overflowY: 'auto'
          }}
        >
          {allNavLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              style={{
                padding: '0.6rem 0.9rem',
                borderRadius: 'var(--radius-md)',
                textDecoration: 'none',
                color: location.pathname === link.path ? 'var(--primary-600)' : 'var(--text-main)',
                backgroundColor: location.pathname === link.path ? 'var(--primary-50)' : 'transparent',
                fontWeight: 600,
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}
            >
              {link.label}
            </Link>
          ))}

          <button
            onClick={() => {
              setMobileMenuOpen(false);
              setPeriodicTableOpen(true);
            }}
            style={{
              padding: '0.65rem 0.9rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid rgba(2, 132, 199, 0.3)',
              backgroundColor: 'var(--primary-50)',
              color: 'var(--primary-700)',
              fontWeight: 700,
              fontSize: '0.9rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.6rem',
              cursor: 'pointer',
              textAlign: 'left',
              width: '100%',
              marginTop: '0.25rem'
            }}
          >
            <Atom size={18} color="var(--primary-600)" />
            118-Element Periodic Table
          </button>

          {isAuthenticated && (
            <Link
              to={getDashboardRoute()}
              onClick={() => setMobileMenuOpen(false)}
              style={{
                padding: '0.65rem 0.9rem',
                borderRadius: 'var(--radius-md)',
                textDecoration: 'none',
                color: 'var(--primary-700)',
                backgroundColor: 'var(--primary-100)',
                fontWeight: 700,
                fontSize: '0.9rem',
                marginTop: '0.4rem'
              }}
            >
              Go to Dashboard ({user?.role})
            </Link>
          )}
        </div>
      )}

      {/* 118-Element Interactive Periodic Table Modal */}
      <PeriodicTableModal
        isOpen={periodicTableOpen}
        onClose={() => setPeriodicTableOpen(false)}
      />

      <style>{`
        @keyframes dropdownFade {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* Default mobile view */
        .desktop-nav { display: none; }
        .mobile-toggle { display: flex; }
        .user-text-label { display: none; }
        .wide-nav-links { display: none !important; }
        .laptop-more-dropdown { display: inline-block; }

        /* Laptop breakpoint 1024px to 1399px (1366x768 screens) */
        @media (min-width: 1024px) {
          .desktop-nav { display: block; }
          .mobile-toggle { display: none !important; }
          .user-text-label { display: block; }
          .wide-nav-links { display: none !important; }
          .laptop-more-dropdown { display: inline-block !important; }
        }

        /* Wide Laptop & Desktop breakpoint >= 1400px (1440x900 & 1920x1080 screens) */
        @media (min-width: 1400px) {
          .wide-nav-links { display: contents !important; }
          .laptop-more-dropdown { display: none !important; }
        }

        /* Responsive Logo Subtitle */
        @media (max-width: 1199px) {
          .logo-subtitle { display: none !important; }
        }

        /* Responsive Periodic Table Button text */
        @media (max-width: 1150px) {
          .periodic-btn-text { display: none !important; }
          .periodic-quick-btn { padding: 0 0.5rem !important; }
        }
      `}</style>
    </header>
  );
};

export default Navbar;

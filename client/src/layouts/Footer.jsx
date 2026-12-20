import React from 'react';
import { Link } from 'react-router-dom';
import { FlaskConical, ShieldAlert, HeartHandshake, Sparkles } from 'lucide-react';

const Footer = () => {
  return (
    <footer
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderTop: '1px solid var(--border-color)',
        padding: 'clamp(2rem, 3vw, 3rem) 0 1.5rem',
        marginTop: 'auto',
        transition: 'var(--transition)'
      }}
    >
      <div className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 'clamp(1.25rem, 2.5vw, 2.5rem)', marginBottom: 'clamp(1.5rem, 2.5vw, 2.5rem)' }}>
          {/* Col 1: Brand & Academic Statement */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, var(--primary-600), var(--cyan-500))',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <FlaskConical size={20} color="#ffffff" />
              </div>
              <span style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>
                3D<span style={{ color: 'var(--primary-600)' }}>Chem</span>
              </span>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              A modern, interactive 3D Virtual Chemistry Laboratory platform designed for college students, researchers, and educators to simulate hands-on chemical experiments safely with 3DChem.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--primary-600)', fontWeight: 600 }}>
              <Sparkles size={14} /> 3DChem • MERN Stack & Three.js Academic Project
            </div>
          </div>

          {/* Col 2: Laboratory Modules */}
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-main)', marginBottom: '1rem' }}>
              Virtual Modules
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.875rem' }}>
              <li>
                <Link to="/virtual-lab" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Interactive 3D Workbench
                </Link>
              </li>
              <li>
                <Link to="/experiments" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Practical Experiments Library
                </Link>
              </li>
              <li>
                <Link to="/chemicals" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Chemical Inventory & SDS
                </Link>
              </li>
              <li>
                <Link to="/equipment" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Laboratory Apparatus 3D
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Academic Resources */}
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-main)', marginBottom: '1rem' }}>
              Learning & Evaluation
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.875rem' }}>
              <li>
                <Link to="/learning" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Demonstration Videos & Notes
                </Link>
              </li>
              <li>
                <Link to="/classroom" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Live Practical Classroom
                </Link>
              </li>
              <li>
                <Link to="/quizzes" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Quizzes & Assessments
                </Link>
              </li>
              <li>
                <Link to="/results" style={{ color: 'var(--text-muted)', textDecoration: 'none' }}>
                  Practical Reports & Scores
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Safety & Support */}
          <div>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-main)', marginBottom: '1rem' }}>
              Lab Safety & Compliance
            </h4>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '0.8rem' }}>
              Virtual simulations reinforce scientific theory and procedural mastery. Always adhere to real-world PPE and safety protocols in physical laboratories.
            </p>
            <Link to="/help" className="btn btn-secondary btn-sm" style={{ width: 'fit-content' }}>
              <ShieldAlert size={14} /> Safety & Protocols
            </Link>
          </div>
        </div>

        {/* Bottom Bar */}
        <div
          style={{
            borderTop: '1px solid var(--border-color)',
            paddingTop: '1.25rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            fontSize: '0.825rem',
            color: 'var(--text-muted)'
          }}
        >
          <div>
            © {new Date().getFullYear()} 3DChem — Virtual Chemistry Laboratory. Developed for College Academic Project Presentation.
          </div>
          <div style={{ display: 'flex', gap: '1.5rem' }}>
            <Link to="/help" style={{ color: 'inherit', textDecoration: 'none' }}>Help Desk</Link>
            <Link to="/help" style={{ color: 'inherit', textDecoration: 'none' }}>Emergency Protocols</Link>
            <Link to="/profile" style={{ color: 'inherit', textDecoration: 'none' }}>Settings</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

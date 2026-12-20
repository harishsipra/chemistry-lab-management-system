import React from 'react';
import { Link } from 'react-router-dom';
import { FlaskConical, ArrowLeft, Home, Sparkles } from 'lucide-react';

const NotFoundPage = () => {
  return (
    <div
      style={{
        minHeight: 'calc(100vh - var(--navbar-height, 62px))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(1rem, 2vw, 2rem)',
        background: 'radial-gradient(ellipse at center, var(--primary-50) 0%, var(--bg-main) 70%)',
        textAlign: 'center'
      }}
    >
      <div
        className="chem-card chem-glass"
        style={{
          width: '100%',
          maxWidth: '520px',
          padding: '3rem 2rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.25rem',
          boxShadow: 'var(--shadow-xl)'
        }}
      >
        {/* Animated Spilled Flask Visual */}
        <div
          style={{
            width: '90px',
            height: '90px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--rose-500), #e11d48)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(244, 63, 94, 0.35)',
            transform: 'rotate(-25deg)'
          }}
        >
          <FlaskConical size={48} color="#ffffff" />
        </div>

        <div>
          <span className="badge badge-red" style={{ marginBottom: '0.4rem' }}>Error 404 • Reaction Not Found</span>
          <h1 style={{ fontSize: '2.5rem', fontWeight: 900, color: 'var(--text-main)', lineHeight: 1.1 }}>
            Flask Empty!
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '0.5rem', lineHeight: 1.6 }}>
            The requested practical formula or laboratory page does not exist in our academic registry. It may have evaporated or been relocated.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>
          <Link to="/" className="btn btn-secondary">
            <Home size={16} /> Home Portal
          </Link>
          <Link to="/virtual-lab" className="btn btn-primary">
            <Sparkles size={16} /> Enter 3DChem Lab
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;

import React from 'react';
import { FlaskConical, Atom, Sparkles, ArrowRight, ShieldCheck, Radio } from 'lucide-react';

/**
 * Session-scoped welcome gate displayed on `/` before entering MainLayout.
 * Rendered outside ThemeProvider, AuthProvider, and Router in App.jsx.
 */
const EntranceScreen = ({ onEnter }) => {
  return (
    <main
      style={{
        minHeight: '100dvh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(1.5rem, 4vw, 3rem)',
        background: 'radial-gradient(circle at 20% 20%, #0c4a6e 0%, #0f172a 55%, #020617 100%)',
        color: '#f8fafc',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Subtle decorative laboratory grid glow */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'radial-gradient(rgba(56, 189, 248, 0.12) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
          pointerEvents: 'none'
        }}
      />

      <section
        aria-labelledby="entrance-heading"
        style={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: '640px',
          background: 'rgba(15, 23, 42, 0.82)',
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          borderRadius: '1.5rem',
          padding: 'clamp(1.75rem, 4vw, 3rem)',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.45), 0 0 40px rgba(14, 165, 233, 0.15)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '1.35rem'
        }}
      >
        <div
          style={{
            width: '72px',
            height: '72px',
            borderRadius: '1.25rem',
            background: 'linear-gradient(135deg, #0284c7, #06b6d4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 30px rgba(14, 165, 233, 0.4)'
          }}
        >
          <FlaskConical size={38} color="#ffffff" aria-hidden="true" />
        </div>

        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.45rem',
            padding: '0.35rem 0.9rem',
            borderRadius: '9999px',
            background: 'rgba(14, 165, 233, 0.15)',
            border: '1px solid rgba(56, 189, 248, 0.35)',
            color: '#7dd3fc',
            fontSize: '0.78rem',
            fontWeight: 700,
            letterSpacing: '0.04em',
            textTransform: 'uppercase'
          }}
        >
          <Sparkles size={14} aria-hidden="true" />
          3DChem Virtual Chemistry Laboratory
        </div>

        <h1
          id="entrance-heading"
          style={{
            fontSize: 'clamp(1.85rem, 4vw, 2.75rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.025em',
            color: '#ffffff'
          }}
        >
          Welcome to <span style={{ color: '#38bdf8' }}>3DChem</span> Lab
        </h1>

        <p
          style={{
            fontSize: '1rem',
            color: '#cbd5e1',
            lineHeight: 1.65,
            maxWidth: '500px'
          }}
        >
          Explore interactive 3D volumetric titrations, chemical reaction simulations,
          SDS safety sheets, live classroom sessions, and practical lab journals.
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '0.75rem',
            fontSize: '0.82rem',
            color: '#94a3b8'
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Atom size={15} color="#38bdf8" aria-hidden="true" /> Three.js 3D Apparatus
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <Radio size={15} color="#38bdf8" aria-hidden="true" /> Live Socket.IO Classrooms
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
            <ShieldCheck size={15} color="#38bdf8" aria-hidden="true" /> Zero Chemical Hazard
          </span>
        </div>

        <button
          type="button"
          onClick={onEnter}
          className="btn btn-primary btn-lg"
          style={{
            marginTop: '0.5rem',
            padding: '0.85rem 2rem',
            fontSize: '1.05rem',
            borderRadius: '0.9rem'
          }}
        >
          Enter Virtual Laboratory
          <ArrowRight size={19} aria-hidden="true" />
        </button>
      </section>
    </main>
  );
};

export default EntranceScreen;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FlaskConical,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Award,
  BookOpen,
  Atom,
  Video,
  Radio,
  CheckCircle2,
  Layers,
  Thermometer,
  Zap,
  Play
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import GoogleAuthButton from '../components/GoogleAuthButton';

const HomePage = () => {
  const { isAuthenticated, getDashboardRoute } = useAuth();
  const [stats, setStats] = useState({
    experiments: 10,
    chemicals: 15,
    equipment: 15,
    quizzes: 2
  });
  const [featuredExperiments, setFeaturedExperiments] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [expRes, chemRes, eqRes] = await Promise.all([
          api.get('/experiments?limit=3'),
          api.get('/chemicals?limit=1'),
          api.get('/equipment?limit=1')
        ]);
        if (expRes.data.success) {
          setFeaturedExperiments(expRes.data.data);
          setStats(prev => ({
            ...prev,
            experiments: expRes.data.total || 10,
            chemicals: chemRes.data.total || 15,
            equipment: eqRes.data.total || 15
          }));
        }
      } catch (err) {
        console.error('Failed to fetch home page data', err);
      }
    };
    fetchData();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(2rem, 3.5vw, 3.5rem)', paddingBottom: '3rem' }}>
      {/* Hero Section */}
      <section
        style={{
          background: 'linear-gradient(180deg, var(--primary-50) 0%, var(--bg-main) 100%)',
          padding: 'clamp(2.5rem, 4vw, 4rem) 0 2rem',
          borderBottom: '1px solid var(--border-color)',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 'clamp(1.5rem, 3vw, 3rem)', alignItems: 'center' }}>
            {/* Left Column: Headlines & Action buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  padding: '0.35rem 0.85rem',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'var(--primary-100)',
                  color: 'var(--primary-700)',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  width: 'fit-content'
                }}
              >
                <Sparkles size={15} /> 3DCHEM • MERN STACK & THREE.JS VIRTUAL LAB
              </div>

              <h1
                style={{
                  fontSize: 'clamp(1.85rem, 3.8vw, 3.2rem)',
                  fontWeight: 800,
                  color: 'var(--text-main)',
                  lineHeight: 1.15,
                  letterSpacing: '-0.03em'
                }}
              >
                Interactive <span style={{ color: 'var(--primary-600)' }}>3DChem</span> Virtual Laboratory
              </h1>

              <p style={{ fontSize: '1.025rem', color: 'var(--text-muted)', lineHeight: 1.6, maxWidth: '540px' }}>
                Conduct volumetric titrations, chemical reactions, pH measurements, and qualitative salt analyses in 3DChem's real-time 3D web laboratory with zero chemical hazard.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.25rem', alignItems: 'center' }}>
                <Link to="/virtual-lab" className="btn btn-primary btn-lg">
                  <FlaskConical size={18} />
                  Launch 3D Laboratory
                </Link>

                {isAuthenticated ? (
                  <Link to={getDashboardRoute()} className="btn btn-secondary btn-lg">
                    Go to My Dashboard
                    <ArrowRight size={17} />
                  </Link>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <GoogleAuthButton text="Sign in with Google" fullWidth={false} />
                    <Link to="/login" className="btn btn-secondary btn-lg">
                      Email Login
                      <ArrowRight size={17} />
                    </Link>
                  </div>
                )}
              </div>

              {/* Verified Features Pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.5rem', fontSize: '0.825rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} color="var(--emerald-500)" /> 3D Orbit & Drag Controls
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} color="var(--emerald-500)" /> Live Titration Curves
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <CheckCircle2 size={16} color="var(--emerald-500)" /> Socket.IO Classroom
                </div>
              </div>
            </div>

            {/* Right Column: Interactive 3D Lab Teaser Visual */}
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div
                className="chem-card chem-glass animate-float"
                style={{
                  width: '100%',
                  maxWidth: '460px',
                  padding: 'clamp(1.25rem, 2vw, 1.75rem)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.25rem',
                  boxShadow: 'var(--shadow-xl)',
                  border: '2px solid var(--primary-200)',
                  position: 'relative'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444' }} />
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f59e0b' }} />
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981' }} />
                  </div>
                  <span className="badge badge-blue">Virtual Workbench</span>
                </div>

                {/* Simulated apparatus graphic */}
                <div
                  style={{
                    height: '210px',
                    borderRadius: 'var(--radius-lg)',
                    background: 'radial-gradient(circle at 50% 60%, #1e293b 0%, #0f172a 100%)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                >
                  <FlaskConical size={76} color="#38bdf8" style={{ filter: 'drop-shadow(0 0 15px rgba(56, 189, 248, 0.6))' }} />
                  <div style={{ marginTop: '0.75rem', color: '#f8fafc', fontWeight: 600, fontSize: '0.9rem' }}>
                    0.100 M HCl + NaOH Titration
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#94a3b8' }}>
                    Current pH: 8.24 (Endpoint Pink)
                  </div>

                  {/* Reaction Pill Badge */}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      background: 'rgba(255,255,255,0.1)',
                      backdropFilter: 'blur(6px)',
                      padding: '0.25rem 0.75rem',
                      borderRadius: 'var(--radius-full)',
                      color: '#f43f5e',
                      fontSize: '0.72rem',
                      fontWeight: 700
                    }}
                  >
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#f43f5e', display: 'inline-block' }} />
                    Color Change Detected
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.65rem', textAlign: 'center' }}>
                  <div style={{ padding: '0.5rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Temperature</div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>25.0 °C</div>
                  </div>
                  <div style={{ padding: '0.5rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>pH Reading</div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--primary-600)' }}>8.24</div>
                  </div>
                  <div style={{ padding: '0.5rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Delivered</div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>24.6 mL</div>
                  </div>
                </div>

                <Link to="/virtual-lab" className="btn btn-primary" style={{ width: '100%' }}>
                  <Play size={16} /> Enter Full 3D Simulator
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Numerical Stats Ticker */}
      <section className="container">
        <div
          className="chem-card"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
            gap: '1.25rem',
            textAlign: 'center',
            padding: 'clamp(1.25rem, 2vw, 2rem) 1.5rem',
            background: 'linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-subtle) 100%)'
          }}
        >
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary-600)', lineHeight: 1 }}>
              {stats.experiments}+
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              Academic Practicals
            </div>
          </div>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--cyan-600)', lineHeight: 1 }}>
              {stats.chemicals}+
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              Reagents & SDS Sheets
            </div>
          </div>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--purple-600)', lineHeight: 1 }}>
              {stats.equipment}+
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              3D Lab Apparatus
            </div>
          </div>
          <div>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--emerald-500)', lineHeight: 1 }}>
              3
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', marginTop: '0.5rem' }}>
              User Roles (Student/Teacher/Admin)
            </div>
          </div>
        </div>
      </section>

      {/* Core Platform Modules */}
      <section className="container">
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <span className="badge badge-blue" style={{ marginBottom: '0.5rem' }}>System Capabilities</span>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)' }}>
            Complete 3DChem Curriculum
          </h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '600px', margin: '0.5rem auto 0' }}>
            Built strictly using the MERN stack with Three.js visualization to give college students a complete practical experience.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="chem-card chem-card-interactive">
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-lg)', background: 'var(--primary-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <FlaskConical size={24} color="var(--primary-600)" />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
              3D Virtual Laboratory
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              Manipulate beakers, burettes, Bunsen burners, and electronic balances on a virtual slate workbench with 360° camera orbit.
            </p>
            <Link to="/virtual-lab" style={{ color: 'var(--primary-600)', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' }}>
              Launch Lab Simulator <ArrowRight size={16} />
            </Link>
          </div>

          <div className="chem-card chem-card-interactive">
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-lg)', background: 'var(--primary-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Radio size={24} color="var(--cyan-600)" />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
              Live Practical Classroom
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              Teachers host scheduled lab practicals with shareable session codes, real-time Socket.IO chat, announcements, and feedback.
            </p>
            <Link to="/classroom" style={{ color: 'var(--cyan-600)', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' }}>
              Join Live Session <ArrowRight size={16} />
            </Link>
          </div>

          <div className="chem-card chem-card-interactive">
            <div style={{ width: '48px', height: '48px', borderRadius: 'var(--radius-lg)', background: 'var(--primary-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <Award size={24} color="var(--purple-600)" />
            </div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
              Quizzes & Practical Journal
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
              Take timed assessments evaluated securely on the backend. Write, draft, and submit formal practical reports for teacher grading.
            </p>
            <Link to="/results" style={{ color: 'var(--purple-600)', fontWeight: 700, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.9rem' }}>
              View Results & Journal <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Practicals Preview */}
      <section className="container">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="badge badge-green" style={{ marginBottom: '0.4rem' }}>Curriculum Highlights</span>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Featured Chemical Practicals
            </h2>
          </div>
          <Link to="/experiments" className="btn btn-outline">
            View All Practicals <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredExperiments.map((exp) => (
            <div key={exp._id} className="chem-card chem-card-interactive" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span className="badge badge-blue">{exp.category}</span>
                <span className="badge badge-purple">{exp.difficulty}</span>
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
                {exp.title}
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5, flex: 1, marginBottom: '1.25rem' }}>
                {exp.objective}
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                <Link to={`/experiments/${exp._id}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                  Instructions
                </Link>
                <Link to={`/virtual-lab?experiment=${exp._id}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                  Simulate in 3D
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Instant Academic Sign Up Section */}
      {!isAuthenticated && (
        <section className="container">
          <div
            className="chem-card chem-glass"
            style={{
              padding: '2.5rem 2rem',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: '1.25rem',
              border: '2px solid var(--primary-200)',
              background: 'linear-gradient(135deg, var(--bg-surface) 0%, var(--primary-50) 100%)'
            }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary-600)', fontWeight: 700, fontSize: '0.85rem' }}>
              <Sparkles size={16} /> INSTANT ACCESS FOR STUDENTS & INSTRUCTORS
            </div>
            <h2 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', maxWidth: '600px' }}>
              Start Performing 3D Virtual Chemistry Experiments Today
            </h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '540px', fontSize: '0.95rem', lineHeight: 1.6 }}>
              No laboratory fees, zero chemical hazards. Sign up instantly with your Google account or academic email for immediate access.
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>
              <GoogleAuthButton text="Sign up with Google" fullWidth={false} style={{ padding: '0.8rem 1.6rem', fontSize: '0.95rem' }} />
              <Link to="/register" className="btn btn-primary btn-lg">
                Create Student Account <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Safety & Compliance Callout */}
      <section className="container">
        <div
          className="chem-card"
          style={{
            background: 'linear-gradient(135deg, #0369a1 0%, #0284c7 100%)',
            color: '#ffffff',
            padding: '2.5rem',
            borderRadius: 'var(--radius-2xl)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            alignItems: 'center',
            textAlign: 'center'
          }}
        >
          <ShieldCheck size={48} color="#bae6fd" />
          <h2 style={{ fontSize: '1.85rem', fontWeight: 800, color: '#ffffff' }}>
            Academic Safety Standards & SDS Database
          </h2>
          <p style={{ maxWidth: '650px', fontSize: '1rem', color: '#e0f2fe', lineHeight: 1.6 }}>
            Every chemical in our inventory contains GHS hazard symbols, first-aid protocols, and storage requirements directly referenced from standard Safety Data Sheets.
          </p>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.5rem' }}>
            <Link to="/chemicals" className="btn btn-lg" style={{ backgroundColor: '#ffffff', color: '#0369a1', fontWeight: 700 }}>
              Search Chemical Inventory
            </Link>
            <Link to="/help" className="btn btn-lg btn-outline" style={{ color: '#ffffff', borderColor: 'rgba(255,255,255,0.4)' }}>
              Lab Safety Guidelines
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;

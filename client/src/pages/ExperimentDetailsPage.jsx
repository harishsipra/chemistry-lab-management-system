import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FlaskConical,
  Play,
  FileText,
  Clock,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  Atom,
  Wrench,
  BookOpen,
  Info
} from 'lucide-react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const ExperimentDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [experiment, setExperiment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExperiment = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/experiments/${id}`);
        if (res.data.success) {
          setExperiment(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load experiment details', err);
      } finally {
        setLoading(false);
      }
    };
    fetchExperiment();
  }, [id]);

  if (loading) return <LoadingSpinner text="Loading practical guidelines..." />;

  if (!experiment) {
    return (
      <div className="container" style={{ padding: '3rem 1rem', textAlign: 'center' }}>
        <h2>Experiment Not Found</h2>
        <Link to="/experiments" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          Back to Library
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: 'clamp(1.25rem, 2.5vw, 2.5rem) clamp(1rem, 2vw, 1.5rem)', background: 'var(--bg-main)' }}>
      <div className="container" style={{ maxWidth: '1050px', display: 'flex', flexDirection: 'column', gap: 'clamp(1.25rem, 2vw, 2rem)' }}>
        {/* Back Link */}
        <div>
          <Link to="/experiments" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary-600)', textDecoration: 'none', fontWeight: 600, fontSize: '0.9rem' }}>
            <ArrowLeft size={16} /> Back to Experiments Library
          </Link>
        </div>

        {/* Header Hero Card */}
        <div
          className="chem-card"
          style={{
            background: 'linear-gradient(135deg, var(--bg-surface) 0%, var(--bg-subtle) 100%)',
            padding: 'clamp(1.25rem, 2.5vw, 2.25rem)',
            border: '2px solid var(--primary-200)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span className="badge badge-blue">{experiment.category}</span>
            <span className="badge badge-purple">{experiment.difficulty}</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.825rem', color: 'var(--text-muted)' }}>
              <Clock size={14} /> Estimated Duration: {experiment.durationMinutes} mins
            </span>
          </div>

          <h1 style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2.1rem)', fontWeight: 800, color: 'var(--text-main)', lineHeight: 1.25 }}>
            {experiment.title}
          </h1>

          <p style={{ fontSize: '1.025rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
            {experiment.objective}
          </p>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            <Link to={`/virtual-lab?experiment=${experiment._id}`} className="btn btn-primary btn-lg">
              <Play size={18} /> Launch 3D Simulation
            </Link>
            <Link to="/results" className="btn btn-secondary btn-lg">
              <FileText size={18} /> Open Practical Journal
            </Link>
          </div>
        </div>

        {/* Scientific Theory */}
        <div className="chem-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <BookOpen size={22} color="var(--primary-600)" />
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Scientific Theory & Chemical Principles
            </h2>
          </div>
          <p style={{ fontSize: '0.95rem', color: 'var(--text-main)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
            {experiment.theory}
          </p>
        </div>

        {/* Required Apparatus & Chemicals Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.25rem' }}>
          {/* Apparatus */}
          <div className="chem-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <Wrench size={20} color="var(--cyan-600)" />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
                Required Apparatus
              </h3>
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {experiment.requiredApparatus?.map((app, idx) => (
                <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                  <CheckCircle2 size={16} color="var(--primary-600)" />
                  <span>{app}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Chemicals */}
          <div className="chem-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <Atom size={20} color="var(--purple-600)" />
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)' }}>
                Required Reagents & Solutions
              </h3>
            </div>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {experiment.requiredChemicals?.map((chem, idx) => (
                <li key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CheckCircle2 size={16} color="var(--emerald-500)" />
                    <strong>{chem.name}</strong>
                  </div>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{chem.amount}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Safety Precautions Warning Box */}
        <div
          className="chem-card"
          style={{
            backgroundColor: '#fffbeb',
            borderColor: '#fde68a',
            padding: '1.5rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#b45309', marginBottom: '0.75rem' }}>
            <ShieldAlert size={22} />
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Safety Precautions & PPE Rules</h3>
          </div>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {experiment.safetyPrecautions?.map((sec, idx) => (
              <li key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.885rem', color: '#92400e', lineHeight: 1.5 }}>
                <span style={{ fontWeight: 700 }}>•</span>
                <span>{sec}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Step-by-Step Instructions */}
        <div className="chem-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Step-by-Step Practical Procedure
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {experiment.steps?.map((step) => (
              <div
                key={step.stepNumber}
                style={{
                  display: 'flex',
                  gap: '1rem',
                  padding: '1rem',
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'var(--primary-600)',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.85rem',
                    flexShrink: 0
                  }}
                >
                  {step.stepNumber}
                </div>
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                    {step.title}
                  </h4>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                    {step.instruction}
                  </p>
                  {step.hint && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--primary-700)' }}>
                      <Info size={14} /> Tip: {step.hint}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Expected Observations & Conclusions */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '1.25rem' }}>
          <div className="chem-card">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.75rem' }}>
              Expected Observations
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              {experiment.expectedObservations}
            </p>
          </div>

          <div className="chem-card">
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.75rem' }}>
              Results & Scientific Conclusion
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
              {experiment.resultAndConclusion}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExperimentDetailsPage;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FlaskConical,
  Award,
  BookOpen,
  FileCheck2,
  Radio,
  ArrowRight,
  Clock,
  Sparkles,
  Play,
  Atom,
  Wrench,
  CheckCircle2,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [experiments, setExperiments] = useState([]);
  const [totalExperiments, setTotalExperiments] = useState(0);
  const [sessions, setSessions] = useState([]);
  const [myAttempts, setMyAttempts] = useState([]);
  const [myReports, setMyReports] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const results = await Promise.allSettled([
          api.get('/experiments?limit=6'),
          api.get('/classroom'),
          api.get('/quizzes/attempts/my'),
          api.get('/reports/my')
        ]);

        if (results[0].status === 'fulfilled' && results[0].value.data?.success) {
          setExperiments(results[0].value.data.data);
          setTotalExperiments(results[0].value.data.total || results[0].value.data.data.length);
        }
        if (results[1].status === 'fulfilled' && results[1].value.data?.success) {
          setSessions(results[1].value.data.data);
        }
        if (results[2].status === 'fulfilled' && results[2].value.data?.success) {
          setMyAttempts(results[2].value.data.data);
        }
        if (results[3].status === 'fulfilled' && results[3].value.data?.success) {
          setMyReports(results[3].value.data.data);
        }
      } catch (err) {
        console.error('Error fetching student dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return <LoadingSpinner text="Loading student academic dashboard..." />;
  }

  const completedReportsCount = myReports.filter(r => r.status === 'reviewed' || r.status === 'submitted').length;
  const avgQuizScore = myAttempts.length > 0
    ? Math.round(myAttempts.reduce((acc, curr) => acc + curr.percentage, 0) / myAttempts.length)
    : 0;

  return (
    <div style={{ padding: 'clamp(1rem, 2vw, 2rem)', display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%', boxSizing: 'border-box' }}>
      {/* Welcome Banner */}
      <div
        className="chem-card"
        style={{
          background: 'linear-gradient(135deg, var(--primary-600) 0%, var(--cyan-600) 100%)',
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
              Student Portal
            </span>
            <span style={{ fontSize: '0.85rem', color: '#e0f2fe' }}>
              Roll No: {user?.rollNo || 'CHM-2024-042'}
            </span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.4rem, 2.5vw, 1.85rem)', fontWeight: 800, color: '#ffffff', lineHeight: 1.2 }}>
            Welcome back, {user?.name}!
          </h1>
          <p style={{ fontSize: '0.925rem', color: '#e0f2fe', marginTop: '0.4rem', maxWidth: '600px' }}>
            {user?.department || 'Chemistry & Chemical Sciences'}. Your 3D Virtual Laboratory workbench is ready.
          </p>
        </div>

        <Link
          to="/virtual-lab"
          className="btn btn-lg"
          style={{
            backgroundColor: '#ffffff',
            color: 'var(--primary-700)',
            fontWeight: 700,
            boxShadow: '0 4px 14px rgba(0,0,0,0.15)'
          }}
        >
          <FlaskConical size={20} />
          Launch 3D Laboratory
        </Link>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid-auto-fit-cards">
        <div className="chem-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Practicals Completed</span>
            <BookOpen size={20} color="var(--primary-600)" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem' }}>
            {completedReportsCount}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--emerald-500)', fontWeight: 600, marginTop: '0.25rem' }}>
            Reports submitted or graded
          </div>
        </div>

        <div className="chem-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Available Experiments</span>
            <FlaskConical size={20} color="var(--cyan-600)" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem' }}>
            {totalExperiments || experiments.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--primary-600)', fontWeight: 600, marginTop: '0.25rem' }}>
            Ready for virtual execution
          </div>
        </div>

        <div className="chem-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Avg Assessment Score</span>
            <Award size={20} color="var(--purple-600)" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem' }}>
            {avgQuizScore}%
          </div>
          <div style={{ fontSize: '0.75rem', color: avgQuizScore >= 60 ? 'var(--emerald-500)' : 'var(--amber-500)', fontWeight: 600, marginTop: '0.25rem' }}>
            Across {myAttempts.length} quiz attempts
          </div>
        </div>

        <div className="chem-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Active Classrooms</span>
            <Radio size={20} color="var(--rose-500)" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem' }}>
            {sessions.filter(s => s.status === 'live').length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--rose-500)', fontWeight: 600, marginTop: '0.25rem' }}>
            Live teacher practicals
          </div>
        </div>
      </div>

      {/* Main Grid: Experiments & Live Classrooms */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '1.5rem', width: '100%' }}>
        {/* Left Column: Assigned & Available Experiments */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Assigned Chemistry Practicals
            </h2>
            <Link to="/experiments" style={{ fontSize: '0.875rem', color: 'var(--primary-600)', fontWeight: 600, textDecoration: 'none' }}>
              View All ({totalExperiments || experiments.length})
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {experiments.slice(0, 4).map((exp) => (
              <div
                key={exp._id}
                className="chem-card chem-card-interactive"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '1.2rem',
                  gap: '1rem'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: 'var(--radius-lg)',
                      background: 'var(--primary-100)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    <FlaskConical size={22} color="var(--primary-600)" />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '0.98rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.2rem' }}>
                      {exp.title}
                    </h3>
                    <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', fontSize: '0.75rem' }}>
                      <span className="badge badge-blue">{exp.category}</span>
                      <span style={{ color: 'var(--text-muted)' }}>⏱ {exp.durationMinutes} mins</span>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <Link to={`/experiments/${exp._id}`} className="btn btn-secondary btn-sm">
                    Details
                  </Link>
                  <Link to={`/virtual-lab?experiment=${exp._id}`} className="btn btn-primary btn-sm">
                    <Play size={14} /> Simulate
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Live Practical Classroom & Recent Activity */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Live Sessions Banner */}
          <div className="chem-card" style={{ border: '1px solid var(--primary-400)' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#ef4444', animation: 'pulse 1.5s infinite' }} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  Upcoming Practical Sessions
                </h3>
              </div>
              <Link to="/classroom" className="btn btn-outline btn-sm">
                Join by Code
              </Link>
            </div>

            {sessions.length === 0 ? (
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                No active live practical scheduled right now.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {sessions.slice(0, 2).map((s) => (
                  <div
                    key={s._id}
                    style={{
                      padding: '0.85rem',
                      background: 'var(--bg-subtle)',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--border-color)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                        {s.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Code: <strong style={{ color: 'var(--primary-600)' }}>{s.sessionCode}</strong> • Instructor: {s.teacherId?.name || 'Faculty'}
                      </div>
                    </div>
                    <Link to={`/classroom?code=${s.sessionCode}`} className="btn btn-primary btn-sm">
                      Enter
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Learning & Inventory Shortcuts */}
          <div className="chem-card">
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1rem' }}>
              Reference Quick Links
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <Link
                to="/chemicals"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.75rem',
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-md)',
                  textDecoration: 'none',
                  color: 'var(--text-main)',
                  fontSize: '0.85rem',
                  fontWeight: 600
                }}
              >
                <Atom size={18} color="var(--primary-600)" />
                Chemical SDS Database
              </Link>

              <Link
                to="/equipment"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.75rem',
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-md)',
                  textDecoration: 'none',
                  color: 'var(--text-main)',
                  fontSize: '0.85rem',
                  fontWeight: 600
                }}
              >
                <Wrench size={18} color="var(--cyan-600)" />
                3D Apparatus Library
              </Link>

              <Link
                to="/learning"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.75rem',
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-md)',
                  textDecoration: 'none',
                  color: 'var(--text-main)',
                  fontSize: '0.85rem',
                  fontWeight: 600
                }}
              >
                <Play size={18} color="var(--purple-600)" />
                Practical Demo Videos
              </Link>

              <Link
                to="/results"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.6rem',
                  padding: '0.75rem',
                  background: 'var(--bg-subtle)',
                  borderRadius: 'var(--radius-md)',
                  textDecoration: 'none',
                  color: 'var(--text-main)',
                  fontSize: '0.85rem',
                  fontWeight: 600
                }}
              >
                <FileCheck2 size={18} color="var(--emerald-500)" />
                My Practical Journal
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;

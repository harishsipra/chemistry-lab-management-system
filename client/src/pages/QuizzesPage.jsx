import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileCheck2,
  Clock,
  Award,
  CheckCircle2,
  XCircle,
  Play,
  RotateCcw,
  Sparkles,
  ArrowRight,
  Flame,
  Zap,
  Target,
  Shield,
  Search,
  BookOpen,
  Filter
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const QuizzesPage = () => {
  const { user, isTeacher, isAdmin } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [myAttempts, setMyAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [search, setSearch] = useState('');

  const difficultyLevels = [
    { label: 'All Quizzes', value: 'All', icon: BookOpen },
    { label: '🔥 Hard & Advanced', value: 'Hard', icon: Flame },
    { label: '⚡ Olympiad Level', value: 'Advanced', icon: Zap },
    { label: '🎯 Intermediate', value: 'Intermediate', icon: Target },
    { label: '🛡️ Beginner & Safety', value: 'Beginner', icon: Shield }
  ];

  useEffect(() => {
    const fetchQuizzesAndAttempts = async () => {
      try {
        setLoading(true);
        const quizRes = await api.get('/quizzes');
        if (quizRes.data.success) {
          setQuizzes(quizRes.data.data);
        }

        // Only fetch student attempts if authenticated
        if (user) {
          try {
            const attemptsRes = await api.get('/quizzes/attempts/my');
            if (attemptsRes.data.success) {
              setMyAttempts(attemptsRes.data.data);
            }
          } catch (attErr) {
            console.warn('Attempts fetch warning:', attErr.message);
          }
        }
      } catch (err) {
        console.error('Failed to fetch quizzes:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzesAndAttempts();
  }, [user]);

  const filteredQuizzes = quizzes.filter(q => {
    // Difficulty filter
    if (selectedDifficulty === 'Hard') {
      if (q.difficulty !== 'Hard' && q.difficulty !== 'Advanced' && q.difficulty !== 'Olympiad') return false;
    } else if (selectedDifficulty === 'Advanced') {
      if (q.difficulty !== 'Advanced' && q.difficulty !== 'Olympiad') return false;
    } else if (selectedDifficulty !== 'All') {
      if (q.difficulty !== selectedDifficulty) return false;
    }

    // Search filter
    if (search.trim()) {
      const s = search.toLowerCase();
      const matchTitle = q.title?.toLowerCase().includes(s);
      const matchDesc = q.description?.toLowerCase().includes(s);
      const matchCat = q.category?.toLowerCase().includes(s);
      const matchDiff = q.difficulty?.toLowerCase().includes(s);
      if (!matchTitle && !matchDesc && !matchCat && !matchDiff) return false;
    }

    return true;
  });

  const getDifficultyBadge = (diff) => {
    switch (diff) {
      case 'Advanced':
      case 'Olympiad':
        return (
          <span
            className="badge"
            style={{
              backgroundColor: 'rgba(168, 85, 247, 0.15)',
              color: '#a855f7',
              border: '1px solid rgba(168, 85, 247, 0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontWeight: 700
            }}
          >
            <Zap size={13} /> {diff || 'Advanced'}
          </span>
        );
      case 'Hard':
        return (
          <span
            className="badge"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              color: '#ef4444',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontWeight: 700
            }}
          >
            <Flame size={13} /> Hard Challenge
          </span>
        );
      case 'Intermediate':
        return (
          <span
            className="badge"
            style={{
              backgroundColor: 'rgba(2, 132, 199, 0.15)',
              color: '#0284c7',
              border: '1px solid rgba(2, 132, 199, 0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontWeight: 600
            }}
          >
            <Target size={13} /> Intermediate
          </span>
        );
      default:
        return (
          <span
            className="badge"
            style={{
              backgroundColor: 'rgba(34, 197, 94, 0.15)',
              color: '#22c55e',
              border: '1px solid rgba(34, 197, 94, 0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontWeight: 600
            }}
          >
            <Shield size={13} /> Beginner
          </span>
        );
    }
  };

  if (loading) return <LoadingSpinner text="Fetching academic quizzes & assessments..." />;

  const hardQuizzesCount = quizzes.filter(q => q.difficulty === 'Hard' || q.difficulty === 'Advanced').length;

  return (
    <div style={{ padding: 'clamp(1rem, 2vw, 2rem) 0', display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%', boxSizing: 'border-box' }}>
      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <span className="badge badge-purple">Evaluation & Assessments</span>
              <span className="badge badge-red" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <Flame size={12} /> {hardQuizzesCount} Hard Quizzes Added
              </span>
            </div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
              Chemistry Quizzes & Knowledge Checks
            </h1>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', maxWidth: '650px', marginTop: '0.25rem' }}>
              Collegiate-level assessments, stoichiometry calculations, redox thermodynamics, kinetics, and laboratory safety protocols scored on the backend.
            </p>
          </div>
        </div>

        {/* Hard Chemistry Spotlight Banner */}
        <div
          className="chem-card"
          style={{
            background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.08), rgba(168, 85, 247, 0.09))',
            border: '1px solid rgba(239, 68, 68, 0.25)',
            padding: '1.5rem',
            marginBottom: '1.75rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.25rem'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', minWidth: '280px', flex: 1 }}>
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: 'var(--radius-xl)',
                background: 'linear-gradient(135deg, #ef4444, #9333ea)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 16px rgba(239, 68, 68, 0.25)',
                flexShrink: 0
              }}
            >
              <Flame size={32} color="#ffffff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span className="badge badge-red">Advanced Chemistry Challenges</span>
                <span className="badge badge-purple">Collegiate Rigor</span>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Hard & Olympiad-Grade Chemistry Quizzes
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '0.35rem 0 0 0' }}>
                Challenge yourself with multi-step iron ore redox titrations, two-point Arrhenius activation energies, Henderson-Hasselbalch boundary failures, brown-ring coordination chemistry, and Beer-Lambert photometric error limits.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setSelectedDifficulty('Hard');
              setSearch('');
            }}
            className="btn btn-primary"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.25rem',
              fontWeight: 700,
              backgroundColor: '#ef4444',
              borderColor: '#dc2626'
            }}
          >
            <Flame size={18} />
            Filter Hard Quizzes ({hardQuizzesCount})
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div className="chem-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '1 1 280px' }}>
              <input
                type="text"
                placeholder="Search quizzes by title, topic, or difficulty level..."
                className="form-input"
                style={{ paddingLeft: '2.5rem' }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
            </div>
          </div>

          {/* Difficulty Filter Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
            {difficultyLevels.map((dl) => {
              const Icon = dl.icon;
              const isSelected = selectedDifficulty === dl.value;
              return (
                <button
                  key={dl.value}
                  onClick={() => setSelectedDifficulty(dl.value)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.45rem 0.95rem',
                    borderRadius: 'var(--radius-full)',
                    border: isSelected ? '1px solid var(--purple-600)' : '1px solid var(--border-color)',
                    backgroundColor: isSelected ? 'var(--purple-600)' : 'var(--bg-surface)',
                    color: isSelected ? '#ffffff' : 'var(--text-main)',
                    fontSize: '0.825rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'var(--transition)'
                  }}
                >
                  <Icon size={14} />
                  <span>{dl.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quizzes Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Available Assessments ({filteredQuizzes.length})
            </h2>
            {selectedDifficulty !== 'All' && (
              <button
                onClick={() => setSelectedDifficulty('All')}
                style={{ background: 'none', border: 'none', color: 'var(--primary-600)', fontSize: '0.85rem', cursor: 'pointer', fontWeight: 600 }}
              >
                Clear Filter (Showing {selectedDifficulty})
              </button>
            )}
          </div>

          {filteredQuizzes.length === 0 ? (
            <div className="chem-card" style={{ textAlign: 'center', padding: '3rem' }}>
              <FileCheck2 size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No quizzes matching criteria</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
                Try selecting "All Quizzes" or clearing your search query.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredQuizzes.map((quiz) => {
                const previousAttempt = myAttempts.find(a => (a.quizId?._id || a.quizId) === quiz._id);
                const qCount = quiz.questions?.length || 0;
                const totalPts = quiz.questions?.reduce((acc, q) => acc + (q.points || 1), 0) || qCount;

                return (
                  <div
                    key={quiz._id}
                    className="chem-card chem-card-interactive"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      borderLeft: (quiz.difficulty === 'Hard' || quiz.difficulty === 'Advanced')
                        ? '4px solid #ef4444'
                        : undefined
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                        <span className="badge badge-blue">{quiz.category}</span>
                        {getDifficultyBadge(quiz.difficulty)}
                      </div>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        <Clock size={14} /> {quiz.durationMinutes} min
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.4rem', lineHeight: 1.3 }}>
                      {quiz.title}
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5, flex: 1, marginBottom: '1.25rem' }}>
                      {quiz.description || 'Comprehensive evaluation covering chemical reactions, procedure steps, and apparatus handling.'}
                    </p>

                    {/* Metadata strip: question count and total marks */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.85rem' }}>
                      <span>📋 <strong>{qCount}</strong> Questions</span>
                      <span>⭐ <strong>{totalPts}</strong> Total Points</span>
                      <span>🎯 Pass: <strong>{quiz.passingScorePercent}%</strong></span>
                    </div>

                    {/* Previous attempt score if completed */}
                    {previousAttempt && (
                      <div style={{ padding: '0.6rem 0.85rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.825rem' }}>
                        <span>Your Last Score:</span>
                        <strong style={{ color: previousAttempt.passed ? 'var(--emerald-500)' : 'var(--amber-500)' }}>
                          {previousAttempt.percentage}% ({previousAttempt.score}/{previousAttempt.totalPoints} pts)
                        </strong>
                      </div>
                    )}

                    <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                      <Link
                        to={`/quizzes/${quiz._id}`}
                        className={`btn ${quiz.difficulty === 'Hard' || quiz.difficulty === 'Advanced' ? 'btn-primary' : 'btn-primary'}`}
                        style={{
                          flex: 1,
                          backgroundColor: (quiz.difficulty === 'Hard' || quiz.difficulty === 'Advanced') ? '#ef4444' : undefined,
                          borderColor: (quiz.difficulty === 'Hard' || quiz.difficulty === 'Advanced') ? '#dc2626' : undefined
                        }}
                      >
                        <Play size={16} /> {previousAttempt ? 'Retake Assessment' : 'Start Assessment'}
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Attempt History Section */}
        {myAttempts.length > 0 && (
          <div className="chem-card">
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1rem' }}>
              My Quiz Attempt History
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Quiz Title</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Attempt Date</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Score</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Percentage</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {myAttempts.map((att) => (
                    <tr key={att._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-main)' }}>
                        {att.quizId?.title || 'Chemistry Quiz'}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>
                        {new Date(att.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>
                        {att.score} / {att.totalPoints}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>
                        {att.percentage}%
                      </td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span className={`badge ${att.passed ? 'badge-green' : 'badge-red'}`}>
                          {att.passed ? 'PASSED' : 'NEEDS REVIEW'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizzesPage;

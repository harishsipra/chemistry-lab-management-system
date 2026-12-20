import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FileCheck2,
  Clock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Award,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import confetti from 'canvas-confetti';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const QuizTakingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({}); // { [questionIndex]: selectedOptionIndex }
  const [timeRemaining, setTimeRemaining] = useState(600); // 10 mins
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [resultData, setResultData] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Use refs to avoid stale closure in timer callback
  const answersRef = useRef(answers);
  const quizRef = useRef(quiz);
  const timeRef = useRef(timeRemaining);
  const isSubmittedRef = useRef(isSubmitted);

  useEffect(() => { answersRef.current = answers; }, [answers]);
  useEffect(() => { quizRef.current = quiz; }, [quiz]);
  useEffect(() => { timeRef.current = timeRemaining; }, [timeRemaining]);
  useEffect(() => { isSubmittedRef.current = isSubmitted; }, [isSubmitted]);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/quizzes/${id}`);
        if (res.data.success) {
          setQuiz(res.data.data);
          setTimeRemaining((res.data.data.durationMinutes || 10) * 60);
        }
      } catch (err) {
        console.error('Failed to load quiz:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [id]);

  const handleSelectOption = (qIdx, optIdx) => {
    if (isSubmitted) return;
    setAnswers({ ...answers, [qIdx]: optIdx });
  };

  const handleSubmitQuiz = useCallback(async (currentAnswers, currentQuiz, currentTimeRemaining) => {
    const hasExplicitAnswers =
      currentAnswers &&
      typeof currentAnswers === 'object' &&
      !currentAnswers.nativeEvent &&
      typeof currentAnswers.preventDefault !== 'function';
    const resolvedAnswers = hasExplicitAnswers ? currentAnswers : answersRef.current;
    const resolvedQuiz = currentQuiz !== undefined ? currentQuiz : quizRef.current;
    const resolvedTime = currentTimeRemaining !== undefined ? currentTimeRemaining : timeRef.current;

    if (!resolvedQuiz || isSubmittedRef.current) return;
    setSubmitError('');

    if (!user) {
      setSubmitError('Please sign in or register to submit your answers and record your evaluation.');
      return;
    }

    try {
      setSubmitting(true);
      setIsSubmitted(true); // prevent double-submit immediately
      const answerPayload = Object.keys(resolvedAnswers).map(key => ({
        questionIndex: Number(key),
        selectedOptionIndex: resolvedAnswers[key]
      }));

      const res = await api.post(`/quizzes/${id}/submit`, {
        answers: answerPayload,
        timeSpentSeconds: ((resolvedQuiz?.durationMinutes || 10) * 60) - resolvedTime
      });

      if (res.data.success) {
        setResultData(res.data.data);
        if (res.data.data.passed) {
          confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
        }
      }
    } catch (err) {
      console.error('Quiz submission error:', err);
      setIsSubmitted(false); // allow retry on error
      setSubmitError(err.response?.data?.message || 'Failed to submit quiz attempt. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }, [id, user]);

  // Countdown timer — uses refs to avoid stale closure when time expires and auto-submits
  useEffect(() => {
    if (!quiz || isSubmitted || timeRemaining <= 0) return;
    const interval = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          // Auto-submit when time is up using ref values to avoid stale closure
          handleSubmitQuiz(answersRef.current, quizRef.current, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [quiz, isSubmitted, handleSubmitQuiz]);

  if (loading) return <LoadingSpinner text="Preparing quiz assessment..." />;

  if (!quiz) {
    return (
      <div style={{ padding: '3rem 1.5rem', background: 'var(--bg-main)', minHeight: 'calc(100vh - var(--navbar-height, 62px))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="chem-card" style={{ maxWidth: '520px', width: '100%', textAlign: 'center', padding: '2.25rem' }}>
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem' }}>
            Assessment Not Found
          </h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
            {submitError || 'This chemistry quiz could not be loaded or may have been removed.'}
          </p>
          <Link to="/quizzes" className="btn btn-primary">
            <ArrowLeft size={16} /> Back to All Quizzes
          </Link>
        </div>
      </div>
    );
  }

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div style={{ padding: 'clamp(1rem, 2.5vw, 2.5rem) clamp(1rem, 2vw, 1.5rem)', background: 'var(--bg-main)', minHeight: 'calc(100vh - var(--navbar-height, 62px))' }}>
      <div className="container" style={{ maxWidth: '900px', display: 'flex', flexDirection: 'column', gap: 'clamp(1rem, 2vw, 1.75rem)' }}>
        {/* Header Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
          <Link to="/quizzes" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--primary-600)', textDecoration: 'none', fontWeight: 600 }}>
            <ArrowLeft size={16} /> Exit Assessment
          </Link>

          {!isSubmitted && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.45rem 0.95rem',
                borderRadius: 'var(--radius-full)',
                backgroundColor: timeRemaining < 120 ? '#fee2e2' : 'var(--primary-100)',
                color: timeRemaining < 120 ? '#b91c1c' : 'var(--primary-700)',
                fontWeight: 700,
                fontSize: '0.9rem'
              }}
            >
              <Clock size={16} />
              <span>Time Left: {formatTimer(timeRemaining)}</span>
            </div>
          )}
        </div>

        {/* Quiz Info Title */}
        <div className="chem-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
            <span className="badge badge-blue">{quiz.category}</span>
            {quiz.difficulty && (
              <span
                className="badge"
                style={{
                  backgroundColor: (quiz.difficulty === 'Hard' || quiz.difficulty === 'Advanced')
                    ? 'rgba(239, 68, 68, 0.15)'
                    : 'rgba(2, 132, 199, 0.15)',
                  color: (quiz.difficulty === 'Hard' || quiz.difficulty === 'Advanced') ? '#ef4444' : '#0284c7',
                  border: (quiz.difficulty === 'Hard' || quiz.difficulty === 'Advanced')
                    ? '1px solid rgba(239, 68, 68, 0.3)'
                    : '1px solid rgba(2, 132, 199, 0.3)',
                  fontWeight: 700
                }}
              >
                {quiz.difficulty} Level
              </span>
            )}
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Passing Threshold: {quiz.passingScorePercent}% • {quiz.questions?.length || 0} Questions
            </span>
          </div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.2rem' }}>
            {quiz.title}
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            {quiz.description}
          </p>
        </div>

        {!user && !isSubmitted && (
          <div style={{ padding: '0.9rem 1.25rem', backgroundColor: 'var(--primary-50)', border: '1px solid var(--primary-200)', borderRadius: 'var(--radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div style={{ fontSize: '0.875rem', color: 'var(--primary-700)', fontWeight: 600 }}>
              💡 Guest Session: Log in so your assessment scores and explanations are saved to your student journal.
            </div>
            <Link to="/login" className="btn btn-primary btn-sm">
              Log In
            </Link>
          </div>
        )}

        {/* Evaluated Score Results Banner if Submitted */}
        {isSubmitted && resultData && (
          <div
            className="chem-card"
            style={{
              background: resultData.passed ? '#f0fdf4' : '#fffbeb',
              borderColor: resultData.passed ? '#bbf7d0' : '#fde68a',
              padding: '2rem',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.75rem'
            }}
          >
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: resultData.passed ? '#dcfce7' : '#fef3c7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Award size={32} color={resultData.passed ? '#15803d' : '#b45309'} />
            </div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: resultData.passed ? '#15803d' : '#92400e' }}>
              {resultData.passed ? 'Assessment Passed!' : 'Needs Review'}
            </h2>
            <div style={{ fontSize: '2.5rem', fontWeight: 800, color: '#0f172a', lineHeight: 1 }}>
              {resultData.percentage}%
            </div>
            <p style={{ fontSize: '0.9rem', color: '#475569' }}>
              You scored <strong>{resultData.score} out of {resultData.totalPoints} points</strong>.
            </p>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
              <Link to="/results" className="btn btn-primary">
                View My Gradebook & Journal
              </Link>
              <Link to="/quizzes" className="btn btn-secondary">
                Back to All Quizzes
              </Link>
            </div>
          </div>
        )}

        {/* Questions List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {(quiz.questions || []).map((q, qIndex) => {
            const evaluated = resultData?.evaluatedAnswers?.find(e => e.questionIndex === qIndex);

            return (
              <div
                key={qIndex}
                className="chem-card"
                style={{
                  border: evaluated
                    ? evaluated.isCorrect
                      ? '2px solid #22c55e'
                      : '2px solid #ef4444'
                    : '1px solid var(--border-color)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem', gap: '1rem' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    Question {qIndex + 1} ({q.points || 1} {(q.points || 1) === 1 ? 'pt' : 'pts'}): {q.questionText}
                  </h3>
                  {evaluated && (
                    <span className={`badge ${evaluated.isCorrect ? 'badge-green' : 'badge-red'}`}>
                      {evaluated.isCorrect ? `Correct (+${q.points || 1} pts)` : 'Incorrect'}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {q.options?.map((opt, optIndex) => {
                    const isSelected = answers[qIndex] === optIndex;
                    const isCorrectAnswer = evaluated && evaluated.correctOptionIndex === optIndex;

                    return (
                      <div
                        key={optIndex}
                        onClick={() => handleSelectOption(qIndex, optIndex)}
                        style={{
                          padding: '0.75rem 1rem',
                          borderRadius: 'var(--radius-lg)',
                          border: isCorrectAnswer
                            ? '2px solid #22c55e'
                            : isSelected
                            ? '2px solid var(--primary-600)'
                            : '1px solid var(--border-color)',
                          backgroundColor: isCorrectAnswer
                            ? '#f0fdf4'
                            : isSelected
                            ? 'var(--primary-100)'
                            : 'var(--bg-surface)',
                          color: isCorrectAnswer ? '#14532d' : 'var(--text-main)',
                          fontSize: '0.9rem',
                          fontWeight: isSelected || isCorrectAnswer ? 600 : 400,
                          cursor: isSubmitted ? 'default' : 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                          transition: 'var(--transition)'
                        }}
                      >
                        <div
                          style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '50%',
                            border: isSelected ? '6px solid var(--primary-600)' : '2px solid var(--border-color)',
                            backgroundColor: '#ffffff'
                          }}
                        />
                        <span>{opt}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Explanation Box on submission */}
                {evaluated && evaluated.explanation && (
                  <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)', fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                    <strong style={{ color: 'var(--text-main)' }}>Scientific Explanation:</strong> {evaluated.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Submit Error Display */}
        {submitError && (
          <div style={{ padding: '0.85rem 1.25rem', backgroundColor: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 'var(--radius-lg)', color: '#b91c1c', fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
            <span>{submitError}</span>
            {!user && (
              <Link to="/login" className="btn btn-primary btn-sm">
                Log In to Submit
              </Link>
            )}
          </div>
        )}

        {/* Submit Button */}
        {!isSubmitted && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => handleSubmitQuiz()}
              className="btn btn-primary btn-lg"
              disabled={submitting}
            >
              {submitting ? 'Submitting & Evaluating...' : 'Submit Assessment'}
              <ArrowRight size={18} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizTakingPage;

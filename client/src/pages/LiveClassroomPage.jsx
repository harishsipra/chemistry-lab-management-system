import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import {
  Radio,
  Send,
  Users,
  MessageSquare,
  Play,
  Share2,
  CheckCircle,
  Clock,
  Sparkles,
  HelpCircle,
  FlaskConical,
  BellRing
} from 'lucide-react';
import api from '../services/api';
import { isDemoMode } from '../services/demoAdapter';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

const LiveClassroomPage = () => {
  const { user, isTeacher, isAdmin } = useAuth();
  const canBroadcast = isTeacher || isAdmin;
  const uid = user?._id || user?.id;
  const [searchParams] = useSearchParams();
  const codeParam = searchParams.get('code');

  const [sessionCodeInput, setSessionCodeInput] = useState(codeParam || '');
  const [activeSession, setActiveSession] = useState(null);
  const [availableSessions, setAvailableSessions] = useState([]);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [announcements, setAnnouncements] = useState([]);
  const [announcementInput, setAnnouncementInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isCompact, setIsCompact] = useState(typeof window !== 'undefined' ? window.innerWidth <= 900 : false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [sendingMsg, setSendingMsg] = useState(false);
  const [toastMsg, setToastMsg] = useState({ type: 'info', text: '' });

  const socketRef = useRef(null);
  const chatBottomRef = useRef(null);
  const prevMsgCountRef = useRef(0);

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth <= 900);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (!user) return;
    api.get('/classroom')
      .then((res) => {
        if (res.data?.success) setAvailableSessions(res.data.data || []);
      })
      .catch(() => {});
  }, [user]);

  // Initialize socket connection (with automatic REST fallback when serverless / Socket.IO unavailable)
  useEffect(() => {
    if (isDemoMode()) {
      setSocketConnected(false);
      return undefined;
    }
    const configuredApi = import.meta.env.VITE_API_URL?.replace(/\/+$/, '').replace(/\/api$/, '');
    const socketUrl =
      configuredApi ||
      (typeof window !== 'undefined'
        ? window.location.port === '5173'
          ? `http://${window.location.hostname}:5000`
          : window.location.origin
        : 'http://localhost:5000');
    const socket = io(socketUrl, {
      autoConnect: true,
      reconnectionAttempts: 2,
      timeout: 4000
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setSocketConnected(true);
    });

    socket.on('disconnect', () => {
      setSocketConnected(false);
    });

    socket.on('connect_error', () => {
      setSocketConnected(false);
    });

    socket.on('new_message', (msg) => {
      setMessages((prev) => {
        if (msg?._id && prev.some((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    });

    socket.on('new_announcement', (ann) => {
      setAnnouncements((prev) => [ann, ...prev]);
    });

    socket.on('message_error', (err) => {
      if (err?.message) {
        setToastMsg({ type: 'error', text: err.message });
      }
    });

    socket.on('user_joined', (data) => {
      setMessages((prev) => [
        ...prev,
        {
          _id: `sys_${Date.now()}`,
          senderName: 'System Room',
          senderRole: 'admin',
          message: data.message,
          type: 'system',
          createdAt: new Date().toISOString()
        }
      ]);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Auto-scroll chat only when new messages are appended
  useEffect(() => {
    if (messages.length > prevMsgCountRef.current) {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    prevMsgCountRef.current = messages.length;
  }, [messages]);

  // Poll REST classroom state when Socket.IO is unavailable (e.g., Vercel serverless deployments)
  useEffect(() => {
    if (!activeSession?.sessionCode || socketConnected) return;
    const code = activeSession.sessionCode;

    const syncClassroom = async () => {
      try {
        const [msgRes, sessRes] = await Promise.all([
          api.get(`/classroom/${code}/messages`),
          api.get(`/classroom/${code}`)
        ]);
        if (msgRes.data?.success && Array.isArray(msgRes.data.data)) {
          setMessages((prev) => {
            const systemMsgs = prev.filter((m) => m.type === 'system');
            const serverMsgs = msgRes.data.data;
            if (systemMsgs.length === 0) return serverMsgs;
            return [...serverMsgs, ...systemMsgs.filter((sm) => !serverMsgs.some((m) => m._id === sm._id))];
          });
        }
        if (sessRes.data?.success && sessRes.data.data) {
          setActiveSession(sessRes.data.data);
          setAnnouncements([...(sessRes.data.data.announcements || [])].reverse());
        }
      } catch (_) {
        // Silent background sync retry on next interval
      }
    };

    const interval = setInterval(syncClassroom, 4000);
    return () => clearInterval(interval);
  }, [activeSession?.sessionCode, socketConnected]);

  // If code in query, auto load session
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (codeParam) {
      handleJoinSession(codeParam);
    }
  }, [codeParam]);

  const handleJoinSession = async (codeToJoin) => {
    const code = (codeToJoin || sessionCodeInput).trim().toUpperCase();
    if (!code) return;

    if (!user) {
      setToastMsg({ type: 'info', text: 'Please sign in to join live laboratory classroom sessions.' });
      return;
    }

    try {
      setLoading(true);
      const res = await api.get(`/classroom/${code}`);
      if (res.data.success) {
        setActiveSession(res.data.data);
        setAnnouncements([...(res.data.data.announcements || [])].reverse());

        // Join via API
        await api.post(`/classroom/${code}/join`);

        // Join socket room if Socket.IO is active
        if (socketRef.current?.connected) {
          socketRef.current.emit('join_classroom', {
            sessionCode: code,
            user: { id: uid, name: user?.name, role: user?.role }
          });
        }

        // Fetch past messages
        const msgRes = await api.get(`/classroom/${code}/messages`);
        if (msgRes.data.success) {
          setMessages(msgRes.data.data);
        }

        setToastMsg({ type: 'success', text: `Connected to session ${code}!` });
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'Failed to join session. Check code.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const cleanText = chatInput.trim();
    if (!cleanText || !activeSession || sendingMsg) return;

    const msgPayload = {
      sessionCode: activeSession.sessionCode,
      senderId: uid,
      senderName: user?.name,
      senderRole: user?.role,
      message: cleanText,
      type: 'chat'
    };

    if (socketRef.current?.connected) {
      socketRef.current.emit('send_message', msgPayload);
      setChatInput('');
      return;
    }

    // REST fallback for serverless environments (e.g. Vercel)
    try {
      setSendingMsg(true);
      const res = await api.post(`/classroom/${activeSession.sessionCode}/messages`, {
        text: cleanText,
        type: 'chat'
      });
      if (res.data?.success && res.data.data) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === res.data.data._id)) return prev;
          return [...prev, res.data.data];
        });
        setChatInput('');
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'Failed to send classroom message.' });
    } finally {
      setSendingMsg(false);
    }
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    const cleanText = announcementInput.trim();
    if (!cleanText || !activeSession) return;

    try {
      const res = await api.post(`/classroom/${activeSession.sessionCode}/announcements`, {
        text: cleanText
      });

      if (socketRef.current?.connected) {
        socketRef.current.emit('send_announcement', {
          sessionCode: activeSession.sessionCode,
          announcement: cleanText
        });
      } else if (res.data?.success) {
        setAnnouncements([...(res.data.data || [])].reverse());
      }

      setAnnouncementInput('');
      setToastMsg({ type: 'success', text: 'Instructor announcement broadcasted!' });
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'Failed to post announcement' });
    }
  };

  return (
    <div
      style={{
        padding: 'clamp(0.75rem, 1.5vw, 1.25rem)',
        paddingBottom: isCompact ? '5.5rem' : 'clamp(0.75rem, 1.5vw, 1.25rem)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        height: isCompact ? 'auto' : 'calc(100vh - var(--navbar-height, 62px))',
        minHeight: 'calc(100vh - var(--navbar-height, 62px))',
        overflow: isCompact ? 'visible' : 'hidden',
        boxSizing: 'border-box'
      }}
    >
      <div className="container-fluid" style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, padding: 0 }}>
        {/* Top Header & Session Code Form */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem', flexShrink: 0 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span className="badge badge-red">
                <Radio size={14} /> LIVE PRACTICAL LAB
              </span>
              {activeSession && (
                <span className="badge badge-blue">
                  Code: {activeSession.sessionCode}
                </span>
              )}
            </div>
            <h1 style={{ fontSize: 'clamp(1.25rem, 2vw, 1.75rem)', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.15rem' }}>
              {activeSession ? activeSession.title : 'Live Practical Classroom'}
            </h1>
          </div>

          {/* Join Session Input if not joined or switching */}
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <input
              type="text"
              placeholder="Enter 6-char code (e.g. CHEM01)"
              className="form-input"
              style={{ width: 'clamp(160px, 15vw, 220px)', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em', padding: '0.45rem 0.75rem' }}
              value={sessionCodeInput}
              onChange={(e) => setSessionCodeInput(e.target.value)}
            />
            <button
              onClick={() => handleJoinSession(sessionCodeInput)}
              className="btn btn-primary btn-sm"
              disabled={loading}
              style={{ padding: '0.45rem 0.95rem' }}
            >
              {loading ? 'Joining...' : 'Connect'}
            </button>
          </div>
        </div>

        {toastMsg.text && (
          <Toast type={toastMsg.type} message={toastMsg.text} onClose={() => setToastMsg({ type: 'info', text: '' })} />
        )}

        {/* Main Classroom Split Screen */}
        {!activeSession ? (
          <div
            className="chem-card"
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '2rem 1.5rem',
              overflowY: 'auto'
            }}
          >
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'var(--primary-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1rem' }}>
              <Radio size={28} color="var(--primary-600)" />
            </div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)' }}>
              Join a Live Laboratory Classroom
            </h2>
            <p style={{ color: 'var(--text-muted)', maxWidth: '520px', margin: '0.5rem auto 1.25rem', lineHeight: 1.6, fontSize: '0.9rem' }}>
              Enter the 6-character session code shared by your chemistry professor to access real-time instructions, live Q&A chat, and synchronous 3D practical simulations.
            </p>
            {user ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', width: '100%', maxWidth: '680px' }}>
                <button onClick={() => handleJoinSession('CHEM01')} className="btn btn-secondary">
                  Try Demo Session (Code: CHEM01)
                </button>
                {availableSessions.length > 0 && (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem', width: '100%', marginTop: '0.5rem' }}>
                    {availableSessions.slice(0, 4).map((sess) => (
                      <button
                        key={sess._id}
                        type="button"
                        onClick={() => handleJoinSession(sess.sessionCode)}
                        style={{
                          textAlign: 'left',
                          padding: '0.85rem 1rem',
                          borderRadius: 'var(--radius-lg)',
                          border: '1px solid var(--border-color)',
                          background: 'var(--bg-subtle)',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '0.35rem'
                        }}
                      >
                        <span className="badge badge-blue" style={{ width: 'fit-content', fontFamily: 'var(--font-mono)' }}>
                          {sess.sessionCode}
                        </span>
                        <span style={{ fontWeight: 700, color: 'var(--text-main)', fontSize: '0.9rem' }}>{sess.title}</span>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          Host: {sess.teacherId?.name || 'Faculty'}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                <Link to="/login" className="btn btn-primary">
                  Sign In to Join
                </Link>
                <Link to="/register" className="btn btn-outline">
                  Register
                </Link>
              </div>
            )}
          </div>
        ) : (
          <div
            style={{
              flex: isCompact ? 'none' : '1 1 0%',
              minHeight: 0,
              display: 'grid',
              gridTemplateColumns: isCompact ? '1fr' : 'minmax(0, 1fr) clamp(280px, 28vw, 380px)',
              gap: '1rem',
              height: isCompact ? 'auto' : '100%',
              overflow: isCompact ? 'visible' : 'hidden'
            }}
          >
            {/* Left Column: Instructions & 3D Lab Launch */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', overflowY: 'auto' }}>
              {/* Session Overview Card */}
              <div className="chem-card" style={{ padding: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                  <div>
                    <span className="badge badge-green">Instructor Active</span>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.3rem' }}>
                      {activeSession.title}
                    </h2>
                    <div style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                      Conducted by: <strong>{activeSession.teacherId?.name || 'Faculty'}</strong> • {activeSession.participants?.length || 1} Attending
                    </div>
                  </div>

                  {activeSession.experimentId && (
                    <Link
                      to={`/virtual-lab?experiment=${activeSession.experimentId._id || activeSession.experimentId}`}
                      className="btn btn-primary btn-sm"
                    >
                      <Play size={14} /> Open Assigned 3D Lab
                    </Link>
                  )}
                </div>

                <div style={{ padding: '0.9rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-color)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                  <strong>Instructor Instructions:</strong>
                  <p style={{ color: 'var(--text-main)', marginTop: '0.3rem', whiteSpace: 'pre-wrap' }}>
                    {activeSession.instructions || 'Follow the step-by-step practical guidelines in your 3D lab interface.'}
                  </p>
                </div>
              </div>

              {/* Announcements Feed */}
              <div className="chem-card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <BellRing size={18} color="var(--amber-500)" />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    Classroom Announcements
                  </h3>
                </div>

                {/* If instructor or admin, allow posting announcement */}
                {canBroadcast && (
                  <form onSubmit={handlePostAnnouncement} style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Post high-priority note to students..."
                      value={announcementInput}
                      onChange={(e) => setAnnouncementInput(e.target.value)}
                    />
                    <button type="submit" className="btn btn-secondary btn-sm">Broadcast</button>
                  </form>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '180px', overflowY: 'auto' }}>
                  {announcements.length === 0 ? (
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No announcements yet.</div>
                  ) : (
                    announcements.map((ann, i) => (
                      <div
                        key={i}
                        style={{
                          padding: '0.65rem 0.85rem',
                          background: '#fffbeb',
                          border: '1px solid #fef08a',
                          borderRadius: 'var(--radius-md)',
                          fontSize: '0.85rem',
                          color: '#92400e'
                        }}
                      >
                        {ann.text}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Active Participants List */}
              <div className="chem-card" style={{ padding: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <Users size={18} color="var(--primary-600)" />
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    Active Participants ({activeSession.participants?.length || 1})
                  </h3>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  {activeSession.participants?.map((p, idx) => (
                    <span
                      key={idx}
                      className={`badge ${p.role === 'teacher' ? 'badge-green' : 'badge-blue'}`}
                    >
                      {p.name} {p.role === 'teacher' ? '(Host)' : ''}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Real-Time Classroom Chat */}
            <div
              className="chem-card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                height: isCompact ? '440px' : '100%',
                minHeight: isCompact ? '380px' : 0,
                padding: '1.25rem',
                border: '1px solid var(--border-color)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-color)', marginBottom: '0.75rem' }}>
                <MessageSquare size={18} color="var(--primary-600)" />
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  Classroom Live Discussion & Q&A
                </h3>
              </div>

              {/* Chat Message Stream */}
              <div
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.75rem',
                  paddingRight: '0.4rem'
                }}
              >
                {messages.length === 0 ? (
                  <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2rem' }}>
                    Welcome to the live practical chat! Ask questions or share observation data.
                  </div>
                ) : (
                  messages.map((m, idx) => {
                    const isMe = Boolean(uid && (m.senderId === uid || m.senderId?._id === uid));
                    const isSystem = m.type === 'system';
                    if (isSystem) {
                      return (
                        <div key={idx} style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.25rem 0' }}>
                          — {m.message} —
                        </div>
                      );
                    }
                    return (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: isMe ? 'flex-end' : 'flex-start'
                        }}
                      >
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.15rem' }}>
                          {m.senderName} ({m.senderRole})
                        </div>
                        <div
                          style={{
                            maxWidth: '85%',
                            padding: '0.6rem 0.85rem',
                            borderRadius: 'var(--radius-lg)',
                            backgroundColor: isMe ? 'var(--primary-600)' : 'var(--bg-subtle)',
                            color: isMe ? '#ffffff' : 'var(--text-main)',
                            fontSize: '0.875rem',
                            lineHeight: 1.4,
                            border: isMe ? 'none' : '1px solid var(--border-color)'
                          }}
                        >
                          {m.message}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={chatBottomRef} />
              </div>

              {/* Chat Input Bar */}
              <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                <input
                  type="text"
                  placeholder="Ask a question or report titre..."
                  className="form-input"
                  style={{ fontSize: '0.875rem', padding: '0.55rem 0.8rem' }}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                />
                <button type="submit" className="btn btn-primary" style={{ padding: '0.55rem 0.9rem' }} disabled={sendingMsg}>
                  <Send size={16} />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveClassroomPage;

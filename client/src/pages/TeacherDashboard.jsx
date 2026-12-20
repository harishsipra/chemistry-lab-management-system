import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FlaskConical,
  FileText,
  Radio,
  Plus,
  CheckCircle,
  Clock,
  Sparkles,
  ArrowRight,
  Eye,
  Edit,
  Trash2,
  Send,
  Award
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [experiments, setExperiments] = useState([]);
  const [reports, setReports] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [students, setStudents] = useState([]);

  // Modals
  const [newExpModal, setNewExpModal] = useState(false);
  const [newSessionModal, setNewSessionModal] = useState(false);
  const [gradeModal, setGradeModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [gradeData, setGradeData] = useState({ marksObtained: 18, teacherFeedback: '' });
  const [toastMsg, setToastMsg] = useState({ type: 'info', text: '' });

  // New experiment form
  const [newExp, setNewExp] = useState({
    title: '',
    category: 'Acid-Base Chemistry',
    objective: '',
    theory: '',
    expectedObservations: '',
    resultAndConclusion: '',
    difficulty: 'Beginner',
    durationMinutes: 30,
    requiredApparatus: 'Beaker, Burette, Conical Flask, Dropper',
    requiredChemicals: '0.1M HCl, 0.1M NaOH, Phenolphthalein'
  });

  // New session form
  const [newSession, setNewSession] = useState({
    title: '',
    instructions: '',
    experimentId: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const results = await Promise.allSettled([
        api.get('/experiments?limit=100'),
        api.get('/reports/review/all'),
        api.get('/classroom'),
        api.get('/admin/users?role=student&limit=100')
      ]);

      if (results[0].status === 'fulfilled' && results[0].value.data?.success) {
        setExperiments(results[0].value.data.data);
      }
      if (results[1].status === 'fulfilled' && results[1].value.data?.success) {
        setReports(results[1].value.data.data);
      }
      if (results[2].status === 'fulfilled' && results[2].value.data?.success) {
        setSessions(results[2].value.data.data);
      }
      if (results[3].status === 'fulfilled' && results[3].value.data?.success) {
        setStudents(results[3].value.data.data);
      }
    } catch (err) {
      console.error('Error fetching teacher data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateExperiment = async (e) => {
    e.preventDefault();
    try {
      const apparatusArr = newExp.requiredApparatus.split(',').map(s => s.trim()).filter(Boolean);
      const chemArr = newExp.requiredChemicals
        .split(',')
        .map(s => s.trim())
        .filter(Boolean)
        .map(name => ({ name, amount: 'Standard', formula: name }));

      const payload = {
        ...newExp,
        requiredApparatus: apparatusArr,
        requiredChemicals: chemArr,
        steps: [
          { stepNumber: 1, title: 'Apparatus Setup', instruction: 'Arrange and inspect laboratory apparatus on the workbench.', actionType: 'observe' },
          { stepNumber: 2, title: 'Reagent Addition', instruction: 'Carefully measure chemicals according to stoichiometric proportion.', actionType: 'add_chemical' },
          { stepNumber: 3, title: 'Observation & Analysis', instruction: 'Observe temperature, color transitions, and record final results.', actionType: 'observe' }
        ]
      };

      const res = await api.post('/experiments', payload);
      if (res.data.success) {
        setToastMsg({ type: 'success', text: 'New practical experiment published successfully!' });
        setNewExpModal(false);
        setNewExp({
          title: '',
          category: 'Acid-Base Chemistry',
          objective: '',
          theory: '',
          expectedObservations: '',
          resultAndConclusion: '',
          difficulty: 'Beginner',
          durationMinutes: 30,
          requiredApparatus: 'Beaker, Burette, Conical Flask, Dropper',
          requiredChemicals: '0.1M HCl, 0.1M NaOH, Phenolphthalein'
        });
        fetchData();
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'Failed to create experiment' });
    }
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/classroom', newSession);
      if (res.data.success) {
        setToastMsg({ type: 'success', text: `Live session created! Code: ${res.data.data.sessionCode}` });
        setNewSessionModal(false);
        fetchData();
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'Failed to create session' });
    }
  };

  const handleOpenGradeModal = (report) => {
    setSelectedReport(report);
    setGradeData({
      marksObtained: report.marksObtained !== null ? report.marksObtained : 18,
      teacherFeedback: report.teacherFeedback || 'Well documented observations and clear calculations.'
    });
    setGradeModal(true);
  };

  const handleGradeSubmit = async (e) => {
    e.preventDefault();
    if (!selectedReport) return;
    try {
      const res = await api.put(`/reports/${selectedReport._id}/grade`, gradeData);
      if (res.data.success) {
        setToastMsg({ type: 'success', text: 'Report graded and feedback submitted!' });
        setGradeModal(false);
        fetchData();
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'Failed to grade report' });
    }
  };

  if (loading) return <LoadingSpinner text="Loading instructor dashboard..." />;

  const pendingReports = reports.filter(r => r.status === 'submitted');

  return (
    <div style={{ padding: 'clamp(1rem, 2vw, 2rem)', display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%', boxSizing: 'border-box' }}>
      {/* Top Banner */}
      <div
        className="chem-card"
        style={{
          background: 'linear-gradient(135deg, #0f766e 0%, #0369a1 100%)',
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
              Instructor Portal
            </span>
            <span style={{ fontSize: '0.85rem', color: '#e0f2fe' }}>
              Faculty ID: {user?.teacherId || 'TCH-8821'}
            </span>
          </div>
          <h1 style={{ fontSize: 'clamp(1.4rem, 2.5vw, 1.85rem)', fontWeight: 800, color: '#ffffff', lineHeight: 1.2 }}>
            Welcome, {user?.name}!
          </h1>
          <p style={{ fontSize: '0.925rem', color: '#ccfbf1', marginTop: '0.4rem' }}>
            Manage curriculum experiments, grade student journals, and conduct live practical sessions.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button onClick={() => setNewExpModal(true)} className="btn btn-secondary">
            <Plus size={16} /> New Experiment
          </button>
          <button onClick={() => setNewSessionModal(true)} className="btn btn-primary" style={{ backgroundColor: '#ffffff', color: '#0f766e' }}>
            <Radio size={16} /> Schedule Live Practical
          </button>
        </div>
      </div>

      {toastMsg.text && (
        <Toast type={toastMsg.type} message={toastMsg.text} onClose={() => setToastMsg({ type: 'info', text: '' })} />
      )}

      {/* KPI Cards */}
      <div className="grid-auto-fit-cards">
        <div className="chem-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Registered Students</span>
            <Users size={20} color="var(--primary-600)" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem' }}>
            {students.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Undergraduate cohorts</div>
        </div>

        <div className="chem-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Published Practicals</span>
            <FlaskConical size={20} color="var(--emerald-500)" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem' }}>
            {experiments.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--emerald-500)', fontWeight: 600, marginTop: '0.25rem' }}>Active modules</div>
        </div>

        <div className="chem-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Pending Reports</span>
            <FileText size={20} color="var(--amber-500)" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem' }}>
            {pendingReports.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: pendingReports.length > 0 ? 'var(--amber-500)' : 'var(--emerald-500)', fontWeight: 600, marginTop: '0.25rem' }}>
            Awaiting marks & review
          </div>
        </div>

        <div className="chem-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
            <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Active Classroom Codes</span>
            <Radio size={20} color="var(--cyan-600)" />
          </div>
          <div style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem' }}>
            {sessions.length}
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--primary-600)', fontWeight: 600, marginTop: '0.25rem' }}>Interactive sessions</div>
        </div>
      </div>

      {/* Reports Awaiting Review Section */}
      <div className="chem-card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>
              Student Practical Reports & Journals
            </h2>
            <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
              Review laboratory observations, verify titrations, and enter grades
            </p>
          </div>
          <span className="badge badge-amber">{pendingReports.length} Pending Review</span>
        </div>

        <div className="table-responsive">
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Student</th>
                <th style={{ padding: '0.75rem 1rem' }}>Experiment</th>
                <th style={{ padding: '0.75rem 1rem' }}>Submitted At</th>
                <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                <th style={{ padding: '0.75rem 1rem' }}>Marks</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {reports.slice(0, 8).map((rep) => (
                <tr key={rep._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-main)' }}>
                    {rep.studentId?.name || 'Student'}
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{rep.studentId?.rollNo || 'Roll No'}</div>
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <div style={{ fontWeight: 600 }}>{rep.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--primary-600)' }}>{rep.experimentId?.category}</div>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>
                    {new Date(rep.updatedAt).toLocaleDateString()}
                  </td>
                  <td style={{ padding: '0.75rem 1rem' }}>
                    <span className={`badge ${rep.status === 'reviewed' ? 'badge-green' : rep.status === 'submitted' ? 'badge-amber' : 'badge-blue'}`}>
                      {rep.status}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem 1rem', fontWeight: 700 }}>
                    {rep.marksObtained !== null ? `${rep.marksObtained} / ${rep.maxMarks}` : '—'}
                  </td>
                  <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                    <button
                      onClick={() => handleOpenGradeModal(rep)}
                      className="btn btn-primary btn-sm"
                    >
                      <Award size={14} /> {rep.status === 'reviewed' ? 'Update Marks' : 'Review & Grade'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Grade Practical Report Modal */}
      <Modal
        isOpen={gradeModal}
        onClose={() => setGradeModal(false)}
        title="Grade Student Practical Report"
        maxWidth="650px"
      >
        {selectedReport && (
          <form onSubmit={handleGradeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ padding: '0.75rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontWeight: 700 }}>{selectedReport.title}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Student: <strong>{selectedReport.studentId?.name}</strong> ({selectedReport.studentId?.rollNo})
              </div>
            </div>

            <div style={{ maxHeight: '180px', overflowY: 'auto', padding: '0.75rem', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem' }}>
              <strong>Observations:</strong>
              <p style={{ whiteSpace: 'pre-wrap', color: 'var(--text-muted)' }}>{selectedReport.observations || 'No observations written.'}</p>
              <strong style={{ marginTop: '0.5rem', display: 'block' }}>Calculations:</strong>
              <p style={{ whiteSpace: 'pre-wrap', color: 'var(--text-muted)' }}>{selectedReport.calculations || 'No calculations documented.'}</p>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="marks-field">Marks Awarded (out of {selectedReport.maxMarks})</label>
              <input
                id="marks-field"
                type="number"
                min="0"
                max={selectedReport.maxMarks}
                className="form-input"
                value={gradeData.marksObtained}
                onChange={(e) => setGradeData({ ...gradeData, marksObtained: Number(e.target.value) })}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="feedback-field">Instructor Feedback</label>
              <textarea
                id="feedback-field"
                rows="3"
                className="form-textarea"
                placeholder="Write constructive academic feedback for the student..."
                value={gradeData.teacherFeedback}
                onChange={(e) => setGradeData({ ...gradeData, teacherFeedback: e.target.value })}
                required
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button type="button" onClick={() => setGradeModal(false)} className="btn btn-outline">
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                Save Grade & Return to Student
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* New Experiment Creation Modal */}
      <Modal
        isOpen={newExpModal}
        onClose={() => setNewExpModal(false)}
        title="Create New Academic Practical Experiment"
        maxWidth="680px"
      >
        <form onSubmit={handleCreateExperiment} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="exp-title">Experiment Title</label>
            <input
              id="exp-title"
              type="text"
              className="form-input"
              placeholder="e.g. Acid-Base Neutralization Enthalpy"
              value={newExp.title}
              onChange={(e) => setNewExp({ ...newExp, title: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="exp-cat">Category</label>
              <select
                id="exp-cat"
                className="form-select"
                value={newExp.category}
                onChange={(e) => setNewExp({ ...newExp, category: e.target.value })}
              >
                <option value="Acid-Base Chemistry">Acid-Base Chemistry</option>
                <option value="Physical Chemistry">Physical Chemistry</option>
                <option value="Analytical Chemistry">Analytical Chemistry</option>
                <option value="Inorganic Chemistry">Inorganic Chemistry</option>
                <option value="Organic Chemistry">Organic Chemistry</option>
                <option value="Separation & Purification">Separation & Purification</option>
                <option value="Chemical Kinetics">Chemical Kinetics</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="exp-diff">Difficulty Level</label>
              <select
                id="exp-diff"
                className="form-select"
                value={newExp.difficulty}
                onChange={(e) => setNewExp({ ...newExp, difficulty: e.target.value })}
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="exp-obj">Academic Objective</label>
            <textarea
              id="exp-obj"
              rows="2"
              className="form-textarea"
              placeholder="State the objective of the practical..."
              value={newExp.objective}
              onChange={(e) => setNewExp({ ...newExp, objective: e.target.value })}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="exp-theory">Scientific Theory & Equations</label>
            <textarea
              id="exp-theory"
              rows="3"
              className="form-textarea"
              placeholder="Provide background chemical principles..."
              value={newExp.theory}
              onChange={(e) => setNewExp({ ...newExp, theory: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="exp-obs">Expected Observations</label>
              <textarea
                id="exp-obs"
                rows="2"
                className="form-textarea"
                placeholder="e.g. Colorless solution turns permanent pale pink at endpoint..."
                value={newExp.expectedObservations}
                onChange={(e) => setNewExp({ ...newExp, expectedObservations: e.target.value })}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="exp-conc">Result & Scientific Conclusion</label>
              <textarea
                id="exp-conc"
                rows="2"
                className="form-textarea"
                placeholder="e.g. Equivalence point determined accurately via stoichiometry..."
                value={newExp.resultAndConclusion}
                onChange={(e) => setNewExp({ ...newExp, resultAndConclusion: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="exp-app">Required Apparatus (comma separated)</label>
              <input
                id="exp-app"
                type="text"
                className="form-input"
                placeholder="Beaker, Burette, Stand, Pipette"
                value={newExp.requiredApparatus}
                onChange={(e) => setNewExp({ ...newExp, requiredApparatus: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="exp-chem">Required Chemicals (comma separated)</label>
              <input
                id="exp-chem"
                type="text"
                className="form-input"
                placeholder="0.1M HCl, 0.1M NaOH"
                value={newExp.requiredChemicals}
                onChange={(e) => setNewExp({ ...newExp, requiredChemicals: e.target.value })}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={() => setNewExpModal(false)} className="btn btn-outline">Cancel</button>
            <button type="submit" className="btn btn-primary">Publish Practical Experiment</button>
          </div>
        </form>
      </Modal>

      {/* New Live Session Modal */}
      <Modal
        isOpen={newSessionModal}
        onClose={() => setNewSessionModal(false)}
        title="Schedule Live Practical Classroom"
      >
        <form onSubmit={handleCreateSession} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="sess-title">Session Title</label>
            <input
              id="sess-title"
              type="text"
              className="form-input"
              placeholder="e.g. Lab Session 4: Volumetric Titrations"
              value={newSession.title}
              onChange={(e) => setNewSession({ ...newSession, title: e.target.value })}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="sess-exp">Associate Experiment</label>
            <select
              id="sess-exp"
              className="form-select"
              value={newSession.experimentId}
              onChange={(e) => setNewSession({ ...newSession, experimentId: e.target.value })}
            >
              <option value="">Select Experiment (Optional)</option>
              {experiments.map(e => (
                <option key={e._id} value={e._id}>{e.title}</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="sess-inst">Session Instructions for Students</label>
            <textarea
              id="sess-inst"
              rows="3"
              className="form-textarea"
              placeholder="Enter instructions, expectations, and safety notes..."
              value={newSession.instructions}
              onChange={(e) => setNewSession({ ...newSession, instructions: e.target.value })}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Generate Session Code & Open
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default TeacherDashboard;

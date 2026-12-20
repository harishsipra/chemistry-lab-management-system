import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  FileCheck2,
  BookOpen,
  Printer,
  Plus,
  Send,
  Edit,
  CheckCircle2,
  Clock,
  Sparkles,
  BarChart3,
  TrendingUp,
  FileText
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

const ProgressResultsPage = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [quizAttempts, setQuizAttempts] = useState([]);
  const [experiments, setExperiments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Report editor modal
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [printModalOpen, setPrintModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);
  const [toastMsg, setToastMsg] = useState({ type: 'info', text: '' });

  // Report Draft Form
  const [reportForm, setReportForm] = useState({
    reportId: '',
    experimentId: '',
    title: '',
    aim: '',
    apparatus: '',
    chemicals: '',
    procedure: '',
    observations: '',
    calculations: '',
    result: '',
    conclusion: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const expRes = await api.get('/experiments?limit=100');
      if (expRes.data.success) setExperiments(expRes.data.data);

      if (user) {
        try {
          const [repRes, attRes] = await Promise.all([
            api.get('/reports/my'),
            api.get('/quizzes/attempts/my')
          ]);
          if (repRes.data.success) setReports(repRes.data.data);
          if (attRes.data.success) setQuizAttempts(attRes.data.data);
        } catch (authErr) {
          console.warn('Student data fetch error:', authErr.message);
        }
      }
    } catch (err) {
      console.error('Failed to load student progress:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleOpenNewReport = () => {
    if (!user) {
      setToastMsg({ type: 'info', text: 'Please log in to write and save practical reports in your journal.' });
      return;
    }
    const defaultExp = experiments[0];
    setReportForm({
      reportId: '',
      experimentId: defaultExp?._id || '',
      title: defaultExp ? `${defaultExp.title} Practical Report` : 'Volumetric Titration Analysis Report',
      aim: defaultExp?.objective || 'To determine the concentration of an unknown hydrochloric acid solution using 0.1 M NaOH.',
      apparatus: defaultExp?.requiredApparatus?.length ? defaultExp.requiredApparatus.join(', ') : 'Burette, Pipette 25mL, Conical Flask 250mL, White Tile, Retort Stand.',
      chemicals: defaultExp?.requiredChemicals?.length ? defaultExp.requiredChemicals.map(c => c.name || c).join(', ') : '0.100 M Sodium Hydroxide, Sample HCl, Phenolphthalein Indicator.',
      procedure: 'Rinsed burette with titrant. Pipetted 25.0 mL sample into conical flask. Titrated to concordant faint pink endpoint.',
      observations: 'Initial reading = 0.00 mL\nFinal reading = 24.60 mL\nTitre volume = 24.60 mL\nColor transition: Clear to faint pink.',
      calculations: 'M1V1 = M2V2 => M_HCl = (0.100 * 24.60) / 25.00 = 0.0984 M',
      result: 'The calculated molarity of the unknown acid was 0.0984 M.',
      conclusion: 'Complete neutralization reached concordantly with sharp phenolphthalein endpoint.'
    });
    setReportModalOpen(true);
  };

  const handleEditReport = (rep) => {
    setReportForm({
      reportId: rep._id,
      experimentId: rep.experimentId?._id || rep.experimentId || '',
      title: rep.title,
      aim: rep.aim,
      apparatus: rep.apparatus,
      chemicals: rep.chemicals,
      procedure: rep.procedure,
      observations: rep.observations,
      calculations: rep.calculations,
      result: rep.result,
      conclusion: rep.conclusion
    });
    setReportModalOpen(true);
  };

  const handleSaveDraft = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/reports', reportForm);
      if (res.data.success) {
        setToastMsg({ type: 'success', text: 'Report saved as draft in your journal!' });
        setReportModalOpen(false);
        fetchData();
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'Failed to save report draft' });
    }
  };

  const handleSubmitForGrading = async (repId) => {
    try {
      const res = await api.put(`/reports/${repId}/submit`);
      if (res.data.success) {
        setToastMsg({ type: 'success', text: 'Report submitted to your instructor for review!' });
        fetchData();
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'Failed to submit report' });
    }
  };

  const handlePrintReport = (rep) => {
    setSelectedReport(rep);
    setPrintModalOpen(true);
  };

  if (loading) return <LoadingSpinner text="Compiling student performance analytics..." />;

  // Prepare chart data
  const chartData = quizAttempts.slice(0, 6).map((att, idx) => ({
    name: att.quizId?.title?.slice(0, 15) || `Quiz ${idx + 1}`,
    score: att.percentage
  }));

  const avgScore = quizAttempts.length > 0
    ? Math.round(quizAttempts.reduce((acc, c) => acc + c.percentage, 0) / quizAttempts.length)
    : 0;

  return (
    <div style={{ padding: 'clamp(1rem, 2vw, 2rem) 0', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <span className="badge badge-green" style={{ marginBottom: '0.4rem' }}>Academic Records</span>
            <h1 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2.25rem)', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
              Student Progress & Practical Journal
            </h1>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', maxWidth: '650px', marginTop: '0.25rem' }}>
              Review assessment marks, track learning milestones, draft formal lab write-ups, and print official journals.
            </p>
          </div>

          <button onClick={handleOpenNewReport} className="btn btn-primary">
            <Plus size={16} /> Write Practical Report
          </button>
        </div>

        {toastMsg.text && (
          <Toast type={toastMsg.type} message={toastMsg.text} onClose={() => setToastMsg({ type: 'info', text: '' })} />
        )}

        {!user && (
          <div
            className="chem-card"
            style={{
              padding: 'clamp(1.25rem, 2vw, 1.75rem)',
              background: 'linear-gradient(135deg, var(--primary-50) 0%, var(--bg-surface) 100%)',
              border: '2px dashed var(--primary-300)',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1.25rem'
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 800, color: 'var(--primary-700)', fontSize: '1.1rem' }}>
                <Sparkles size={18} /> Sign In to Access Your Student Lab Journal
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.35rem', maxWidth: '650px' }}>
                Log in to save formal practical reports, submit observations to faculty, view teacher grades and constructive feedback, and print verified academic journal sheets.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Link to="/login" className="btn btn-primary">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-outline">
                Register
              </Link>
            </div>
          </div>
        )}

        {/* Analytics Summary Banner */}
        <div className="grid-auto-fit-cards" style={{ marginBottom: '1.5rem' }}>
          <div className="chem-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Avg Assessment Score</span>
              <Award size={20} color="var(--primary-600)" />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem' }}>
              {avgScore}%
            </div>
            <div style={{ fontSize: '0.75rem', color: avgScore >= 60 ? 'var(--emerald-500)' : 'var(--amber-500)', fontWeight: 600 }}>
              {quizAttempts.length} Assessments Completed
            </div>
          </div>

          <div className="chem-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Practicals Submitted</span>
              <FileCheck2 size={20} color="var(--emerald-500)" />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem' }}>
              {reports.filter(r => r.status === 'reviewed' || r.status === 'submitted').length}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--primary-600)', fontWeight: 600 }}>
              {reports.filter(r => r.status === 'reviewed').length} Graded by Instructor
            </div>
          </div>

          <div className="chem-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
              <span style={{ fontSize: '0.825rem', fontWeight: 600 }}>Curriculum Progress</span>
              <TrendingUp size={20} color="var(--purple-600)" />
            </div>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem' }}>
              {Math.min(100, Math.round((reports.length / Math.max(1, experiments.length)) * 100))}%
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--purple-600)', fontWeight: 600 }}>
              Across {experiments.length} core practicals
            </div>
          </div>
        </div>

        {/* Score Progression Chart */}
        {chartData.length > 0 && (
          <div className="chem-card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
              <BarChart3 size={20} color="var(--primary-600)" />
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)' }}>
                Assessment Performance Progression
              </h2>
            </div>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="var(--text-muted)" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
                  />
                  <Bar dataKey="score" fill="var(--primary-600)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Practical Journal & Reports Table */}
        <div className="chem-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>
                My Practical Journal & Formal Reports
              </h2>
              <p style={{ fontSize: '0.825rem', color: 'var(--text-muted)' }}>
                Drafts, submitted experiments, instructor marks, and print-ready journals
              </p>
            </div>
          </div>

          {reports.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)' }}>
              No practical reports in your journal yet. Click "Write Practical Report" to create your first write-up!
            </div>
          ) : (
            <div className="table-responsive">
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-muted)' }}>
                    <th style={{ padding: '0.75rem 1rem' }}>Experiment Title</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Last Updated</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                    <th style={{ padding: '0.75rem 1rem' }}>Marks Awarded</th>
                    <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((rep) => (
                    <tr key={rep._id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                      <td style={{ padding: '0.75rem 1rem', fontWeight: 600, color: 'var(--text-main)' }}>
                        {rep.title}
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{rep.experimentId?.category || 'Chemistry'}</div>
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
                        {rep.marksObtained !== null ? `${rep.marksObtained} / ${rep.maxMarks}` : 'Pending review'}
                      </td>
                      <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                          {rep.status === 'draft' && (
                            <>
                              <button onClick={() => handleEditReport(rep)} className="btn btn-secondary btn-sm">
                                <Edit size={14} /> Edit
                              </button>
                              <button onClick={() => handleSubmitForGrading(rep._id)} className="btn btn-primary btn-sm">
                                <Send size={14} /> Submit
                              </button>
                            </>
                          )}
                          <button onClick={() => handlePrintReport(rep)} className="btn btn-outline btn-sm">
                            <Printer size={14} /> View / Print
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Write / Edit Practical Report Modal */}
      <Modal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        title="Practical Journal Entry Form"
        maxWidth="750px"
      >
        <form onSubmit={handleSaveDraft} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="rep-exp">Associated Practical Experiment</label>
            <select
              id="rep-exp"
              className="form-select"
              value={reportForm.experimentId}
              onChange={(e) => {
                const selectedExp = experiments.find(exp => exp._id === e.target.value);
                setReportForm({
                  ...reportForm,
                  experimentId: e.target.value,
                  title: selectedExp ? `${selectedExp.title} Practical Report` : reportForm.title,
                  aim: selectedExp ? selectedExp.objective : reportForm.aim,
                  apparatus: selectedExp?.requiredApparatus?.length ? selectedExp.requiredApparatus.join(', ') : reportForm.apparatus,
                  chemicals: selectedExp?.requiredChemicals?.length ? selectedExp.requiredChemicals.map(c => c.name || c).join(', ') : reportForm.chemicals
                });
              }}
              required
            >
              <option value="" disabled>Select practical experiment...</option>
              {experiments.map(exp => (
                <option key={exp._id} value={exp._id}>{exp.title} ({exp.category})</option>
              ))}
            </select>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="rep-title">Report Title</label>
            <input
              id="rep-title"
              type="text"
              className="form-input"
              value={reportForm.title}
              onChange={(e) => setReportForm({ ...reportForm, title: e.target.value })}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="rep-aim">Aim & Objective</label>
            <textarea
              id="rep-aim"
              rows="2"
              className="form-textarea"
              value={reportForm.aim}
              onChange={(e) => setReportForm({ ...reportForm, aim: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="rep-app">Apparatus Used</label>
              <input
                id="rep-app"
                type="text"
                className="form-input"
                value={reportForm.apparatus}
                onChange={(e) => setReportForm({ ...reportForm, apparatus: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="rep-chem">Chemicals Used</label>
              <input
                id="rep-chem"
                type="text"
                className="form-input"
                value={reportForm.chemicals}
                onChange={(e) => setReportForm({ ...reportForm, chemicals: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="rep-obs">Experimental Observations & Data</label>
            <textarea
              id="rep-obs"
              rows="3"
              className="form-textarea"
              placeholder="Record meniscus readings, temperature, color transitions..."
              value={reportForm.observations}
              onChange={(e) => setReportForm({ ...reportForm, observations: e.target.value })}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="rep-calc">Calculations & Formulas</label>
            <textarea
              id="rep-calc"
              rows="2"
              className="form-textarea"
              placeholder="e.g. M1V1 = M2V2..."
              value={reportForm.calculations}
              onChange={(e) => setReportForm({ ...reportForm, calculations: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="rep-conc">Conclusion & Result</label>
            <textarea
              id="rep-conc"
              rows="2"
              className="form-textarea"
              value={reportForm.conclusion}
              onChange={(e) => setReportForm({ ...reportForm, conclusion: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={() => setReportModalOpen(false)} className="btn btn-outline">Cancel</button>
            <button type="submit" className="btn btn-primary">Save Journal Entry (Draft)</button>
          </div>
        </form>
      </Modal>

      {/* Print Friendly Journal Modal */}
      <Modal
        isOpen={printModalOpen}
        onClose={() => setPrintModalOpen(false)}
        title="Official Academic Practical Journal Sheet"
        maxWidth="720px"
      >
        {selectedReport && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Academic Print Header */}
            <div style={{ borderBottom: '2px solid var(--border-color)', paddingBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-main)' }}>
                  DEPARTMENT OF CHEMICAL SCIENCES
                </h2>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Student: <strong>{user?.name}</strong> • Roll No: {user?.rollNo || 'CHM-2024-042'}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span className={`badge ${selectedReport.status === 'reviewed' ? 'badge-green' : 'badge-blue'}`}>
                  {selectedReport.status.toUpperCase()}
                </span>
                {selectedReport.marksObtained !== null && (
                  <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--primary-600)', marginTop: '0.2rem' }}>
                    Marks: {selectedReport.marksObtained}/{selectedReport.maxMarks}
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>
                {selectedReport.title}
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                <strong>Aim:</strong> {selectedReport.aim}
              </p>
            </div>

            <div style={{ fontSize: '0.875rem', lineHeight: 1.6 }}>
              <div><strong>Apparatus:</strong> {selectedReport.apparatus || 'Standard laboratory apparatus'}</div>
              <div style={{ marginTop: '0.4rem' }}><strong>Reagents:</strong> {selectedReport.chemicals || 'Standard laboratory reagents'}</div>
            </div>

            <div style={{ padding: '0.85rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-md)' }}>
              <strong>Observations Recorded:</strong>
              <p style={{ whiteSpace: 'pre-wrap', fontSize: '0.85rem', marginTop: '0.3rem', color: 'var(--text-main)' }}>
                {selectedReport.observations}
              </p>
            </div>

            {selectedReport.calculations && (
              <div>
                <strong>Calculations & Stoichiometry:</strong>
                <p style={{ whiteSpace: 'pre-wrap', fontSize: '0.85rem', marginTop: '0.3rem', fontFamily: 'var(--font-mono)' }}>
                  {selectedReport.calculations}
                </p>
              </div>
            )}

            <div>
              <strong>Conclusion:</strong>
              <p style={{ fontSize: '0.875rem', marginTop: '0.3rem', color: 'var(--text-main)' }}>
                {selectedReport.conclusion}
              </p>
            </div>

            {selectedReport.teacherFeedback && (
              <div style={{ padding: '0.85rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 'var(--radius-md)' }}>
                <strong style={{ color: '#166534' }}>Faculty Assessment & Feedback:</strong>
                <p style={{ fontSize: '0.85rem', color: '#15803d', marginTop: '0.2rem' }}>
                  "{selectedReport.teacherFeedback}"
                </p>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
              <button onClick={() => window.print()} className="btn btn-primary">
                <Printer size={16} /> Print Official Journal
              </button>
              <button onClick={() => setPrintModalOpen(false)} className="btn btn-outline">
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ProgressResultsPage;

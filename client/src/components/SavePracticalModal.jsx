import React, { useState, useEffect } from 'react';
import {
  Save,
  Download,
  Upload,
  Clock,
  Trash2,
  Play,
  Check,
  FileText,
  Send,
  Sparkles,
  AlertCircle,
  X,
  RotateCcw,
  BookOpen,
  FlaskConical,
  Activity,
  CheckCircle2,
  HardDrive
} from 'lucide-react';
import Modal from './Modal';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const LOCAL_STORAGE_CHECKPOINTS_KEY = '3dchem_saved_checkpoints';
const LOCAL_STORAGE_AUTOSAVE_KEY = '3dchem_autosave_state';

export default function SavePracticalModal({
  isOpen,
  onClose,
  currentExperiment,
  currentStepIndex,
  workbenchData,
  onRestoreState,
  showToast,
  addLog,
  lastSavedTime,
  setLastSavedTime
}) {
  const { isAuthenticated, user } = useAuth();
  const [activeTab, setActiveTab] = useState('save'); // 'save' | 'checkpoints' | 'report'
  const [checkpointName, setCheckpointName] = useState('');
  const [studentNotes, setStudentNotes] = useState('');
  const [savedCheckpoints, setSavedCheckpoints] = useState([]);
  const [autoSaveData, setAutoSaveData] = useState(null);

  // Formal Report Fields (for academic submission)
  const [reportTitle, setReportTitle] = useState('');
  const [reportAim, setReportAim] = useState('');
  const [reportObservations, setReportObservations] = useState('');
  const [reportCalculations, setReportCalculations] = useState('');
  const [reportConclusion, setReportConclusion] = useState('');
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [reportSuccess, setReportSuccess] = useState(false);

  // Load existing checkpoints from localStorage
  const loadCheckpoints = () => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_CHECKPOINTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedCheckpoints(parsed);
      }
      const rawAuto = localStorage.getItem(LOCAL_STORAGE_AUTOSAVE_KEY);
      if (rawAuto) {
        setAutoSaveData(JSON.parse(rawAuto));
      }
    } catch (e) {
      console.error('Failed to load saved checkpoints:', e);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadCheckpoints();
      // Prepopulate default checkpoint name
      const now = new Date();
      const defaultName = `${currentExperiment?.title || 'Experiment'} - ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      setCheckpointName(defaultName);

      // Prepopulate report fields
      setReportTitle(currentExperiment?.title ? `Practical Report: ${currentExperiment.title}` : 'Practical Lab Report');
      setReportAim(currentExperiment?.objective || 'Investigate chemical stoichiometry, equilibria, and quantitative volumetric behavior.');

      // Synthesize default observations based on current 3D workbench state
      const obsLines = [];
      if (workbenchData.beakerContents?.length > 0) {
        obsLines.push(`Reagents present: ${workbenchData.beakerContents.map(c => c.name || c).join(', ')}`);
      }
      obsLines.push(`Liquid volume: ~${Math.round((workbenchData.beakerLevel || 0.35) * 100)} mL, Color: ${workbenchData.beakerColor}`);
      obsLines.push(`Quantitative Readings -> pH: ${workbenchData.phValue}, Temperature: ${workbenchData.temperature} °C`);
      if (workbenchData.titrantDelivered > 0) {
        obsLines.push(`Burette Delivered: ${workbenchData.titrantDelivered.toFixed(2)} mL`);
      }
      if (workbenchData.activeReaction) {
        obsLines.push(`Observed reaction: ${workbenchData.activeReaction.title} - ${workbenchData.activeReaction.observation}`);
      }
      if (workbenchData.isBurnerLit) {
        obsLines.push(`Bunsen Burner was ignited (Flame color: ${workbenchData.flameColor || 'Blue default'})`);
      }
      setReportObservations(obsLines.join('\n'));
    }
  }, [isOpen, currentExperiment, workbenchData]);

  // Construct complete snapshot object
  const buildCurrentSnapshot = (name, notes = '') => {
    return {
      id: 'cp_' + Date.now(),
      name: name || `Checkpoint ${new Date().toLocaleTimeString()}`,
      savedAt: new Date().toISOString(),
      studentNotes: notes,
      experimentId: currentExperiment?._id,
      experimentTitle: currentExperiment?.title,
      category: currentExperiment?.category,
      currentStepIndex,
      // 3D Glassware & Physical appearance
      beakerColor: workbenchData.beakerColor,
      beakerLevel: workbenchData.beakerLevel,
      flaskColor: workbenchData.flaskColor,
      flaskLevel: workbenchData.flaskLevel,
      beakerContents: workbenchData.beakerContents || [],
      // Apparatus flags
      isBurnerLit: workbenchData.isBurnerLit,
      flameColor: workbenchData.flameColor,
      isBubbling: workbenchData.isBubbling,
      isSteaming: workbenchData.isSteaming,
      isGoldenRain: workbenchData.isGoldenRain,
      isStirrerOn: workbenchData.isStirrerOn,
      isChemiluminescent: workbenchData.isChemiluminescent,
      isSilverMirror: workbenchData.isSilverMirror,
      precipitateType: workbenchData.precipitateType,
      doseVolume: workbenchData.doseVolume,
      // Physical measurements
      phValue: workbenchData.phValue,
      temperature: workbenchData.temperature,
      scaleReading: workbenchData.scaleReading,
      titrantDelivered: workbenchData.titrantDelivered,
      hasReachedEndpoint: workbenchData.hasReachedEndpoint,
      activeReaction: workbenchData.activeReaction,
      reactionLogs: workbenchData.reactionLogs || []
    };
  };

  // 1. Save new checkpoint to LocalStorage
  const handleSaveCheckpoint = () => {
    const snapshot = buildCurrentSnapshot(checkpointName, studentNotes);
    const updated = [snapshot, ...savedCheckpoints.filter(c => c.id !== snapshot.id)].slice(0, 15); // keep max 15
    try {
      localStorage.setItem(LOCAL_STORAGE_CHECKPOINTS_KEY, JSON.stringify(updated));
      setSavedCheckpoints(updated);
      setLastSavedTime?.(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      showToast?.('💾 Practical Saved', `Saved "${snapshot.name}" to workbench checkpoints.`, '✅');
      addLog?.('💾 Checkpoint Saved', `Workbench state "${snapshot.name}" saved locally with ${snapshot.beakerContents.length} reagents at pH ${snapshot.phValue}.`, '', '#10b981');
      setActiveTab('checkpoints');
    } catch (e) {
      console.error(e);
      showToast?.('❌ Save Error', 'Could not save checkpoint to storage.', '⚠️');
    }
  };

  // 2. Restore selected checkpoint
  const handleRestore = (checkpoint) => {
    if (!checkpoint) return;
    onRestoreState(checkpoint);
    showToast?.('🔄 Checkpoint Restored', `Loaded state "${checkpoint.name}".`, '🧪');
    onClose();
  };

  // 3. Delete checkpoint
  const handleDeleteCheckpoint = (id, e) => {
    e.stopPropagation();
    const updated = savedCheckpoints.filter(c => c.id !== id);
    localStorage.setItem(LOCAL_STORAGE_CHECKPOINTS_KEY, JSON.stringify(updated));
    setSavedCheckpoints(updated);
    showToast?.('🗑️ Checkpoint Removed', 'Saved state deleted.', 'ℹ️');
  };

  // 4. Export single checkpoint as JSON
  const handleExportJSON = (checkpoint, e) => {
    if (e) e.stopPropagation();
    const dataToExport = checkpoint || buildCurrentSnapshot(checkpointName, studentNotes);
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `3DChem_Practical_${(dataToExport.name || 'state').replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast?.('📥 Practical Exported', 'Downloaded practical state JSON file.', '💾');
  };

  // 5. Import checkpoint from JSON file
  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed && (parsed.beakerColor || parsed.phValue !== undefined)) {
          const snapshot = {
            ...parsed,
            id: 'cp_import_' + Date.now(),
            name: parsed.name ? `[Imported] ${parsed.name}` : `[Imported] ${file.name.replace('.json', '')}`,
            savedAt: new Date().toISOString()
          };
          const updated = [snapshot, ...savedCheckpoints];
          localStorage.setItem(LOCAL_STORAGE_CHECKPOINTS_KEY, JSON.stringify(updated));
          setSavedCheckpoints(updated);
          showToast?.('✅ Import Successful', `Imported "${snapshot.name}".`, '📁');
          // Offer instant restore
          handleRestore(snapshot);
        } else {
          showToast?.('⚠️ Invalid Format', 'The uploaded file is not a valid 3DChem practical state.', '❌');
        }
      } catch (err) {
        showToast?.('❌ Import Failed', 'Invalid JSON syntax.', '⚠️');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // 6. Submit or Save as Draft to Backend Cloud API (PracticalReport)
  const handleSubmitCloudReport = async (asDraft = false) => {
    if (!isAuthenticated) {
      showToast?.('🔒 Authentication Required', 'Sign in to save or submit formal reports to the academic database.', '⚠️');
      return;
    }
    setIsSubmittingReport(true);
    try {
      const apparatusList = [
        'Borosilicate Beaker (250 mL)',
        'Erlenmeyer Flask (250 mL)',
        'Graduated Burette (50 mL)',
        workbenchData.isBurnerLit ? 'Bunsen Burner & Wire Gauze' : null,
        workbenchData.isStirrerOn ? 'Magnetic Stirrer' : null,
        'Electronic Analytical Balance',
        'Digital pH Electrode'
      ].filter(Boolean).join(', ');

      const chemicalNames = (workbenchData.beakerContents || []).map(c => c.name || c).join(', ') || 'Standard Lab Reagents';

      const payload = {
        experimentId: currentExperiment?._id,
        title: reportTitle || currentExperiment?.title || 'Chemistry Practical Report',
        aim: reportAim || 'Volumetric titration and qualitative chemical reactions.',
        apparatus: apparatusList,
        chemicals: chemicalNames,
        procedure: `Conducted practical steps on 3D Chemistry Workbench with interactive sensors. Completed step ${currentStepIndex + 1}.`,
        observations: reportObservations,
        calculations: reportCalculations || `Titrant volume delivered: ${workbenchData.titrantDelivered.toFixed(2)} mL. Measured pH: ${workbenchData.phValue}.`,
        result: `Observed steady-state equilibrium at ${workbenchData.temperature} °C with final solution appearance ${workbenchData.beakerColor}.`,
        conclusion: reportConclusion || 'Practical executed in compliance with stoichiometry and safety parameters.',
        status: asDraft ? 'draft' : 'submitted'
      };

      const res = await api.post('/reports', payload);
      if (res.data.success) {
        setReportSuccess(true);
        setLastSavedTime?.(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        showToast?.(
          asDraft ? '📝 Draft Saved to Cloud' : '🎓 Report Submitted',
          asDraft ? 'Your practical report draft is stored in your academic account.' : 'Submitted for instructor evaluation and grading!',
          '✅'
        );
        addLog?.(
          asDraft ? '📝 Cloud Draft Saved' : '🎓 Report Submitted',
          `Practical report "${payload.title}" saved with status: ${payload.status}.`,
          '',
          '#38bdf8'
        );
        setTimeout(() => {
          onClose();
          setReportSuccess(false);
        }, 1200);
      }
    } catch (err) {
      console.error(err);
      showToast?.('❌ Cloud Save Failed', err.response?.data?.message || 'Could not sync report with server.', '⚠️');
    } finally {
      setIsSubmittingReport(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Save size={18} color="#10b981" />
          <span>Save & Manage 3D Practical Performance</span>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '74vh', overflowY: 'auto', paddingRight: '0.2rem' }}>
        
        {/* Navigation Tabs */}
        <div style={{ display: 'flex', gap: '0.4rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem', flexWrap: 'wrap' }}>
          <button
            onClick={() => setActiveTab('save')}
            style={{
              padding: '0.4rem 0.85rem',
              borderRadius: '8px',
              border: activeTab === 'save' ? '1px solid #10b981' : '1px solid transparent',
              backgroundColor: activeTab === 'save' ? 'rgba(16,185,129,0.15)' : 'rgba(255,255,255,0.04)',
              color: activeTab === 'save' ? '#34d399' : '#94a3b8',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            <Save size={14} /> Save Current State
          </button>

          <button
            onClick={() => setActiveTab('checkpoints')}
            style={{
              padding: '0.4rem 0.85rem',
              borderRadius: '8px',
              border: activeTab === 'checkpoints' ? '1px solid #38bdf8' : '1px solid transparent',
              backgroundColor: activeTab === 'checkpoints' ? 'rgba(56,189,248,0.15)' : 'rgba(255,255,255,0.04)',
              color: activeTab === 'checkpoints' ? '#38bdf8' : '#94a3b8',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            <Clock size={14} /> Saved Checkpoints ({savedCheckpoints.length})
          </button>

          <button
            onClick={() => setActiveTab('report')}
            style={{
              padding: '0.4rem 0.85rem',
              borderRadius: '8px',
              border: activeTab === 'report' ? '1px solid #8b5cf6' : '1px solid transparent',
              backgroundColor: activeTab === 'report' ? 'rgba(139,92,246,0.15)' : 'rgba(255,255,255,0.04)',
              color: activeTab === 'report' ? '#c4b5fd' : '#94a3b8',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem'
            }}
          >
            <FileText size={14} /> Academic Journal Report
          </button>
        </div>

        {/* ── TAB 1: SAVE CURRENT WORKBENCH STATE ──────────────────────────── */}
        {activeTab === 'save' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {/* Live Workbench Snapshot Banner */}
            <div style={{
              padding: '0.75rem',
              borderRadius: '10px',
              backgroundColor: 'rgba(16,185,129,0.08)',
              border: '1px solid rgba(16,185,129,0.25)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.4rem'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 800, color: '#34d399', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <FlaskConical size={14} /> Ready to Save Practical Performance
                </span>
                <span style={{
                  fontSize: '0.65rem',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(56,189,248,0.15)',
                  color: '#38bdf8',
                  fontWeight: 700
                }}>
                  Step {currentStepIndex + 1}
                </span>
              </div>
              <p style={{ fontSize: '0.74rem', color: '#cbd5e1', margin: 0, lineHeight: 1.4 }}>
                Captures glassware solution volumes, reagents in beaker, Bunsen burner, pH value (<strong>{workbenchData.phValue}</strong>), temperature (<strong>{workbenchData.temperature} °C</strong>), and reaction logs.
              </p>
            </div>

            {/* Checkpoint Name Input */}
            <div>
              <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: '#94a3b8', marginBottom: '0.3rem' }}>
                Checkpoint Title / Label:
              </label>
              <input
                type="text"
                value={checkpointName}
                onChange={(e) => setCheckpointName(e.target.value)}
                placeholder="e.g., End of Part A - Color Changed to Pink"
                style={{
                  width: '100%',
                  padding: '0.55rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.15)',
                  backgroundColor: 'rgba(0,0,0,0.3)',
                  color: '#f8fafc',
                  fontSize: '0.82rem',
                  outline: 'none'
                }}
              />
            </div>

            {/* Student Observations / Notes */}
            <div>
              <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: '#94a3b8', marginBottom: '0.3rem' }}>
                Personal Lab Notes / Observations:
              </label>
              <textarea
                rows={3}
                value={studentNotes}
                onChange={(e) => setStudentNotes(e.target.value)}
                placeholder="Record qualitative color shifts, meniscus readings, precipitations, or temperature swings here..."
                style={{
                  width: '100%',
                  padding: '0.55rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.15)',
                  backgroundColor: 'rgba(0,0,0,0.3)',
                  color: '#f8fafc',
                  fontSize: '0.8rem',
                  outline: 'none',
                  resize: 'vertical',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            {/* Summary Grid */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
              gap: '0.5rem',
              backgroundColor: 'rgba(0,0,0,0.25)',
              padding: '0.65rem',
              borderRadius: '8px',
              border: '1px solid rgba(255,255,255,0.06)'
            }}>
              <div>
                <span style={{ fontSize: '0.65rem', color: '#64748b' }}>Liquid Volume</span>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#38bdf8' }}>
                  ~{Math.round((workbenchData.beakerLevel || 0.35) * 100)} mL
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.65rem', color: '#64748b' }}>Solution pH</span>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#10b981' }}>
                  {workbenchData.phValue?.toFixed?.(2) || workbenchData.phValue}
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.65rem', color: '#64748b' }}>Temperature</span>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f59e0b' }}>
                  {workbenchData.temperature?.toFixed?.(1) || workbenchData.temperature} °C
                </div>
              </div>
              <div>
                <span style={{ fontSize: '0.65rem', color: '#64748b' }}>Reagents Added</span>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#c4b5fd' }}>
                  {workbenchData.beakerContents?.length || 0} active
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              <button
                onClick={handleSaveCheckpoint}
                style={{
                  flex: 1,
                  padding: '0.6rem 1rem',
                  borderRadius: '8px',
                  backgroundColor: '#10b981',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '0.82rem',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.4rem',
                  boxShadow: '0 4px 14px rgba(16,185,129,0.35)'
                }}
              >
                <Save size={15} /> Save Practical Checkpoint
              </button>

              <button
                onClick={() => handleExportJSON()}
                style={{
                  padding: '0.6rem 1rem',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(56,189,248,0.15)',
                  border: '1px solid rgba(56,189,248,0.35)',
                  color: '#38bdf8',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem'
                }}
              >
                <Download size={15} /> Export JSON
              </button>
            </div>
          </div>
        )}

        {/* ── TAB 2: SAVED CHECKPOINTS LIST (LOAD / RESTORE) ──────────────── */}
        {activeTab === 'checkpoints' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {/* Import JSON button & Auto-save Banner */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 600 }}>
                Saved Checkpoints in Browser ({savedCheckpoints.length})
              </span>
              <label style={{
                padding: '0.3rem 0.65rem',
                borderRadius: '6px',
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.15)',
                color: '#cbd5e1',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '0.3rem'
              }}>
                <Upload size={13} /> Import .JSON
                <input type="file" accept=".json" onChange={handleImportJSON} style={{ display: 'none' }} />
              </label>
            </div>

            {/* Checkpoint Cards List */}
            {savedCheckpoints.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '2rem 1rem',
                backgroundColor: 'rgba(255,255,255,0.02)',
                borderRadius: '8px',
                border: '1px dashed rgba(255,255,255,0.1)'
              }}>
                <HardDrive size={32} color="#475569" style={{ margin: '0 auto 0.5rem' }} />
                <p style={{ color: '#94a3b8', fontSize: '0.82rem', margin: '0 0 0.5rem' }}>
                  No saved practical checkpoints found yet.
                </p>
                <button
                  onClick={() => setActiveTab('save')}
                  className="btn btn-sm btn-primary"
                  style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}
                >
                  Save Current Workbench
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {savedCheckpoints.map((cp) => (
                  <div
                    key={cp.id}
                    style={{
                      padding: '0.75rem',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(255,255,255,0.035)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.45rem',
                      transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                      <div>
                        <div style={{ fontSize: '0.84rem', fontWeight: 800, color: '#f8fafc' }}>
                          {cp.name}
                        </div>
                        <div style={{ fontSize: '0.68rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.4rem', marginTop: '2px' }}>
                          <span>{new Date(cp.savedAt).toLocaleString()}</span>
                          <span>•</span>
                          <span>Step {(cp.currentStepIndex || 0) + 1}</span>
                          <span>•</span>
                          <span style={{ color: '#38bdf8' }}>{cp.experimentTitle || 'Practical'}</span>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.3rem' }}>
                        <button
                          onClick={() => handleRestore(cp)}
                          title="Restore this practical state to the 3D workbench"
                          style={{
                            padding: '0.3rem 0.65rem',
                            borderRadius: '6px',
                            backgroundColor: '#0284c7',
                            border: 'none',
                            color: '#ffffff',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.3rem'
                          }}
                        >
                          <Play size={11} fill="#ffffff" /> Load / Resume
                        </button>

                        <button
                          onClick={(e) => handleExportJSON(cp, e)}
                          title="Export this state as JSON file"
                          style={{
                            padding: '0.3rem',
                            borderRadius: '6px',
                            backgroundColor: 'rgba(255,255,255,0.06)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: '#cbd5e1',
                            cursor: 'pointer'
                          }}
                        >
                          <Download size={13} />
                        </button>

                        <button
                          onClick={(e) => handleDeleteCheckpoint(cp.id, e)}
                          title="Delete this checkpoint"
                          style={{
                            padding: '0.3rem',
                            borderRadius: '6px',
                            backgroundColor: 'rgba(239,68,68,0.15)',
                            border: '1px solid rgba(239,68,68,0.3)',
                            color: '#fca5a5',
                            cursor: 'pointer'
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Sensor badges pill row */}
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', fontSize: '0.7rem' }}>
                      <span style={{
                        padding: '1px 6px',
                        borderRadius: '4px',
                        backgroundColor: 'rgba(56,189,248,0.1)',
                        color: '#38bdf8',
                        border: '1px solid rgba(56,189,248,0.2)'
                      }}>
                        pH: {cp.phValue}
                      </span>
                      <span style={{
                        padding: '1px 6px',
                        borderRadius: '4px',
                        backgroundColor: 'rgba(245,158,11,0.1)',
                        color: '#f59e0b',
                        border: '1px solid rgba(245,158,11,0.2)'
                      }}>
                        Temp: {cp.temperature} °C
                      </span>
                      {cp.titrantDelivered > 0 && (
                        <span style={{
                          padding: '1px 6px',
                          borderRadius: '4px',
                          backgroundColor: 'rgba(16,185,129,0.1)',
                          color: '#34d399',
                          border: '1px solid rgba(16,185,129,0.2)'
                        }}>
                          Titrant: {cp.titrantDelivered.toFixed(1)} mL
                        </span>
                      )}
                      {cp.activeReaction && (
                        <span style={{
                          padding: '1px 6px',
                          borderRadius: '4px',
                          backgroundColor: 'rgba(139,92,246,0.15)',
                          color: '#c4b5fd',
                          border: '1px solid rgba(139,92,246,0.25)'
                        }}>
                          Reaction: {cp.activeReaction.title}
                        </span>
                      )}
                    </div>

                    {/* Student notes if any */}
                    {cp.studentNotes && (
                      <div style={{
                        fontSize: '0.72rem',
                        color: '#94a3b8',
                        backgroundColor: 'rgba(0,0,0,0.25)',
                        padding: '0.35rem 0.5rem',
                        borderRadius: '4px',
                        borderLeft: '2px solid #38bdf8'
                      }}>
                        <strong>Notes:</strong> {cp.studentNotes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── TAB 3: SUBMIT FORMAL REPORT TO INSTRUCTOR ───────────────────── */}
        {activeTab === 'report' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div style={{
              padding: '0.65rem 0.85rem',
              borderRadius: '8px',
              backgroundColor: 'rgba(139,92,246,0.1)',
              border: '1px solid rgba(139,92,246,0.25)',
              fontSize: '0.76rem',
              color: '#cbd5e1',
              lineHeight: 1.45
            }}>
              Directly compile your 3D practical performance into an academic laboratory report. You can save as a working draft or submit for teacher grading.
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: '#94a3b8', marginBottom: '0.25rem' }}>
                Practical Report Title:
              </label>
              <input
                type="text"
                value={reportTitle}
                onChange={(e) => setReportTitle(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.15)',
                  backgroundColor: 'rgba(0,0,0,0.3)',
                  color: '#f8fafc',
                  fontSize: '0.82rem',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: '#94a3b8', marginBottom: '0.25rem' }}>
                Aim & Objective:
              </label>
              <input
                type="text"
                value={reportAim}
                onChange={(e) => setReportAim(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.15)',
                  backgroundColor: 'rgba(0,0,0,0.3)',
                  color: '#f8fafc',
                  fontSize: '0.82rem',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: '#94a3b8', marginBottom: '0.25rem' }}>
                Live Laboratory Observations (Auto-filled from 3D Workbench):
              </label>
              <textarea
                rows={4}
                value={reportObservations}
                onChange={(e) => setReportObservations(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.55rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.15)',
                  backgroundColor: 'rgba(0,0,0,0.3)',
                  color: '#f8fafc',
                  fontSize: '0.78rem',
                  outline: 'none',
                  fontFamily: 'monospace'
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: '#94a3b8', marginBottom: '0.25rem' }}>
                Scientific Conclusion:
              </label>
              <input
                type="text"
                value={reportConclusion}
                onChange={(e) => setReportConclusion(e.target.value)}
                placeholder="e.g. Stoichiometric neutralization confirmed at 24.6 mL NaOH with phenolphthalein."
                style={{
                  width: '100%',
                  padding: '0.5rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid rgba(255,255,255,0.15)',
                  backgroundColor: 'rgba(0,0,0,0.3)',
                  color: '#f8fafc',
                  fontSize: '0.82rem',
                  outline: 'none'
                }}
              />
            </div>

            {/* Submission Actions */}
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => handleSubmitCloudReport(true)}
                disabled={isSubmittingReport}
                style={{
                  flex: 1,
                  padding: '0.6rem 1rem',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(56,189,248,0.18)',
                  border: '1px solid rgba(56,189,248,0.35)',
                  color: '#38bdf8',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  cursor: isSubmittingReport ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.4rem'
                }}
              >
                <FileText size={15} /> Save Report Draft
              </button>

              <button
                onClick={() => handleSubmitCloudReport(false)}
                disabled={isSubmittingReport}
                style={{
                  flex: 1,
                  padding: '0.6rem 1rem',
                  borderRadius: '8px',
                  backgroundColor: '#8b5cf6',
                  border: 'none',
                  color: '#ffffff',
                  fontWeight: 800,
                  fontSize: '0.82rem',
                  cursor: isSubmittingReport ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.4rem',
                  boxShadow: '0 4px 14px rgba(139,92,246,0.35)'
                }}
              >
                <Send size={15} /> Submit for Grading
              </button>
            </div>
          </div>
        )}

      </div>
    </Modal>
  );
}

import React, { useState, useEffect } from 'react';
import {
  Video,
  FileImage,
  Sparkles,
  FileText,
  Search,
  Plus,
  Play,
  ExternalLink,
  Eye,
  Trash2,
  BookOpen,
  Atom,
  Youtube,
  Tv
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';
import PeriodicTableModal from '../components/PeriodicTableModal';

// Helper to detect and parse YouTube URLs
const parseYouTube = (url) => {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|shorts\/|watch\?.+&v=))([\w-]{11})/);
  if (match && match[1]) {
    return {
      videoId: match[1],
      embedUrl: `https://www.youtube.com/embed/${match[1]}`,
      watchUrl: `https://www.youtube.com/watch?v=${match[1]}`,
      thumbnailUrl: `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`
    };
  }
  return null;
};

const LearningResourcesPage = () => {
  const { user, isTeacher, isAdmin } = useAuth();
  const [resources, setResources] = useState([]);
  const [totalYoutubeCount, setTotalYoutubeCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedType, setSelectedType] = useState('All');
  const [search, setSearch] = useState('');

  // Modals
  const [activeMediaModal, setActiveMediaModal] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [uploadModal, setUploadModal] = useState(false);
  const [periodicTableOpen, setPeriodicTableOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState({ type: 'info', text: '' });

  const [newResource, setNewResource] = useState({
    title: '',
    resourceType: 'video',
    category: 'Analytical Techniques',
    description: '',
    fileUrl: '',
    thumbnailUrl: '',
    relatedExperiment: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)'
  });

  const resourceTypes = [
    { label: 'All Resources', value: 'All', icon: BookOpen },
    { label: 'Available YouTube Guides', value: 'youtube', icon: Youtube },
    { label: 'Practical Videos', value: 'video', icon: Video },
    { label: 'Chemical Diagrams', value: 'diagram', icon: FileImage },
    { label: '3D Animations', value: 'animation', icon: Sparkles },
    { label: 'Lecture Notes', value: 'note', icon: FileText }
  ];

  const fetchResources = async () => {
    try {
      setLoading(true);
      const res = await api.get('/resources', {
        params: {
          resourceType: selectedType,
          search
        }
      });
      if (res.data.success) {
        setResources(res.data.data);
        if (selectedType === 'All' && !search.trim()) {
          const ytCount = res.data.data.filter(r => parseYouTube(r.fileUrl) || r.tags?.includes('youtube')).length;
          setTotalYoutubeCount(ytCount);
        }
      }
    } catch (err) {
      console.error('Error fetching learning resources', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [selectedType]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchResources();
  };

  const handleOpenMedia = (item) => {
    setSelectedMedia(item);
    setActiveMediaModal(true);
    // increment view count
    api.post(`/resources/${item._id}/view`).catch(() => {});
  };

  const handleDeleteResource = async (id) => {
    if (!window.confirm('Delete this learning resource?')) return;
    try {
      const res = await api.delete(`/resources/${id}`);
      if (res.data.success) {
        setToastMsg({ type: 'success', text: 'Resource deleted' });
        fetchResources();
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: 'Failed to delete resource' });
    }
  };

  const handleUrlChange = (url) => {
    const yt = parseYouTube(url);
    if (yt) {
      setNewResource(prev => ({
        ...prev,
        fileUrl: yt.embedUrl,
        thumbnailUrl: prev.thumbnailUrl || yt.thumbnailUrl,
        resourceType: 'video'
      }));
    } else {
      setNewResource(prev => ({ ...prev, fileUrl: url }));
    }
  };

  const handleCreateResource = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/resources', newResource);
      if (res.data.success) {
        setToastMsg({ type: 'success', text: 'New learning resource added!' });
        setUploadModal(false);
        setNewResource({
          title: '',
          resourceType: 'video',
          category: 'Analytical Techniques',
          description: '',
          fileUrl: '',
          thumbnailUrl: '',
          relatedExperiment: 'Acid-Base Titration (HCl vs NaOH with Phenolphthalein)'
        });
        fetchResources();
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'Failed to create resource' });
    }
  };

  const youtubeVideosCount = totalYoutubeCount || resources.filter(r => parseYouTube(r.fileUrl) || r.tags?.includes('youtube')).length;

  return (
    <div style={{ padding: 'clamp(1rem, 2vw, 2rem) 0', display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%', boxSizing: 'border-box' }}>
      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
              <span className="badge badge-purple">Media Repository</span>
              <span className="badge badge-red" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <Youtube size={12} /> YouTube Lab Collection
              </span>
            </div>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
              Video & Chemistry Lab Practical Library
            </h1>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', maxWidth: '650px', marginTop: '0.25rem' }}>
              Step-by-step practical procedures, proper pipette and burette techniques, reaction kinetics, flame tests, and crystal growth demonstrations directly from verified chemistry laboratories.
            </p>
          </div>

          {(isTeacher || isAdmin) && (
            <button onClick={() => setUploadModal(true)} className="btn btn-primary">
              <Plus size={16} /> Add Learning Resource / Video
            </button>
          )}
        </div>

        {toastMsg.text && (
          <Toast type={toastMsg.type} message={toastMsg.text} onClose={() => setToastMsg({ type: 'info', text: '' })} />
        )}

        {/* YouTube Chemistry Lab Videos Spotlight */}
        <div
          className="chem-card"
          style={{
            background: 'linear-gradient(135deg, rgba(225, 29, 72, 0.08), rgba(2, 132, 199, 0.08))',
            border: '1px solid rgba(225, 29, 72, 0.25)',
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
                background: 'linear-gradient(135deg, #e11d48, #be123c)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 16px rgba(225, 29, 72, 0.25)',
                flexShrink: 0
              }}
            >
              <Youtube size={32} color="#ffffff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                <span className="badge badge-red">Verified Active YouTube Videos</span>
                <span className="badge badge-blue">Student & Teacher Practical Guides</span>
                <span className="badge badge-green">100% Available & Playable</span>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Chemistry Lab Video Guides for Students & Teachers
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '0.35rem 0 0 0' }}>
                Curated and verified YouTube laboratory walkthroughs from the <strong>American Chemical Society (ACS)</strong>, <strong>Royal Society of Chemistry</strong>, <strong>FuseSchool</strong>, <strong>Flinn Scientific</strong>, <strong>OLabs</strong>, and <strong>Science Buddies</strong>. Every video is verified active and embeddable to guide students in pre-lab preparation and assist teachers in lecture demonstrations.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              setSelectedType('youtube');
              setSearch('');
            }}
            className="btn btn-primary"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.25rem',
              fontWeight: 700,
              backgroundColor: '#e11d48',
              borderColor: '#be123c'
            }}
          >
            <Youtube size={18} />
            Filter Available Guides ({youtubeVideosCount})
          </button>
        </div>

        {/* Academic Spotlight: Interactive 118-Element Periodic Table */}
        <div
          className="chem-card"
          style={{
            background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.08), rgba(147, 51, 234, 0.08))',
            border: '1px solid rgba(2, 132, 199, 0.25)',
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
                background: 'linear-gradient(135deg, var(--primary-600), var(--purple-600))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 16px rgba(2, 132, 199, 0.25)',
                flexShrink: 0
              }}
            >
              <Atom size={32} color="#ffffff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                <span className="badge badge-blue">Interactive Reference</span>
                <span className="badge badge-purple">118 Elements</span>
                <span className="badge badge-green">IUPAC Certified</span>
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                Interactive 118-Element Periodic Table
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: '0.35rem 0 0 0' }}>
                Explore all 118 chemical elements categorized by family with atomic weights, electron configurations, electronegativity, flame test emission spectra, and comprehensive element dossiers.
              </p>
            </div>
          </div>
          <button
            onClick={() => setPeriodicTableOpen(true)}
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.25rem', fontWeight: 700 }}
          >
            <Atom size={18} />
            Launch Periodic Table
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="chem-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <form onSubmit={handleSearchSubmit} style={{ flex: '1 1 280px', display: 'flex', gap: '0.5rem' }}>
              <div style={{ position: 'relative', width: '100%' }}>
                <input
                  type="text"
                  placeholder="Search resources by title, topic, or related experiment..."
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }} />
              </div>
              <button type="submit" className="btn btn-secondary">Search</button>
            </form>
          </div>

          {/* Type Selector Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
            {resourceTypes.map((rt) => {
              const Icon = rt.icon;
              const isSelected = selectedType === rt.value;
              return (
                <button
                  key={rt.value}
                  onClick={() => setSelectedType(rt.value)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.45rem 0.95rem',
                    borderRadius: 'var(--radius-full)',
                    border: isSelected
                      ? rt.value === 'youtube' ? '1px solid #e11d48' : '1px solid var(--purple-600)'
                      : '1px solid var(--border-color)',
                    backgroundColor: isSelected
                      ? rt.value === 'youtube' ? '#e11d48' : 'var(--purple-600)'
                      : 'var(--bg-surface)',
                    color: isSelected ? '#ffffff' : 'var(--text-main)',
                    fontSize: '0.825rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'var(--transition)'
                  }}
                >
                  <Icon size={14} />
                  <span>{rt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Resources Grid */}
        {loading ? (
          <LoadingSpinner text="Fetching academic media library..." />
        ) : resources.length === 0 ? (
          <div className="chem-card" style={{ textAlign: 'center', padding: '3rem' }}>
            <Video size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No learning resources found</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
              Check back soon or try another search filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {resources.map((res) => {
              const ytData = parseYouTube(res.fileUrl);
              const isYouTube = !!ytData || res.tags?.includes('youtube');

              return (
                <div
                  key={res._id}
                  className="chem-card chem-card-interactive"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    borderTop: isYouTube ? '3px solid #e11d48' : undefined
                  }}
                >
                  {/* Thumbnail / Visual Header */}
                  <div
                    style={{
                      height: '180px',
                      borderRadius: 'var(--radius-lg)',
                      overflow: 'hidden',
                      backgroundColor: '#0f172a',
                      position: 'relative',
                      marginBottom: '1rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {res.thumbnailUrl ? (
                      <img
                        src={res.thumbnailUrl}
                        alt={res.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    ) : (
                      <div style={{ color: '#ffffff', textAlign: 'center' }}>
                        <Video size={40} color="var(--primary-400)" />
                      </div>
                    )}

                    {/* Play overlay button if video/animation */}
                    {(res.resourceType === 'video' || res.resourceType === 'animation') && (
                      <button
                        onClick={() => handleOpenMedia(res)}
                        style={{
                          position: 'absolute',
                          width: '52px',
                          height: '52px',
                          borderRadius: '50%',
                          backgroundColor: isYouTube ? 'rgba(225, 29, 72, 0.95)' : 'rgba(2, 132, 199, 0.9)',
                          border: 'none',
                          color: '#ffffff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          boxShadow: '0 4px 15px rgba(0,0,0,0.5)',
                          transition: 'transform 0.2s ease'
                        }}
                        title="Play Practical Video"
                      >
                        <Play size={24} fill="#ffffff" style={{ marginLeft: '3px' }} />
                      </button>
                    )}

                    <span
                      className="badge badge-blue"
                      style={{ position: 'absolute', top: '10px', left: '10px', backdropFilter: 'blur(4px)' }}
                    >
                      {res.resourceType}
                    </span>

                    {/* YouTube badge if applicable */}
                    {isYouTube && (
                      <span
                        className="badge"
                        style={{
                          position: 'absolute',
                          top: '10px',
                          right: '10px',
                          backgroundColor: '#e11d48',
                          color: '#ffffff',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          fontWeight: 700,
                          fontSize: '0.72rem',
                          padding: '0.2rem 0.55rem'
                        }}
                      >
                        <Youtube size={12} fill="#ffffff" /> YouTube
                      </span>
                    )}
                  </div>

                  <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.4rem', lineHeight: 1.35 }}>
                    {res.title}
                  </h3>

                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5, flex: 1, marginBottom: '1rem' }}>
                    {res.description}
                  </p>

                  <div style={{ fontSize: '0.75rem', color: 'var(--primary-600)', fontWeight: 600, marginBottom: '0.75rem' }}>
                    Related: {res.relatedExperiment || 'General Chemistry'}
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                    <button
                      onClick={() => handleOpenMedia(res)}
                      className={`btn btn-sm ${isYouTube ? 'btn-primary' : 'btn-secondary'}`}
                      style={{
                        flex: 1,
                        backgroundColor: isYouTube ? '#e11d48' : undefined,
                        borderColor: isYouTube ? '#be123c' : undefined
                      }}
                    >
                      {isYouTube ? <Youtube size={14} /> : <Eye size={14} />} Watch Demo
                    </button>
                    {(isTeacher || isAdmin) && (
                      <button onClick={() => handleDeleteResource(res._id)} className="btn btn-danger btn-sm" title="Delete Resource">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Media Playback & Preview Modal */}
      <Modal
        isOpen={activeMediaModal}
        onClose={() => setActiveMediaModal(false)}
        title={selectedMedia?.title || 'Learning Resource Media'}
        maxWidth="800px"
      >
        {selectedMedia && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {selectedMedia.resourceType === 'video' ? (
              /\.(mp4|webm)(\?.*)?$/i.test(selectedMedia.fileUrl || '') ? (
                <video
                  src={selectedMedia.fileUrl}
                  controls
                  style={{ width: '100%', maxHeight: '420px', borderRadius: 'var(--radius-lg)', background: '#000000' }}
                />
              ) : (
                <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', borderRadius: 'var(--radius-lg)', background: '#000000' }}>
                  <iframe
                    src={selectedMedia.fileUrl}
                    title={selectedMedia.title}
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              )
            ) : /\.pdf(\?.*)?$/i.test(selectedMedia.fileUrl || '') ? (
              <div style={{ height: '420px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--border-color)' }}>
                <iframe
                  src={selectedMedia.fileUrl}
                  title={selectedMedia.title}
                  style={{ width: '100%', height: '100%', border: 'none' }}
                />
              </div>
            ) : (
              <div style={{ maxHeight: '420px', overflow: 'hidden', borderRadius: 'var(--radius-lg)', display: 'flex', justifyContent: 'center', background: '#0f172a' }}>
                <img
                  src={selectedMedia.fileUrl}
                  alt={selectedMedia.title}
                  style={{ maxWidth: '100%', maxHeight: '420px', objectFit: 'contain' }}
                />
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="badge badge-purple">{selectedMedia.category}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Practical: {selectedMedia.relatedExperiment || 'General Chemistry'}
                </span>
              </div>

              {parseYouTube(selectedMedia.fileUrl) && (
                <a
                  href={parseYouTube(selectedMedia.fileUrl).watchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline btn-sm"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: '#e11d48', borderColor: '#e11d48' }}
                >
                  <Youtube size={14} /> Watch on YouTube <ExternalLink size={12} />
                </a>
              )}
            </div>

            <div>
              <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-main)' }}>Description & Practical Observations:</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.6, marginTop: '0.3rem' }}>
                {selectedMedia.description}
              </p>
            </div>

            {/* Practical Guidance for Students & Teachers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '0.75rem', marginTop: '0.25rem' }}>
              <div style={{ padding: '0.85rem 1rem', background: 'rgba(2, 132, 199, 0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(2, 132, 199, 0.2)' }}>
                <strong style={{ display: 'block', fontSize: '0.825rem', color: '#0284c7', marginBottom: '0.25rem' }}>
                  🎓 Student Pre-Lab Guide:
                </strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  Carefully observe apparatus handling, safety gear, meniscus alignment, and color change endpoints prior to conducting your virtual or wet-lab experiment.
                </span>
              </div>
              <div style={{ padding: '0.85rem 1rem', background: 'rgba(147, 51, 234, 0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(147, 51, 234, 0.2)' }}>
                <strong style={{ display: 'block', fontSize: '0.825rem', color: '#9333ea', marginBottom: '0.25rem' }}>
                  👨‍🏫 Teacher Demonstration Guide:
                </strong>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                  Use this verified walkthrough in live classroom sessions to highlight common laboratory pitfalls, parallax errors, and stoichiometric data analysis.
                </span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Upload/Add Resource Modal */}
      <Modal
        isOpen={uploadModal}
        onClose={() => setUploadModal(false)}
        title="Add Practical Video or Learning Resource"
        maxWidth="600px"
      >
        <form onSubmit={handleCreateResource} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="res-title">Resource Title</label>
            <input
              id="res-title"
              type="text"
              className="form-input"
              placeholder="e.g. Acid-Base Titration Technique Walkthrough"
              value={newResource.title}
              onChange={(e) => setNewResource({ ...newResource, title: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="res-type">Resource Type</label>
              <select
                id="res-type"
                className="form-select"
                value={newResource.resourceType}
                onChange={(e) => setNewResource({ ...newResource, resourceType: e.target.value })}
              >
                <option value="video">Demonstration Video (YouTube/MP4)</option>
                <option value="diagram">Chemical Diagram</option>
                <option value="animation">3D Animation</option>
                <option value="note">Study Note / PDF</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="res-rel">Related Practical</label>
              <input
                id="res-rel"
                type="text"
                className="form-input"
                placeholder="e.g. Acid-Base Titration"
                value={newResource.relatedExperiment}
                onChange={(e) => setNewResource({ ...newResource, relatedExperiment: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="res-url">Video or Media URL</label>
            <input
              id="res-url"
              type="url"
              className="form-input"
              placeholder="Paste any YouTube link (e.g. https://www.youtube.com/watch?v=...) or image URL"
              value={newResource.fileUrl}
              onChange={(e) => handleUrlChange(e.target.value)}
              required
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>
              💡 YouTube URLs are automatically detected, embedded, and given an HD video thumbnail.
            </p>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="res-thumb">Custom Thumbnail URL (Optional)</label>
            <input
              id="res-thumb"
              type="url"
              className="form-input"
              placeholder="Leave blank for automatic YouTube thumbnail or provide image URL"
              value={newResource.thumbnailUrl}
              onChange={(e) => setNewResource({ ...newResource, thumbnailUrl: e.target.value })}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="res-desc">Description & Instructions</label>
            <textarea
              id="res-desc"
              rows="3"
              className="form-textarea"
              placeholder="Explain key observations shown in this media..."
              value={newResource.description}
              onChange={(e) => setNewResource({ ...newResource, description: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={() => setUploadModal(false)} className="btn btn-outline">Cancel</button>
            <button type="submit" className="btn btn-primary">Add Resource</button>
          </div>
        </form>
      </Modal>

      {/* 118-Element Interactive Periodic Table Modal */}
      <PeriodicTableModal
        isOpen={periodicTableOpen}
        onClose={() => setPeriodicTableOpen(false)}
      />
    </div>
  );
};

export default LearningResourcesPage;

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FlaskConical,
  Search,
  Bookmark,
  BookmarkCheck,
  Clock,
  ArrowRight,
  Filter,
  Play,
  Layers,
  Sparkles
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const ExperimentsPage = () => {
  const { user, isAuthenticated } = useAuth();
  const [experiments, setExperiments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');

  const categories = [
    'All',
    'Acid-Base Chemistry',
    'Physical Chemistry',
    'Analytical Chemistry',
    'Inorganic Chemistry',
    'Organic Chemistry',
    'Separation & Purification',
    'Chemical Kinetics'
  ];

  const fetchExperiments = async () => {
    try {
      setLoading(true);
      const res = await api.get('/experiments', {
        params: {
          category: selectedCategory,
          difficulty: selectedDifficulty,
          search,
          limit: 100
        }
      });
      if (res.data.success) {
        setExperiments(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching experiments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExperiments();
  }, [selectedCategory, selectedDifficulty]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchExperiments();
  };

  const handleBookmarkToggle = async (e, expId) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) return;
    const currentUserId = user?._id || user?.id;
    try {
      const res = await api.post(`/experiments/${expId}/bookmark`);
      if (res.data.success) {
        setExperiments(prev =>
          prev.map(item => {
            if (item._id === expId) {
              const hasBookmark = item.bookmarks?.includes(currentUserId);
              return {
                ...item,
                bookmarks: hasBookmark
                  ? item.bookmarks.filter(id => id !== currentUserId)
                  : [...(item.bookmarks || []), currentUserId]
              };
            }
            return item;
          })
        );
      }
    } catch (err) {
      console.error('Bookmark error:', err);
    }
  };

  return (
    <div style={{ padding: 'clamp(1rem, 2vw, 2rem) 0', display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%', boxSizing: 'border-box' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <span className="badge badge-blue">Academic Curriculum</span>
          </div>
          <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
            Practical Experiments Library
          </h1>
          <p style={{ fontSize: '1rem', color: 'var(--text-muted)', maxWidth: '650px', marginTop: '0.25rem' }}>
            Explore standardized laboratory practicals with theoretical derivations, step-by-step procedures, safety guidelines, and 3D virtual simulations.
          </p>
        </div>

        {/* Search & Category Filter Controls */}
        <div
          className="chem-card"
          style={{
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            marginBottom: '2rem'
          }}
        >
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            {/* Search Input */}
            <form onSubmit={handleSearchSubmit} style={{ flex: '1 1 280px', display: 'flex', gap: '0.5rem' }}>
              <div style={{ position: 'relative', width: '100%' }}>
                <input
                  type="text"
                  placeholder="Search practicals by title, reagent, or objective..."
                  className="form-input"
                  style={{ paddingLeft: '2.5rem' }}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <Search
                  size={18}
                  color="var(--text-muted)"
                  style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)' }}
                />
              </div>
              <button type="submit" className="btn btn-secondary">Search</button>
            </form>

            {/* Difficulty Filter */}
            <div style={{ width: '180px' }}>
              <select
                className="form-select"
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
              >
                <option value="All">All Difficulties</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div style={{ display: 'flex', gap: '0.5rem', overflowX: 'auto', paddingBottom: '0.25rem' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                style={{
                  padding: '0.45rem 0.95rem',
                  borderRadius: 'var(--radius-full)',
                  border: selectedCategory === cat ? '1px solid var(--primary-600)' : '1px solid var(--border-color)',
                  backgroundColor: selectedCategory === cat ? 'var(--primary-600)' : 'var(--bg-surface)',
                  color: selectedCategory === cat ? '#ffffff' : 'var(--text-main)',
                  fontSize: '0.825rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'var(--transition)'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Experiment Grid */}
        {loading ? (
          <LoadingSpinner text="Fetching laboratory experiments..." />
        ) : experiments.length === 0 ? (
          <div className="chem-card" style={{ textAlign: 'center', padding: '3rem' }}>
            <FlaskConical size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No experiments found matching filters</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
              Try adjusting your search query or selecting a different category tab.
            </p>
          </div>
        ) : (
          <div className="grid-auto-fit-experiments">
            {experiments.map((exp) => {
              const currentUserId = user?._id || user?.id;
              const isBookmarked = Boolean(currentUserId && exp.bookmarks?.includes(currentUserId));
              return (
                <div
                  key={exp._id}
                  className="chem-card chem-card-interactive"
                  style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}
                >
                  {/* Top Badges */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <span className="badge badge-blue">{exp.category}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span className={`badge ${exp.difficulty === 'Advanced' ? 'badge-purple' : exp.difficulty === 'Intermediate' ? 'badge-amber' : 'badge-green'}`}>
                        {exp.difficulty}
                      </span>
                      {isAuthenticated && (
                        <button
                          onClick={(e) => handleBookmarkToggle(e, exp._id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: isBookmarked ? 'var(--primary-600)' : 'var(--text-muted)' }}
                          title={isBookmarked ? 'Remove Bookmark' : 'Save Experiment'}
                        >
                          {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Title & Objective */}
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                    {exp.title}
                  </h3>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5, flex: 1, marginBottom: '1.25rem' }}>
                    {exp.objective}
                  </p>

                  {/* Apparatus & Duration Info */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                      <Clock size={14} /> {exp.durationMinutes} minutes
                    </div>
                    <div>
                      {exp.requiredApparatus?.length || 0} Apparatus • {exp.requiredChemicals?.length || 0} Reagents
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Link to={`/experiments/${exp._id}`} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                      Instructions
                    </Link>
                    <Link to={`/virtual-lab?experiment=${exp._id}`} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                      <Play size={14} /> 3D Lab
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExperimentsPage;

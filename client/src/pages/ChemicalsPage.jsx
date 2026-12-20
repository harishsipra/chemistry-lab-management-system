import React, { useState, useEffect } from 'react';
import {
  Atom,
  Search,
  Plus,
  ShieldAlert,
  ExternalLink,
  Info,
  Trash2,
  Edit,
  HeartHandshake,
  AlertTriangle
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

const ChemicalsPage = () => {
  const { user, isTeacher, isAdmin } = useAuth();
  const [chemicals, setChemicals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedHazard, setSelectedHazard] = useState('All');

  // Modals
  const [selectedChemical, setSelectedChemical] = useState(null);
  const [chemicalDetailsModal, setChemicalDetailsModal] = useState(false);
  const [createModal, setCreateModal] = useState(false);
  const [toastMsg, setToastMsg] = useState({ type: 'info', text: '' });

  // New Chemical Form State
  const [newChem, setNewChem] = useState({
    name: '',
    formula: '',
    commonName: '',
    casNumber: '',
    category: 'Acid',
    physicalState: 'Liquid',
    color: 'Colorless',
    density: '1.0 g/cm³',
    molecularWeight: '',
    hazardLevel: 'Moderate',
    storageGuidance: 'Store in dedicated cabinet.',
    hazardSymbols: ['Corrosive'],
    sdsLink: ''
  });

  const categories = [
    'All',
    'Acid',
    'Base',
    'Salt',
    'Indicator',
    'Organic Solvent',
    'Inorganic Reagent',
    'Oxidizing Agent'
  ];

  const fetchChemicals = async () => {
    try {
      setLoading(true);
      const res = await api.get('/chemicals', {
        params: {
          category: selectedCategory,
          hazard: selectedHazard,
          search,
          limit: 100
        }
      });
      if (res.data.success) {
        setChemicals(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch chemicals', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChemicals();
  }, [selectedCategory, selectedHazard]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchChemicals();
  };

  const handleViewChemical = (chem) => {
    setSelectedChemical(chem);
    setChemicalDetailsModal(true);
  };

  const handleDeleteChemical = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete "${name}" from the inventory?`)) return;
    try {
      const res = await api.delete(`/chemicals/${id}`);
      if (res.data.success) {
        setToastMsg({ type: 'success', text: 'Chemical removed from database' });
        fetchChemicals();
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: 'Failed to delete chemical record' });
    }
  };

  const handleCreateChemical = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/chemicals', newChem);
      if (res.data.success) {
        setToastMsg({ type: 'success', text: `Added ${res.data.data.name} to chemical inventory!` });
        setCreateModal(false);
        fetchChemicals();
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'Failed to add chemical' });
    }
  };

  return (
    <div style={{ padding: 'clamp(1rem, 2vw, 2rem) 0', display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%', boxSizing: 'border-box' }}>
      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <span className="badge badge-blue" style={{ marginBottom: '0.4rem' }}>Reference Database</span>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
              Chemical Reagents Inventory & SDS
            </h1>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', maxWidth: '650px', marginTop: '0.25rem' }}>
              Search scientific properties, molecular formulas, GHS hazards, storage regulations, and emergency first aid references.
            </p>
          </div>

          {(isTeacher || isAdmin) && (
            <button onClick={() => setCreateModal(true)} className="btn btn-primary">
              <Plus size={16} /> Add Chemical Record
            </button>
          )}
        </div>

        {toastMsg.text && (
          <Toast type={toastMsg.type} message={toastMsg.text} onClose={() => setToastMsg({ type: 'info', text: '' })} />
        )}

        {/* Filter Controls */}
        <div className="chem-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <form onSubmit={handleSearchSubmit} style={{ flex: '1 1 280px', display: 'flex', gap: '0.5rem' }}>
              <div style={{ position: 'relative', width: '100%' }}>
                <input
                  type="text"
                  placeholder="Search by chemical name, formula (e.g. HCl), or CAS..."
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

        {/* Chemicals Grid */}
        {loading ? (
          <LoadingSpinner text="Searching chemical database..." />
        ) : chemicals.length === 0 ? (
          <div className="chem-card" style={{ textAlign: 'center', padding: '3rem' }}>
            <Atom size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No chemicals found</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
              Try searching with a different formula or category.
            </p>
          </div>
        ) : (
          <div className="grid-auto-fit-experiments">
            {chemicals.map((chem) => (
              <div key={chem._id} className="chem-card chem-card-interactive" style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span className="badge badge-blue">{chem.category}</span>
                  <span className="badge badge-purple">{chem.physicalState}</span>
                </div>

                <div style={{ marginBottom: '0.5rem' }}>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>
                    {chem.name}
                  </h3>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--primary-600)', fontFamily: 'var(--font-mono)', marginTop: '0.2rem' }}>
                    {chem.formula}
                  </div>
                </div>

                {chem.commonName && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                    Commonly: {chem.commonName}
                  </div>
                )}

                {/* Hazards Badges */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.25rem', flex: 1 }}>
                  {chem.hazardSymbols?.map((h, i) => (
                    <span key={i} className="badge badge-red" style={{ fontSize: '0.7rem' }}>
                      <AlertTriangle size={12} /> {h}
                    </span>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                  <button onClick={() => handleViewChemical(chem)} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                    <Info size={14} /> Full SDS & Safety
                  </button>
                  {(isTeacher || isAdmin) && (
                    <button onClick={() => handleDeleteChemical(chem._id, chem.name)} className="btn btn-danger btn-sm" title="Delete Chemical">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chemical Full Details & SDS Modal */}
      <Modal
        isOpen={chemicalDetailsModal}
        onClose={() => setChemicalDetailsModal(false)}
        title="Chemical Safety Data Sheet (SDS) Reference"
        maxWidth="680px"
      >
        {selectedChemical && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <span className="badge badge-blue">{selectedChemical.category}</span>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.2rem' }}>
                  {selectedChemical.name}
                </h2>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary-600)', fontFamily: 'var(--font-mono)' }}>
                  {selectedChemical.formula}
                </div>
              </div>
              <div style={{ textAlign: 'right', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                CAS: <strong>{selectedChemical.casNumber}</strong>
                <div>MW: {selectedChemical.molecularWeight || 'N/A'}</div>
              </div>
            </div>

            {/* Properties Table */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', background: 'var(--bg-subtle)', padding: '0.75rem', borderRadius: 'var(--radius-lg)' }}>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Physical State</div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{selectedChemical.physicalState}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Color / Appearance</div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{selectedChemical.color || 'Colorless'}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Density</div>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{selectedChemical.density}</div>
              </div>
            </div>

            {/* Storage Guidance */}
            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.25rem' }}>
                Safe Storage & Containment Guidelines:
              </h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                {selectedChemical.storageGuidance}
              </p>
            </div>

            {/* First Aid Measures */}
            {selectedChemical.firstAidGuidance && (
              <div style={{ padding: '1rem', background: '#fffbeb', borderRadius: 'var(--radius-lg)', border: '1px solid #fef08a' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#b45309', fontWeight: 700, fontSize: '0.95rem', marginBottom: '0.5rem' }}>
                  <HeartHandshake size={18} /> Emergency First Aid Protocols
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.825rem', color: '#92400e' }}>
                  {selectedChemical.firstAidGuidance.eyes && (
                    <div><strong>Eye Contact:</strong> {selectedChemical.firstAidGuidance.eyes}</div>
                  )}
                  {selectedChemical.firstAidGuidance.skin && (
                    <div><strong>Skin Contact:</strong> {selectedChemical.firstAidGuidance.skin}</div>
                  )}
                  {selectedChemical.firstAidGuidance.inhalation && (
                    <div><strong>Inhalation:</strong> {selectedChemical.firstAidGuidance.inhalation}</div>
                  )}
                  {selectedChemical.firstAidGuidance.ingestion && (
                    <div><strong>Ingestion:</strong> {selectedChemical.firstAidGuidance.ingestion}</div>
                  )}
                </div>
              </div>
            )}

            {selectedChemical.sdsLink && (
              <a
                href={selectedChemical.sdsLink}
                target="_blank"
                rel="noreferrer"
                className="btn btn-outline btn-sm"
                style={{ width: 'fit-content' }}
              >
                <ExternalLink size={14} /> View Official PubChem / SDS Record
              </a>
            )}
          </div>
        )}
      </Modal>

      {/* Add Chemical Modal for Teacher/Admin */}
      <Modal
        isOpen={createModal}
        onClose={() => setCreateModal(false)}
        title="Add Chemical Reagent to Inventory"
        maxWidth="620px"
      >
        <form onSubmit={handleCreateChemical} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="chem-name">Chemical Name</label>
              <input
                id="chem-name"
                type="text"
                className="form-input"
                placeholder="e.g. Potassium Iodide"
                value={newChem.name}
                onChange={(e) => setNewChem({ ...newChem, name: e.target.value })}
                required
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="chem-formula">Chemical Formula</label>
              <input
                id="chem-formula"
                type="text"
                className="form-input"
                placeholder="e.g. KI"
                value={newChem.formula}
                onChange={(e) => setNewChem({ ...newChem, formula: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="chem-cat">Category</label>
              <select
                id="chem-cat"
                className="form-select"
                value={newChem.category}
                onChange={(e) => setNewChem({ ...newChem, category: e.target.value })}
              >
                <option value="Acid">Acid</option>
                <option value="Base">Base</option>
                <option value="Salt">Salt</option>
                <option value="Indicator">Indicator</option>
                <option value="Organic Solvent">Organic Solvent</option>
                <option value="Inorganic Reagent">Inorganic Reagent</option>
                <option value="Oxidizing Agent">Oxidizing Agent</option>
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="chem-cas">CAS Number</label>
              <input
                id="chem-cas"
                type="text"
                className="form-input"
                placeholder="e.g. 7681-11-0"
                value={newChem.casNumber}
                onChange={(e) => setNewChem({ ...newChem, casNumber: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="chem-storage">Storage Instructions</label>
            <input
              id="chem-storage"
              type="text"
              className="form-input"
              placeholder="e.g. Keep tightly sealed away from light and oxidizers."
              value={newChem.storageGuidance}
              onChange={(e) => setNewChem({ ...newChem, storageGuidance: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={() => setCreateModal(false)} className="btn btn-outline">Cancel</button>
            <button type="submit" className="btn btn-primary">Save to Chemical Inventory</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ChemicalsPage;

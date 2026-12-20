import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Wrench,
  Search,
  Plus,
  Play,
  ShieldAlert,
  Info,
  CheckCircle2,
  Trash2,
  FlaskConical,
  Flame,
  Scale
} from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import Toast from '../components/Toast';
import LoadingSpinner from '../components/LoadingSpinner';

const EquipmentPage = () => {
  const { user, isTeacher, isAdmin } = useAuth();
  const [equipmentList, setEquipmentList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Modals
  const [inspectItem, setInspectItem] = useState(null);
  const [inspectModal, setInspectModal] = useState(false);
  const [createModal, setCreateModal] = useState(false);
  const [toastMsg, setToastMsg] = useState({ type: 'info', text: '' });

  const [newItem, setNewItem] = useState({
    name: '',
    category: 'Glassware',
    purpose: '',
    howUsed: '',
    precautions: '',
    capacityOrSize: '250 mL',
    material: 'Borosilicate Glass 3.3',
    availableQuantity: 20
  });

  const categories = [
    'All',
    'Glassware',
    'Heating & Support',
    'Measurement & Sensors',
    'Handling & Transfer',
    'Safety & Protection'
  ];

  const fetchEquipment = async () => {
    try {
      setLoading(true);
      const res = await api.get('/equipment', {
        params: {
          category: selectedCategory,
          search,
          limit: 100
        }
      });
      if (res.data.success) {
        setEquipmentList(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load equipment', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEquipment();
  }, [selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchEquipment();
  };

  const handleOpenInspect = (item) => {
    setInspectItem(item);
    setInspectModal(true);
  };

  const handleDeleteEquipment = async (id, name) => {
    if (!window.confirm(`Delete ${name} from apparatus inventory?`)) return;
    try {
      const res = await api.delete(`/equipment/${id}`);
      if (res.data.success) {
        setToastMsg({ type: 'success', text: 'Apparatus removed from inventory' });
        fetchEquipment();
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: 'Failed to delete apparatus' });
    }
  };

  const handleCreateEquipment = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/equipment', newItem);
      if (res.data.success) {
        setToastMsg({ type: 'success', text: `Added ${res.data.data.name} to equipment library!` });
        setCreateModal(false);
        setNewItem({
          name: '',
          category: 'Glassware',
          purpose: '',
          howUsed: '',
          precautions: '',
          capacityOrSize: '250 mL',
          material: 'Borosilicate Glass 3.3',
          availableQuantity: 20
        });
        fetchEquipment();
      }
    } catch (err) {
      setToastMsg({ type: 'error', text: err.response?.data?.message || 'Failed to add equipment' });
    }
  };

  return (
    <div style={{ padding: 'clamp(1rem, 2vw, 2rem) 0', display: 'flex', flexDirection: 'column', gap: '1.5rem', width: '100%', boxSizing: 'border-box' }}>
      <div className="container">
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
          <div>
            <span className="badge badge-cyan" style={{ marginBottom: '0.4rem' }}>Apparatus & Tools</span>
            <h1 style={{ fontSize: '2.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
              Laboratory Equipment & 3D Apparatus
            </h1>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', maxWidth: '650px', marginTop: '0.25rem' }}>
              Inspect physical apparatus, operational procedures, safety precautions, and interactive 3D virtual representations.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/virtual-lab" className="btn btn-secondary">
              <Play size={16} /> Open 3D Workbench
            </Link>
            {(isTeacher || isAdmin) && (
              <button onClick={() => setCreateModal(true)} className="btn btn-primary">
                <Plus size={16} /> Add Apparatus
              </button>
            )}
          </div>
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
                  placeholder="Search apparatus by name or purpose..."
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

        {/* Equipment Grid */}
        {loading ? (
          <LoadingSpinner text="Loading laboratory apparatus inventory..." />
        ) : equipmentList.length === 0 ? (
          <div className="chem-card" style={{ textAlign: 'center', padding: '3rem' }}>
            <Wrench size={48} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
            <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>No apparatus found</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '0.4rem' }}>
              Try searching with another keyword or selecting a different category.
            </p>
          </div>
        ) : (
          <div className="grid-auto-fit-experiments">
            {equipmentList.map((item) => (
              <div key={item._id} className="chem-card chem-card-interactive" style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span className="badge badge-cyan">{item.category}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    Qty: {item.availableQuantity} in stock
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-md)', background: 'var(--primary-100)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <FlaskConical size={20} color="var(--primary-600)" />
                  </div>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-main)' }}>
                      {item.name}
                    </h3>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {item.material} • {item.capacityOrSize}
                    </div>
                  </div>
                </div>

                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.5, flex: 1, margin: '0.5rem 0 1rem' }}>
                  {item.purpose}
                </p>

                <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                  <button onClick={() => handleOpenInspect(item)} className="btn btn-secondary btn-sm" style={{ flex: 1 }}>
                    <Info size={14} /> Usage & Safety
                  </button>
                  <Link to="/virtual-lab" className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                    View in 3D
                  </Link>
                  {(isTeacher || isAdmin) && (
                    <button onClick={() => handleDeleteEquipment(item._id, item.name)} className="btn btn-danger btn-sm" title="Delete Apparatus">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Equipment Inspect Modal */}
      <Modal
        isOpen={inspectModal}
        onClose={() => setInspectModal(false)}
        title="Apparatus Operational & Safety Reference"
        maxWidth="640px"
      >
        {inspectItem && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <span className="badge badge-cyan">{inspectItem.category}</span>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.3rem' }}>
                {inspectItem.name}
              </h2>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Material: {inspectItem.material} • Specification: {inspectItem.capacityOrSize}
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>Primary Purpose:</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5, marginTop: '0.2rem' }}>
                {inspectItem.purpose}
              </p>
            </div>

            <div>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-main)' }}>Standard Operating Technique:</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5, marginTop: '0.2rem' }}>
                {inspectItem.howUsed}
              </p>
            </div>

            <div style={{ padding: '0.85rem', background: '#fffbeb', borderRadius: 'var(--radius-lg)', border: '1px solid #fef08a' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#b45309', fontWeight: 700, fontSize: '0.9rem' }}>
                <ShieldAlert size={16} /> Important Handling Precautions:
              </div>
              <p style={{ fontSize: '0.85rem', color: '#92400e', marginTop: '0.3rem', lineHeight: 1.4 }}>
                {inspectItem.precautions}
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
              <Link to="/virtual-lab" className="btn btn-primary btn-sm">
                Open in 3D Simulator
              </Link>
              <button onClick={() => setInspectModal(false)} className="btn btn-outline btn-sm">
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Equipment Modal */}
      <Modal
        isOpen={createModal}
        onClose={() => setCreateModal(false)}
        title="Register New Laboratory Apparatus"
        maxWidth="600px"
      >
        <form onSubmit={handleCreateEquipment} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="eq-name">Equipment Name</label>
            <input
              id="eq-name"
              type="text"
              className="form-input"
              placeholder="e.g. Volumetric Flask 500 mL"
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="eq-cat">Category</label>
              <select
                id="eq-cat"
                className="form-select"
                value={newItem.category}
                onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
              >
                <option value="Glassware">Glassware</option>
                <option value="Heating & Support">Heating & Support</option>
                <option value="Measurement & Sensors">Measurement & Sensors</option>
                <option value="Handling & Transfer">Handling & Transfer</option>
                <option value="Safety & Protection">Safety & Protection</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="eq-qty">Available Stock</label>
              <input
                id="eq-qty"
                type="number"
                className="form-input"
                value={newItem.availableQuantity}
                onChange={(e) => setNewItem({ ...newItem, availableQuantity: Number(e.target.value) })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="eq-mat">Material</label>
              <input
                id="eq-mat"
                type="text"
                className="form-input"
                placeholder="e.g. Borosilicate Glass 3.3"
                value={newItem.material}
                onChange={(e) => setNewItem({ ...newItem, material: e.target.value })}
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label" htmlFor="eq-size">Capacity / Size</label>
              <input
                id="eq-size"
                type="text"
                className="form-input"
                placeholder="e.g. 250 mL"
                value={newItem.capacityOrSize}
                onChange={(e) => setNewItem({ ...newItem, capacityOrSize: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="eq-purp">Purpose</label>
            <textarea
              id="eq-purp"
              rows="2"
              className="form-textarea"
              placeholder="Describe its role in chemistry practicals..."
              value={newItem.purpose}
              onChange={(e) => setNewItem({ ...newItem, purpose: e.target.value })}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="eq-how">Standard Operating Technique</label>
            <textarea
              id="eq-how"
              rows="2"
              className="form-textarea"
              placeholder="Explain how students properly operate this apparatus..."
              value={newItem.howUsed}
              onChange={(e) => setNewItem({ ...newItem, howUsed: e.target.value })}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label" htmlFor="eq-prec">Precautions</label>
            <textarea
              id="eq-prec"
              rows="2"
              className="form-textarea"
              placeholder="Safety measures when handling..."
              value={newItem.precautions}
              onChange={(e) => setNewItem({ ...newItem, precautions: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" onClick={() => setCreateModal(false)} className="btn btn-outline">Cancel</button>
            <button type="submit" className="btn btn-primary">Save Apparatus</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default EquipmentPage;

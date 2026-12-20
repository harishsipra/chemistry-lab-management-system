import React, { useState, useMemo } from 'react';
import {
  Search,
  X,
  Atom,
  Flame,
  Layers,
  Sparkles,
  Info,
  ExternalLink,
  ChevronRight,
  Filter
} from 'lucide-react';
import { elements, categories } from '../data/periodicTableData';

const PeriodicTableModal = ({ isOpen, onClose, onSelectElement }) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedState, setSelectedState] = useState('all');
  const [activeElement, setActiveElement] = useState(elements[0]); // Default to Hydrogen (1)

  // Filter logic
  const filteredElements = useMemo(() => {
    return elements.filter((el) => {
      const matchesSearch =
        el.name.toLowerCase().includes(search.toLowerCase()) ||
        el.symbol.toLowerCase().includes(search.toLowerCase()) ||
        el.number.toString().includes(search);
      const matchesCategory =
        selectedCategory === 'all' || el.category === selectedCategory;
      const matchesState =
        selectedState === 'all' || el.state === selectedState;
      return matchesSearch && matchesCategory && matchesState;
    });
  }, [search, selectedCategory, selectedState]);

  if (!isOpen) return null;

  // Build grid coordinate map for main table (Periods 1-7, Groups 1-18)
  // Lanthanides (57-71) and Actinides (89-103) are placed in separate bottom rows
  const getGridPosition = (el) => {
    // Lanthanides (La 57 to Lu 71) -> row 8, columns 4 to 18 (display offset)
    if (el.number >= 57 && el.number <= 71) {
      return {
        gridRow: 9,
        gridColumn: el.number - 57 + 4
      };
    }
    // Actinides (Ac 89 to Lr 103) -> row 9, columns 4 to 18
    if (el.number >= 89 && el.number <= 103) {
      return {
        gridRow: 10,
        gridColumn: el.number - 89 + 4
      };
    }
    // Standard elements
    return {
      gridRow: el.period,
      gridColumn: el.group
    };
  };

  const getElementCategoryColor = (catKey) => {
    return categories[catKey] || {
      name: 'Other',
      color: '#64748b',
      bg: 'rgba(100, 116, 139, 0.15)',
      border: '#475569'
    };
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        animation: 'fadeIn 0.2s ease-out'
      }}
      onClick={onClose}
    >
      <div
        className="chem-card chem-glass"
        style={{
          width: 'min(98vw, 1560px)',
          maxWidth: '1560px',
          height: 'min(94vh, 920px)',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'var(--bg-card)',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border-color)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          overflow: 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* MODAL HEADER */}
        <div
          style={{
            padding: '1rem 1.5rem',
            borderBottom: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            flexWrap: 'wrap',
            background: 'var(--bg-surface)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: 'var(--radius-lg)',
                background: 'linear-gradient(135deg, var(--primary-600), var(--cyan-500))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)'
              }}
            >
              <Atom size={22} color="#ffffff" />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
                  Interactive Periodic Table of Elements
                </h2>
                <span className="badge badge-blue" style={{ fontSize: '0.7rem' }}>
                  118 Elements
                </span>
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
                Standard IUPAC arrangement • Electronic configurations, atomic masses & flame test colors
              </p>
            </div>
          </div>

          {/* Quick Search & Filters */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', width: '240px' }}>
              <input
                type="text"
                placeholder="Search symbol, name, or #..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-input"
                style={{ paddingLeft: '2.2rem', paddingRight: '0.8rem', fontSize: '0.85rem' }}
              />
              <Search
                size={16}
                color="var(--text-muted)"
                style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)' }}
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  style={{
                    position: 'absolute',
                    right: '0.5rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-muted)'
                  }}
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Category Filter Dropdown */}
            <select
              className="form-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{ width: 'auto', fontSize: '0.85rem' }}
            >
              <option value="all">All Chemical Families</option>
              {Object.entries(categories).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.name}
                </option>
              ))}
            </select>

            {/* State Filter Dropdown */}
            <select
              className="form-select"
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              style={{ width: 'auto', fontSize: '0.85rem' }}
            >
              <option value="all">All States</option>
              <option value="solid">Solid</option>
              <option value="liquid">Liquid</option>
              <option value="gas">Gas</option>
              <option value="synthetic">Synthetic</option>
            </select>

            {/* Close Button */}
            <button
              onClick={onClose}
              className="btn btn-secondary btn-sm"
              style={{ padding: '0.45rem', borderRadius: '50%' }}
              title="Close Periodic Table"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* MAIN BODY: SPLIT VIEW (PERIODIC GRID ON LEFT + ELEMENT DOSSIER ON RIGHT) */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* LEFT: 18-COLUMN PERIODIC TABLE GRID VIEWPORT */}
          <div
            style={{
              flex: 1,
              overflow: 'auto',
              padding: '1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              backgroundColor: 'var(--bg-main)'
            }}
          >
            {/* Color Category Badges Legend */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.5rem',
                fontSize: '0.72rem',
                paddingBottom: '0.5rem',
                borderBottom: '1px solid var(--border-color)'
              }}
            >
              {Object.entries(categories).map(([key, cat]) => {
                const isActive = selectedCategory === key;
                return (
                  <button
                    key={key}
                    onClick={() => setSelectedCategory(selectedCategory === key ? 'all' : key)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      padding: '0.2rem 0.55rem',
                      borderRadius: 'var(--radius-full)',
                      backgroundColor: isActive ? cat.color : cat.bg,
                      color: isActive ? '#ffffff' : cat.color,
                      border: `1px solid ${cat.border}`,
                      cursor: 'pointer',
                      fontWeight: 600,
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: isActive ? '#ffffff' : cat.color
                      }}
                    />
                    {cat.name}
                  </button>
                );
              })}
            </div>

            {/* THE PERIODIC GRID */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(18, minmax(clamp(30px, 2.4vw, 52px), 1fr))',
                gridTemplateRows: 'repeat(10, minmax(clamp(34px, 2.7vw, 54px), auto))',
                gap: 'clamp(2px, 0.3vw, 4px)',
                minWidth: 'clamp(580px, 62vw, 960px)',
                margin: '0 auto',
                width: '100%'
              }}
            >
              {/* Group Numbers Header (1 to 18) */}
              {[...Array(18)].map((_, i) => (
                <div
                  key={`group-${i + 1}`}
                  style={{
                    gridColumn: i + 1,
                    gridRow: 1,
                    textAlign: 'center',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    alignSelf: 'end',
                    paddingBottom: '2px'
                  }}
                >
                  {i + 1}
                </div>
              ))}

              {/* Lanthanide Placeholder Tile in row 6 column 3 */}
              <div
                style={{
                  gridRow: 7,
                  gridColumn: 3,
                  border: '1px dashed #ec4899',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'rgba(236, 72, 153, 0.08)',
                  color: '#ec4899',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
                onClick={() => setSelectedCategory('lanthanide')}
                title="Lanthanide Series 57-71"
              >
                <span>57-71</span>
                <span>La-Lu</span>
              </div>

              {/* Actinide Placeholder Tile in row 7 column 3 */}
              <div
                style={{
                  gridRow: 8,
                  gridColumn: 3,
                  border: '1px dashed #f43f5e',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: 'rgba(244, 63, 94, 0.08)',
                  color: '#f43f5e',
                  fontSize: '0.68rem',
                  fontWeight: 700,
                  cursor: 'pointer'
                }}
                onClick={() => setSelectedCategory('actinide')}
                title="Actinide Series 89-103"
              >
                <span>89-103</span>
                <span>Ac-Lr</span>
              </div>

              {/* Series Separator Label Row */}
              <div
                style={{
                  gridRow: 9,
                  gridColumn: '1 / span 3',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  paddingRight: '0.5rem',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: '#ec4899'
                }}
              >
                * Lanthanides
              </div>

              <div
                style={{
                  gridRow: 10,
                  gridColumn: '1 / span 3',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  paddingRight: '0.5rem',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: '#f43f5e'
                }}
              >
                ** Actinides
              </div>

              {/* Element Tiles */}
              {elements.map((el) => {
                const pos = getGridPosition(el);
                // Adjust main rows down by 1 because row 1 is for group headers
                const adjustedRow =
                  el.number >= 57 && el.number <= 71
                    ? 9
                    : el.number >= 89 && el.number <= 103
                    ? 10
                    : el.period + 1;

                const catInfo = getElementCategoryColor(el.category);
                const isSelected = activeElement?.number === el.number;
                const isMatch = filteredElements.some((x) => x.number === el.number);

                return (
                  <div
                    key={el.number}
                    onClick={() => {
                      setActiveElement(el);
                      if (onSelectElement) onSelectElement(el);
                    }}
                    onMouseEnter={() => setActiveElement(el)}
                    style={{
                      gridRow: adjustedRow,
                      gridColumn: pos.gridColumn,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      padding: '3px 4px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: isSelected
                        ? catInfo.color
                        : isMatch
                        ? catInfo.bg
                        : 'rgba(255, 255, 255, 0.02)',
                      border: isSelected
                        ? `2px solid #ffffff`
                        : isMatch
                        ? `1px solid ${catInfo.border}`
                        : '1px solid rgba(255, 255, 255, 0.05)',
                      color: isSelected
                        ? '#ffffff'
                        : isMatch
                        ? 'var(--text-main)'
                        : 'var(--text-muted)',
                      opacity: isMatch ? 1 : 0.25,
                      cursor: 'pointer',
                      transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
                      transform: isSelected ? 'scale(1.12)' : 'scale(1)',
                      zIndex: isSelected ? 5 : 1,
                      boxShadow: isSelected
                        ? `0 6px 16px ${catInfo.color}88`
                        : 'none',
                      userSelect: 'none'
                    }}
                    title={`${el.number} - ${el.name} (${el.symbol})\nCategory: ${catInfo.name}\nAtomic Mass: ${el.atomicMass}`}
                  >
                    {/* Top Row: Atomic Number + Flame badge if applicable */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        lineHeight: 1
                      }}
                    >
                      <span
                        style={{
                          fontSize: '0.62rem',
                          fontWeight: 700,
                          opacity: isSelected ? 1 : 0.7
                        }}
                      >
                        {el.number}
                      </span>
                      {el.flameColor && (
                        <Flame
                          size={10}
                          color={isSelected ? '#ffffff' : '#f59e0b'}
                          title={`Flame Test: ${el.flameColor}`}
                        />
                      )}
                    </div>

                    {/* Middle: Element Symbol */}
                    <div
                      style={{
                        textAlign: 'center',
                        fontSize: 'clamp(0.72rem, 0.9vw, 1rem)',
                        fontWeight: 900,
                        lineHeight: 1.1,
                        letterSpacing: '-0.02em',
                        color: isSelected ? '#ffffff' : catInfo.color
                      }}
                    >
                      {el.symbol}
                    </div>

                    {/* Bottom: Name & Mass */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        textAlign: 'center',
                        lineHeight: 1
                      }}
                    >
                      <span
                        style={{
                          fontSize: 'clamp(0.42rem, 0.48vw, 0.52rem)',
                          fontWeight: 600,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          opacity: 0.9
                        }}
                      >
                        {el.name}
                      </span>
                      <span
                        style={{
                          fontSize: 'clamp(0.38rem, 0.44vw, 0.48rem)',
                          opacity: 0.65,
                          fontFamily: 'monospace'
                        }}
                      >
                        {el.atomicMass}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT: COMPREHENSIVE ELEMENT DOSSIER CARD */}
          {activeElement && (
            <div
              style={{
                width: 'clamp(250px, 22vw, 360px)',
                flexShrink: 0,
                borderLeft: '1px solid var(--border-color)',
                backgroundColor: 'var(--bg-card)',
                padding: 'clamp(1rem, 1.5vw, 1.5rem)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
                overflowY: 'auto'
              }}
            >
              {/* Top Hero Badge of Active Element */}
              {(() => {
                const cat = getElementCategoryColor(activeElement.category);
                return (
                  <div
                    style={{
                      padding: '1.25rem',
                      borderRadius: 'var(--radius-lg)',
                      background: `linear-gradient(135deg, ${cat.color}22, ${cat.color}08)`,
                      border: `1.5px solid ${cat.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '1rem',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    <div
                      style={{
                        width: '68px',
                        height: '68px',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: cat.color,
                        color: '#ffffff',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: `0 8px 20px ${cat.color}55`,
                        flexShrink: 0
                      }}
                    >
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, lineHeight: 1 }}>
                        {activeElement.number}
                      </span>
                      <span style={{ fontSize: '1.8rem', fontWeight: 900, lineHeight: 1 }}>
                        {activeElement.symbol}
                      </span>
                    </div>

                    <div style={{ flex: 1 }}>
                      <span
                        className="badge"
                        style={{
                          backgroundColor: cat.bg,
                          color: cat.color,
                          border: `1px solid ${cat.border}`,
                          fontSize: '0.68rem',
                          marginBottom: '0.2rem'
                        }}
                      >
                        {cat.name}
                      </span>
                      <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-main)', margin: 0 }}>
                        {activeElement.name}
                      </h3>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        Mass: {activeElement.atomicMass} u
                      </span>
                    </div>
                  </div>
                );
              })()}

              {/* Flame Test Alert (If Element has characteristic flame color) */}
              {activeElement.flameColor && (
                <div
                  style={{
                    padding: '0.75rem 1rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: '#fffbeb',
                    border: '1px solid #fef3c7',
                    color: '#b45309',
                    fontSize: '0.85rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <Flame size={18} color="#f59e0b" />
                  <div>
                    <span style={{ fontWeight: 700, display: 'block', fontSize: '0.78rem', textTransform: 'uppercase' }}>
                      Analytical Flame Test
                    </span>
                    <strong>{activeElement.flameColor}</strong> flame emission
                  </div>
                </div>
              )}

              {/* Chemical & Physical Properties Grid */}
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                  Electronic & Physical Data
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.5rem',
                    fontSize: '0.825rem'
                  }}
                >
                  <div style={{ padding: '0.6rem', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-md)' }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem' }}>Period / Group</span>
                    <strong style={{ color: 'var(--text-main)' }}>Period {activeElement.period}, Group {activeElement.group}</strong>
                  </div>
                  <div style={{ padding: '0.6rem', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-md)' }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem' }}>Standard State</span>
                    <strong style={{ color: 'var(--text-main)', textTransform: 'capitalize' }}>{activeElement.state}</strong>
                  </div>
                  <div style={{ padding: '0.6rem', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', gridColumn: 'span 2' }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem' }}>Electron Configuration</span>
                    <strong style={{ color: 'var(--primary-600)', fontFamily: 'monospace' }}>{activeElement.electronConfig}</strong>
                  </div>
                  <div style={{ padding: '0.6rem', backgroundColor: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', gridColumn: 'span 2' }}>
                    <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.7rem' }}>Electronegativity (Pauling)</span>
                    <strong style={{ color: 'var(--text-main)' }}>{activeElement.electronegativity ?? 'Not measured'}</strong>
                  </div>
                </div>
              </div>

              {/* Academic Overview Summary */}
              <div>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  Laboratory Description
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
                  {activeElement.summary}
                </p>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: 'auto' }}>
                <a
                  href={`https://en.wikipedia.org/wiki/${encodeURIComponent(activeElement.name)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <ExternalLink size={14} /> Full Wikipedia Monograph
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PeriodicTableModal;

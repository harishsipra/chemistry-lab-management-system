import React, { useEffect } from 'react';
import { X } from 'lucide-react';

const Modal = ({ isOpen, onClose, title, children, maxWidth = '550px', variant = 'default' }) => {
  const isDark = variant === 'dark';
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'auto';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(4px)'
      }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        style={{
          width: '100%',
          maxWidth,
          backgroundColor: isDark ? '#0f172a' : 'var(--bg-surface)',
          color: isDark ? '#e2e8f0' : 'var(--text-main)',
          border: isDark ? '1px solid rgba(255, 255, 255, 0.14)' : '1px solid var(--border-color)',
          borderRadius: 'var(--radius-xl)',
          boxShadow: isDark ? '0 24px 60px rgba(0, 0, 0, 0.65)' : 'var(--shadow-xl)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '90vh'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '1.1rem 1.5rem',
            borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid var(--border-color)',
            background: isDark ? '#090e1a' : 'var(--bg-subtle)'
          }}
        >
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: isDark ? '#f8fafc' : 'var(--text-main)' }}>
            {title}
          </h3>
          <button
            onClick={onClose}
            aria-label="Close modal"
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: isDark ? '#94a3b8' : 'var(--text-muted)',
              display: 'flex',
              padding: '0.25rem',
              borderRadius: 'var(--radius-md)'
            }}
          >
            <X size={20} />
          </button>
        </div>
        <div style={{ padding: '1.5rem', overflowY: 'auto' }}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;

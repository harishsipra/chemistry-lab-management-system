import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const Toast = ({ type = 'info', message, onClose }) => {
  if (!message) return null;

  const icons = {
    success: <CheckCircle2 size={18} color="#15803d" />,
    warning: <AlertTriangle size={18} color="#b45309" />,
    error: <AlertCircle size={18} color="#b91c1c" />,
    info: <Info size={18} color="#0369a1" />
  };

  const bgStyles = {
    success: { background: '#f0fdf4', borderColor: '#bbf7d0', color: '#166534' },
    warning: { background: '#fffbeb', borderColor: '#fde68a', color: '#92400e' },
    error: { background: '#fef2f2', borderColor: '#fecaca', color: '#991b1b' },
    info: { background: '#f0f9ff', borderColor: '#bae6fd', color: '#075985' }
  };

  const currentStyle = bgStyles[type] || bgStyles.info;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.75rem 1rem',
        borderRadius: 'var(--radius-lg)',
        border: `1px solid ${currentStyle.borderColor}`,
        backgroundColor: currentStyle.background,
        color: currentStyle.color,
        fontSize: '0.9rem',
        fontWeight: 500,
        gap: '0.75rem',
        marginBottom: '1rem',
        boxShadow: 'var(--shadow-sm)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
        {icons[type]}
        <span>{message}</span>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', display: 'flex' }}
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export default Toast;

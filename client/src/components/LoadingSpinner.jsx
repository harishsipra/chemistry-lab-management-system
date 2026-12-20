import React from 'react';
import { FlaskConical } from 'lucide-react';

const LoadingSpinner = ({ text = 'Loading laboratory data...', size = 36 }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', gap: '1rem' }}>
      <div style={{ position: 'relative', width: size + 16, height: size + 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: '3px solid var(--primary-100)',
            borderTopColor: 'var(--primary-500)',
            animation: 'spin 1s linear infinite'
          }}
        />
        <FlaskConical size={size} color="var(--primary-600)" style={{ animation: 'pulse 1.5s ease-in-out infinite' }} />
      </div>
      {text && (
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>
          {text}
        </p>
      )}
      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 0.6; transform: scale(0.95); } 50% { opacity: 1; transform: scale(1.05); } }
      `}</style>
    </div>
  );
};

export default LoadingSpinner;

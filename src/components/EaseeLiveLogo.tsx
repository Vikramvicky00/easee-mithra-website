import React from 'react';

interface EaseeLiveLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  variant?: 'light' | 'dark';
}

export const EaseeLiveLogo: React.FC<EaseeLiveLogoProps> = ({
  size = 'md',
  showSubtitle = true,
  variant = 'light'
}) => {
  const iconHeight = size === 'sm' ? 34 : size === 'lg' ? 52 : 44;
  const titleSize = size === 'sm' ? 20 : size === 'lg' ? 30 : 25;
  const subSize = size === 'sm' ? 8.5 : size === 'lg' ? 11.5 : 10;

  return (
    <div style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: size === 'sm' ? 8 : 11,
      userSelect: 'none',
      textDecoration: 'none',
      ...(variant === 'dark'
        ? {
            background: '#ffffff',
            padding: '7px 14px',
            borderRadius: 12,
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.18)'
          }
        : {})
    }}>
      <img
        src="/easee-mitra-icon.png"
        alt="EaSee Mitra icon"
        style={{
          height: iconHeight,
          width: 'auto',
          display: 'block',
          objectFit: 'contain',
          flexShrink: 0
        }}
      />
      <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', lineHeight: 1 }}>
        <span style={{
          fontFamily: "'Plus Jakarta Sans', 'Inter', system-ui, sans-serif",
          fontSize: titleSize,
          fontWeight: 800,
          letterSpacing: '-0.03em',
          lineHeight: 1.05,
          whiteSpace: 'nowrap'
        }}>
          <span style={{ color: '#13275e' }}>Ea</span>
          <span style={{ color: '#00a1be' }}>See </span>
          <span style={{ color: '#007b8b' }}>Mitra</span>
        </span>
        {showSubtitle && (
          <span style={{
            fontFamily: "'Inter', system-ui, sans-serif",
            fontSize: subSize,
            fontWeight: 700,
            letterSpacing: '0.18em',
            color: '#475569',
            textTransform: 'uppercase',
            marginTop: 3,
            whiteSpace: 'nowrap'
          }}>
            Healthcare CRM
          </span>
        )}
      </div>
    </div>
  );
};

export const EaseeMitraLogo = EaseeLiveLogo;

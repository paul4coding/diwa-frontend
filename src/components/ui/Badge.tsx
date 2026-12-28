import React from 'react';
import './Badge.css';

type BrandType = 'MG' | 'ISUZU' | 'CHEVROLET' | 'BAIC';

interface BadgeProps {
  children?: React.ReactNode;
  label?: string; // Gardé pour compatibilité
  brand?: BrandType;
  variant?: 'brand' | 'success' | 'warning' | 'error' | 'danger' | 'info' | 'primary' | 'neutral' | 'outline';
  size?: 'sm' | 'md';
  className?: string;
  style?: React.CSSProperties;
}

const Badge: React.FC<BadgeProps> = ({ 
  children,
  label, 
  brand, 
  variant = 'brand',
  size = 'md',
  className = '',
  style
}) => {
  const baseClass = 'diwa-badge';
  const variantClass = brand ? `diwa-badge--brand-${brand.toLowerCase()}` : `diwa-badge--${variant}`;

  return (
    <span className={`${baseClass} ${variantClass} ${size === 'sm' ? 'diwa-badge--sm' : ''} ${className}`} style={style}>
      {children || label}
    </span>
  );
};

export default Badge;

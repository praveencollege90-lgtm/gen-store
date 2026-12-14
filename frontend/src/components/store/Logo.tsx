import { Link } from 'react-router-dom';

/** The basket mark on its own, sized by its parent. */
export function BasketMark({ accent = '#f3c76b' }: { accent?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M10 13.5l4-6.5M22 13.5l-4-6.5" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M5 13.5h22l-2.2 10.6a2.6 2.6 0 0 1-2.6 2.1H9.8a2.6 2.6 0 0 1-2.6-2.1z" fill="#faf7f0" />
      <path d="M12 17.5v5M16 17.5v5M20 17.5v5" stroke="#1f5c45" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

interface LogoProps {
  variant?: 'dark' | 'light';
  showTagline?: boolean;
  to?: string;
}

/** Rangar GenStore logo: basket mark + wordmark. */
export function Logo({ variant = 'dark', showTagline = true, to = '/' }: LogoProps) {
  return (
    <Link
      to={to}
      className={`rg-logo ${variant === 'light' ? 'rg-logo--light' : ''}`}
      aria-label="Rangar GenStore home"
    >
      <span className="rg-logo-mark">
        <BasketMark />
      </span>
      <span className="rg-logo-text">
        <span className="rg-logo-name">
          Rangar <span>GenStore</span>
        </span>
        {showTagline && <span className="rg-logo-tag">Everyday essentials</span>}
      </span>
    </Link>
  );
}

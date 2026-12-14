import { ReactNode, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Eye, EyeOff, LucideIcon } from 'lucide-react';
import { ImageWithFallback } from '../figma/ImageWithFallback';
import { Logo } from './Logo';

const AUTH_IMAGE = 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&q=80';

interface AuthLayoutProps {
  heading: string;
  intro: string;
  points: string[];
  children: ReactNode;
}

/** Split screen used by the login and signup pages. */
export function AuthLayout({ heading, intro, points, children }: AuthLayoutProps) {
  return (
    <div className="rg-auth">
      <aside className="rg-auth-art">
        <ImageWithFallback src={AUTH_IMAGE} alt="" />
        <Logo variant="light" />
        <div>
          <h2>{heading}</h2>
          <p>{intro}</p>
          <ul className="rg-auth-points">
            {points.map((point) => (
              <li key={point}>
                <CheckCircle2 aria-hidden="true" /> {point}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <main className="rg-auth-panel">
        <div className="rg-auth-top">
          <span className="rg-hide-wide">
            <Logo showTagline={false} />
          </span>
          <Link to="/" className="rg-btn rg-btn--ghost rg-btn--sm" style={{ marginLeft: 'auto' }}>
            <ArrowLeft /> Back to store
          </Link>
        </div>
        <div className="rg-auth-form">{children}</div>
      </main>
    </div>
  );
}

interface AuthFieldProps {
  id: string;
  label: string;
  icon: LucideIcon;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  hint?: ReactNode;
}

/** Labelled input with a leading icon; password fields get a show/hide toggle. */
export function AuthField({ id, label, icon: Icon, type = 'text', hint, onChange, ...rest }: AuthFieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';

  return (
    <div className="rg-field">
      <label htmlFor={id} className="rg-label">
        {label}
      </label>
      <div className="rg-input-icon">
        <Icon aria-hidden="true" />
        <input
          id={id}
          type={isPassword && visible ? 'text' : type}
          className={`rg-input ${isPassword ? 'has-toggle' : ''}`}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={hint ? `${id}-hint` : undefined}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            className="rg-pw-toggle"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-pressed={visible}
          >
            {visible ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>
      {hint && (
        <span id={`${id}-hint`} className="rg-hint">
          {hint}
        </span>
      )}
    </div>
  );
}

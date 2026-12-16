import { ReactNode } from 'react';
import { LucideIcon, RefreshCw, WifiOff } from 'lucide-react';

interface EmptyProps {
  icon: LucideIcon;
  title: string;
  text: ReactNode;
  children?: ReactNode;
}

/** Centred message for empty lists, missing pages and errors. */
export function Empty({ icon: Icon, title, text, children }: EmptyProps) {
  return (
    <div className="rg-empty">
      <div className="rg-empty-icon"><Icon /></div>
      <h2>{title}</h2>
      <p>{text}</p>
      {children && <div className="rg-empty-actions">{children}</div>}
    </div>
  );
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <Empty icon={WifiOff} title="This didn't load" text={message}>
      <button type="button" className="rg-btn rg-btn--primary" onClick={onRetry}>
        <RefreshCw /> Try again
      </button>
    </Empty>
  );
}

/** Grey boxes shown while a page loads. */
export function PageSkeleton({ heights = [320, 320] }: { heights?: number[] }) {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="rg-skel" style={{ height: 40, width: 260, maxWidth: '100%', marginBottom: 28 }} />
      <div style={{ display: 'grid', gap: 20 }}>
        {heights.map((height, i) => (
          <div key={i} className="rg-skel" style={{ height, borderRadius: 18 }} />
        ))}
      </div>
    </div>
  );
}

/** Store page frame: cream background and the centred column. */
export function Page({ children, narrow }: { children: ReactNode; narrow?: boolean }) {
  return (
    <div className="rg-page">
      <div className="rg-container" style={narrow ? { maxWidth: 880 } : undefined}>{children}</div>
    </div>
  );
}

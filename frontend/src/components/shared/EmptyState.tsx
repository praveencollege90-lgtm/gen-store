import { ReactNode } from 'react';
import { Button } from '../ui/button';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionButton?: {
    label: string;
    onClick: () => void;
  };
  children?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, actionButton, children }: EmptyStateProps) {
  return (
    <div className="empty-state flex flex-col items-center justify-center py-12 px-4 text-center">
      {/* Icon */}
      {Icon && (
        <div className="empty-state-icon-wrapper w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <Icon className="empty-state-icon w-10 h-10 text-gray-400" />
        </div>
      )}

      {/* Title */}
      <h3 className="empty-state-title mb-2">{title}</h3>

      {/* Description */}
      {description && <p className="empty-state-description text-gray-600 mb-6 max-w-md">{description}</p>}

      {/* Action Button */}
      {actionButton && (
        <Button onClick={actionButton.onClick} className="empty-state-action">
          {actionButton.label}
        </Button>
      )}

      {/* Custom Content */}
      {children && <div className="empty-state-children mt-4">{children}</div>}
    </div>
  );
}

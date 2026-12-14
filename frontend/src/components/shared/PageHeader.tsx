import { ReactNode } from 'react';
import { Button } from '../ui/button';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actionButton?: {
    label: string;
    onClick: () => void;
    icon?: ReactNode;
  };
}

export function PageHeader({ title, subtitle, actionButton }: PageHeaderProps) {
  return (
    <div className="page-header mb-8">
      <div className="page-header-content flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Title and Subtitle */}
        <div className="page-header-text">
          <h1 className="page-header-title">{title}</h1>
          {subtitle && <p className="page-header-subtitle text-gray-600 mt-2">{subtitle}</p>}
        </div>

        {/* Action Button */}
        {actionButton && (
          <Button onClick={actionButton.onClick} className="page-header-action">
            {actionButton.icon && <span className="page-header-action-icon mr-2">{actionButton.icon}</span>}
            {actionButton.label}
          </Button>
        )}
      </div>
    </div>
  );
}

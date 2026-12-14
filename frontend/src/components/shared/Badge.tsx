import { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md' | 'lg';
}

export function Badge({ children, variant = 'default', size = 'md' }: BadgeProps) {
  const variantClasses = {
    default: 'badge-default bg-gray-100 text-gray-700',
    primary: 'badge-primary bg-blue-100 text-blue-700',
    success: 'badge-success bg-green-100 text-green-700',
    warning: 'badge-warning bg-yellow-100 text-yellow-700',
    danger: 'badge-danger bg-red-100 text-red-700',
    info: 'badge-info bg-cyan-100 text-cyan-700',
  };

  const sizeClasses = {
    sm: 'badge-sm text-xs px-2 py-0.5',
    md: 'badge-md text-sm px-2.5 py-1',
    lg: 'badge-lg text-base px-3 py-1.5',
  };

  return (
    <span className={`badge inline-flex items-center rounded-full ${variantClasses[variant]} ${sizeClasses[size]}`}>
      {children}
    </span>
  );
}

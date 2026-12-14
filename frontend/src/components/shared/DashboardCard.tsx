import { Card, CardContent } from '../ui/card';
import { LucideIcon } from 'lucide-react';

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  iconColor?: 'blue' | 'green' | 'orange' | 'red' | 'purple';
  trend?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
}

export function DashboardCard({
  title,
  value,
  icon: Icon,
  iconColor = 'blue',
  trend,
  trendDirection = 'neutral',
}: DashboardCardProps) {
  const iconColorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    orange: 'bg-orange-100 text-orange-600',
    red: 'bg-red-100 text-red-600',
    purple: 'bg-purple-100 text-purple-600',
  };

  const trendColorClasses = {
    up: 'text-green-600',
    down: 'text-red-600',
    neutral: 'text-gray-600',
  };

  return (
    <Card className="dashboard-card">
      <CardContent className="dashboard-card-content p-6">
        {/* Card Header */}
        <div className="dashboard-card-header flex items-center justify-between mb-4">
          {/* Icon */}
          <div
            className={`dashboard-card-icon-wrapper w-12 h-12 rounded-lg flex items-center justify-center ${iconColorClasses[iconColor]}`}
          >
            <Icon className="dashboard-card-icon w-6 h-6" />
          </div>

          {/* Trend */}
          {trend && (
            <span className={`dashboard-card-trend text-sm ${trendColorClasses[trendDirection]}`}>
              {trend}
            </span>
          )}
        </div>

        {/* Card Body */}
        <div className="dashboard-card-body">
          <p className="dashboard-card-title text-gray-500 text-sm mb-1">{title}</p>
          <h2 className="dashboard-card-value">{value}</h2>
        </div>
      </CardContent>
    </Card>
  );
}

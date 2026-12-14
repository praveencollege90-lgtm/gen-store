import { Card, CardContent } from '../ui/card';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  iconBgColor?: string;
  iconColor?: string;
  change?: number;
  changeLabel?: string;
  subtitle?: string;
}

export function StatsCard({
  title,
  value,
  icon: Icon,
  iconBgColor = 'bg-blue-100',
  iconColor = 'text-blue-600',
  change,
  changeLabel,
  subtitle,
}: StatsCardProps) {
  const isPositiveChange = change !== undefined && change >= 0;

  return (
    <Card className="stats-card">
      <CardContent className="stats-card-content p-6">
        {/* Card Header with Icon and Change */}
        <div className="stats-card-header flex items-start justify-between mb-4">
          {/* Icon */}
          <div className={`stats-card-icon-wrapper w-12 h-12 rounded-lg flex items-center justify-center ${iconBgColor}`}>
            <Icon className={`stats-card-icon w-6 h-6 ${iconColor}`} />
          </div>

          {/* Change Indicator */}
          {change !== undefined && (
            <div className="stats-card-change flex items-center gap-1">
              {isPositiveChange ? (
                <TrendingUp className={`w-4 h-4 ${isPositiveChange ? 'text-green-600' : 'text-red-600'}`} />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-600" />
              )}
              <span className={`text-sm ${isPositiveChange ? 'text-green-600' : 'text-red-600'}`}>
                {isPositiveChange ? '+' : ''}
                {change}%
              </span>
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="stats-card-body">
          <p className="stats-card-title text-gray-500 text-sm mb-1">{title}</p>
          <h2 className="stats-card-value mb-2">{value}</h2>
          
          {/* Subtitle or Change Label */}
          {(subtitle || changeLabel) && (
            <p className="stats-card-subtitle text-xs text-gray-500">
              {changeLabel || subtitle}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

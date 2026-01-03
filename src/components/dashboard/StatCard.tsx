import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  delay?: number;
}

const variantStyles = {
  default: 'bg-card',
  primary: 'bg-primary text-primary-foreground',
  success: 'bg-status-available text-primary-foreground',
  warning: 'bg-status-reserved text-primary-foreground',
  danger: 'bg-status-dirty text-primary-foreground',
};

const iconStyles = {
  default: 'bg-muted text-foreground',
  primary: 'bg-primary-foreground/20 text-primary-foreground',
  success: 'bg-primary-foreground/20 text-primary-foreground',
  warning: 'bg-primary-foreground/20 text-primary-foreground',
  danger: 'bg-primary-foreground/20 text-primary-foreground',
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'default',
  delay = 0,
}: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className={cn(
        'rounded-xl p-5 shadow-md card-hover',
        variantStyles[variant]
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p
            className={cn(
              'text-sm font-medium',
              variant === 'default' ? 'text-muted-foreground' : 'opacity-80'
            )}
          >
            {title}
          </p>
          <h3 className="text-3xl font-bold mt-2">{value}</h3>
          {subtitle && (
            <p
              className={cn(
                'text-sm mt-1',
                variant === 'default' ? 'text-muted-foreground' : 'opacity-70'
              )}
            >
              {subtitle}
            </p>
          )}
          {trend && (
            <div className="flex items-center gap-1 mt-2">
              <span
                className={cn(
                  'text-sm font-medium',
                  trend.isPositive ? 'text-status-available' : 'text-status-dirty'
                )}
              >
                {trend.isPositive ? '+' : ''}{trend.value}%
              </span>
              <span className={cn('text-xs', variant === 'default' ? 'text-muted-foreground' : 'opacity-60')}>
                vs last week
              </span>
            </div>
          )}
        </div>
        <div className={cn('w-12 h-12 rounded-lg flex items-center justify-center', iconStyles[variant])}>
          <Icon size={24} />
        </div>
      </div>
    </motion.div>
  );
}

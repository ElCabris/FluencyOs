'use client';

import { motion } from 'framer-motion';
import { type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: { value: number; label: string };
  className?: string;
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
  index?: number;
}

const VARIANT_STYLES = {
  default: 'border-border',
  primary: 'border-fluency-500/30 bg-fluency-950/20',
  success: 'border-emerald-500/30 bg-emerald-950/20',
  warning: 'border-amber-500/30 bg-amber-950/20',
  danger: 'border-red-500/30 bg-red-950/20',
};

const ICON_STYLES = {
  default: 'bg-muted text-muted-foreground',
  primary: 'bg-fluency-500/20 text-fluency-400',
  success: 'bg-emerald-500/20 text-emerald-400',
  warning: 'bg-amber-500/20 text-amber-400',
  danger: 'bg-red-500/20 text-red-400',
};

export function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  className,
  variant = 'default',
  index = 0,
}: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className={cn(
        'relative overflow-hidden rounded-xl border bg-card p-5 shadow-sm',
        VARIANT_STYLES[variant],
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-2xl font-bold tracking-tight">{value}</p>
          {subtitle && (
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          )}
        </div>
        <div className={cn('rounded-lg p-2.5', ICON_STYLES[variant])}>
          <Icon className="h-5 w-5" />
        </div>
      </div>

      {trend && (
        <div className="mt-4 flex items-center gap-1.5">
          <span
            className={cn(
              'text-xs font-medium',
              trend.value >= 0 ? 'text-emerald-500' : 'text-red-500',
            )}
          >
            {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%
          </span>
          <span className="text-xs text-muted-foreground">{trend.label}</span>
        </div>
      )}

      {/* Subtle glow effect */}
      <div
        className={cn(
          'pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-10 blur-2xl',
          variant === 'primary' && 'bg-fluency-500',
          variant === 'success' && 'bg-emerald-500',
          variant === 'warning' && 'bg-amber-500',
          variant === 'danger' && 'bg-red-500',
        )}
      />
    </motion.div>
  );
}

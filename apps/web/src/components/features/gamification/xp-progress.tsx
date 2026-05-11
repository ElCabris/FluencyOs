'use client';

import { motion } from 'framer-motion';
import { Zap, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

const XP_PER_LEVEL = 500;

function getLevelFromXp(xp: number): { level: number; current: number; needed: number; percent: number } {
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const current = xp % XP_PER_LEVEL;
  const needed = XP_PER_LEVEL;
  return { level, current, needed, percent: Math.round((current / needed) * 100) };
}

interface XpProgressProps {
  totalXp: number;
  className?: string;
  compact?: boolean;
}

export function XpProgress({ totalXp, className, compact = false }: XpProgressProps) {
  const { level, current, needed, percent } = getLevelFromXp(totalXp);

  if (compact) {
    return (
      <div className={cn('flex items-center gap-2', className)}>
        <div className="flex items-center gap-1 text-sm font-semibold text-fluency-400">
          <Zap className="h-3.5 w-3.5" />
          <span>Lv.{level}</span>
        </div>
        <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${percent}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-fluency-600 to-fluency-400"
          />
        </div>
        <span className="text-xs text-muted-foreground">{current}/{needed}</span>
      </div>
    );
  }

  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-fluency-500/20 text-fluency-400">
            <Zap className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold">Level {level}</p>
            <p className="text-xs text-muted-foreground">{totalXp.toLocaleString()} total XP</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium">{current} / {needed} XP</p>
          <p className="text-xs text-muted-foreground">to level {level + 1}</p>
        </div>
      </div>

      <div className="relative h-3 rounded-full bg-muted overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.2 }}
          className="h-full rounded-full bg-gradient-to-r from-fluency-700 via-fluency-500 to-fluency-300"
        />
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.15) 0%, transparent 100%)',
          }}
        />
      </div>
    </div>
  );
}

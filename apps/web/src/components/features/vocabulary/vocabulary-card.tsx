'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Volume2, RotateCcw, Tag, Star, ChevronDown } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { VocabularyItem, LearningStatus } from '@/types';

const STATUS_CONFIG: Record<LearningStatus, { label: string; className: string }> = {
  new: { label: 'New', className: 'bg-sky-500/20 text-sky-400 border-sky-500/30' },
  learning: { label: 'Learning', className: 'bg-amber-500/20 text-amber-400 border-amber-500/30' },
  mastered: { label: 'Mastered', className: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' },
  forgotten: { label: 'Forgotten', className: 'bg-red-500/20 text-red-400 border-red-500/30' },
};

interface VocabularyCardProps {
  item: VocabularyItem;
  onToggleFavorite?: (id: string) => void;
  onPlayAudio?: (url: string) => void;
  className?: string;
}

export function VocabularyCard({
  item,
  onToggleFavorite,
  onPlayAudio,
  className,
}: VocabularyCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const status = STATUS_CONFIG[item.status];
  const retentionPct = Math.round(item.retentionRate * 100);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        'group relative overflow-hidden rounded-xl border border-border bg-card transition-all',
        'hover:border-fluency-500/40 hover:shadow-md hover:shadow-fluency-500/5',
        className,
      )}
    >
      <div className="p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-semibold truncate">{item.word}</h3>
              {item.ipa && (
                <span className="text-xs text-muted-foreground font-mono">{item.ipa}</span>
              )}
              {item.cefrLevel && (
                <Badge variant="outline" className="text-xs px-1.5 py-0">
                  {item.cefrLevel}
                </Badge>
              )}
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">{item.translation}</p>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {item.audioUrl && (
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
                onClick={() => onPlayAudio?.(item.audioUrl!)}
                aria-label="Play pronunciation"
              >
                <Volume2 className="h-3.5 w-3.5" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => onToggleFavorite?.(item.id)}
              aria-label={item.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Heart
                className={cn(
                  'h-3.5 w-3.5 transition-colors',
                  item.isFavorite ? 'fill-red-500 text-red-500' : 'text-muted-foreground',
                )}
              />
            </Button>
          </div>
        </div>

        {/* Status & retention */}
        <div className="mt-3 flex items-center gap-2 flex-wrap">
          <span
            className={cn(
              'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium',
              status.className,
            )}
          >
            {status.label}
          </span>

          {item.reviewCount > 0 && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <RotateCcw className="h-3 w-3" />
              {item.reviewCount} reviews · {retentionPct}% retention
            </span>
          )}

          {item.tags.length > 0 && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Tag className="h-3 w-3" />
              {item.tags.slice(0, 2).join(', ')}
              {item.tags.length > 2 && ` +${item.tags.length - 2}`}
            </span>
          )}
        </div>

        {/* Retention bar */}
        {item.reviewCount > 0 && (
          <div className="mt-2 h-1 w-full rounded-full bg-muted overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${retentionPct}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className={cn(
                'h-full rounded-full',
                retentionPct >= 80 ? 'bg-emerald-500' :
                retentionPct >= 50 ? 'bg-amber-500' : 'bg-red-500',
              )}
            />
          </div>
        )}
      </div>

      {/* Expandable examples */}
      {item.examples.length > 0 && (
        <>
          <button
            className="flex w-full items-center justify-between border-t border-border px-4 py-2 text-xs text-muted-foreground hover:text-foreground transition-colors"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
          >
            <span>{item.examples.length} example{item.examples.length !== 1 ? 's' : ''}</span>
            <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', isExpanded && 'rotate-180')} />
          </button>

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <ul className="space-y-1.5 px-4 pb-3">
                  {item.examples.map((ex, i) => (
                    <li key={i} className="text-xs text-muted-foreground italic border-l-2 border-fluency-500/40 pl-2">
                      {ex}
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </motion.div>
  );
}

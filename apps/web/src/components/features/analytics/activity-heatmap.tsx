'use client';

import { useMemo } from 'react';
import CalendarHeatmap from 'react-calendar-heatmap';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';
import { format, subYears } from 'date-fns';
import { cn } from '@/lib/utils';

interface HeatmapData {
  date: string;
  value: number; // minutes
}

interface ActivityHeatmapProps {
  data: HeatmapData[];
  className?: string;
}

function getColorClass(value: number | null): string {
  if (!value || value === 0) return 'fill-muted/30';
  if (value < 15) return 'fill-fluency-900/60';
  if (value < 30) return 'fill-fluency-700/70';
  if (value < 60) return 'fill-fluency-500/80';
  if (value < 120) return 'fill-fluency-400';
  return 'fill-fluency-300';
}

export function ActivityHeatmap({ data, className }: ActivityHeatmapProps) {
  const dataMap = useMemo(
    () => new Map(data.map((d) => [d.date, d.value])),
    [data],
  );

  const endDate = new Date();
  const startDate = subYears(endDate, 1);

  return (
    <div className={cn('w-full', className)}>
      <TooltipProvider>
        <CalendarHeatmap
          startDate={startDate}
          endDate={endDate}
          values={data.map((d) => ({ date: d.date, count: d.value }))}
          classForValue={(value) => getColorClass(value?.count ?? null)}
          tooltipDataAttrs={(value: any) => ({
            'data-date': value.date,
            'data-value': value.count,
          })}
          showWeekdayLabels
          gutterSize={3}
        />
      </TooltipProvider>

      <div className="mt-3 flex items-center justify-end gap-1.5">
        <span className="text-xs text-muted-foreground">Less</span>
        {[0, 15, 30, 60, 120].map((v) => (
          <div
            key={v}
            className={cn('h-3 w-3 rounded-sm', getColorClass(v === 0 ? 0 : v + 1))}
          />
        ))}
        <span className="text-xs text-muted-foreground">More</span>
      </div>
    </div>
  );
}

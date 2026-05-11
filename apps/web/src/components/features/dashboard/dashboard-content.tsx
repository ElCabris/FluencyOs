'use client';

import { useQuery } from '@tanstack/react-query';
import {
  Clock, BookOpen, Brain, Flame, Target, TrendingUp, Zap, BarChart2,
} from 'lucide-react';
import { StatsCard } from './stats-card';
import { ActivityHeatmap } from '../analytics/activity-heatmap';
import { XpProgress } from '../gamification/xp-progress';
import { useLanguageStore } from '@/lib/stores/language.store';
import { useAuthStore } from '@/lib/stores/auth.store';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDuration } from '@/lib/utils/format';

function useDashboardData(userId: string, languageId?: string) {
  return useQuery({
    queryKey: ['analytics', userId, languageId, 'month'],
    queryFn: async () => {
      // Would call apiClient.get('/analytics', { params: { languageId, period: 'month' } })
      // Returning mock data for structure demonstration
      return {
        summary: {
          totalStudyHours: 42.5,
          totalWords: 847,
          masteredWords: 312,
          currentStreak: 14,
          longestStreak: 31,
          totalReviews: 2183,
          averageAccuracy: 78,
        },
        heatmapData: Array.from({ length: 365 }, (_, i) => ({
          date: new Date(Date.now() - (364 - i) * 86400000).toISOString().split('T')[0],
          value: Math.random() > 0.4 ? Math.floor(Math.random() * 120) : 0,
        })),
        skillDistribution: [
          { skill: 'vocabulary', seconds: 54000, percentage: 35 },
          { skill: 'reading', seconds: 36000, percentage: 23 },
          { skill: 'listening', seconds: 27000, percentage: 17 },
          { skill: 'writing', seconds: 18000, percentage: 12 },
          { skill: 'grammar', seconds: 20000, percentage: 13 },
        ],
      };
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function DashboardContent() {
  const { user } = useAuthStore();
  const { activeLanguage } = useLanguageStore();
  const { data, isLoading } = useDashboardData(user?.id ?? '', activeLanguage?.id);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-8 p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">
          {greeting}, {user?.displayName?.split(' ')[0] ?? 'learner'} 👋
        </h1>
        <p className="text-muted-foreground">
          {activeLanguage
            ? `Tracking your ${activeLanguage.name} learning progress`
            : 'Select a language to start tracking'}
        </p>
      </div>

      {/* XP Progress */}
      {user?.stats && (
        <div className="max-w-md">
          <XpProgress totalXp={user.stats.totalXp} />
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))
        ) : (
          <>
            <StatsCard
              title="Study Time"
              value={`${data?.summary.totalStudyHours}h`}
              subtitle="this month"
              icon={Clock}
              variant="primary"
              trend={{ value: 12, label: 'vs last month' }}
              index={0}
            />
            <StatsCard
              title="Words Learned"
              value={data?.summary.totalWords ?? 0}
              subtitle={`${data?.summary.masteredWords} mastered`}
              icon={BookOpen}
              variant="success"
              trend={{ value: 8, label: 'vs last month' }}
              index={1}
            />
            <StatsCard
              title="Study Streak"
              value={`${data?.summary.currentStreak} days`}
              subtitle={`Best: ${data?.summary.longestStreak} days`}
              icon={Flame}
              variant="warning"
              index={2}
            />
            <StatsCard
              title="Accuracy"
              value={`${data?.summary.averageAccuracy}%`}
              subtitle={`${data?.summary.totalReviews.toLocaleString()} reviews`}
              icon={Brain}
              variant="default"
              trend={{ value: 3, label: 'vs last month' }}
              index={3}
            />
          </>
        )}
      </div>

      {/* Activity Heatmap */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-semibold">Activity</h2>
            <p className="text-sm text-muted-foreground">Study sessions over the past year</p>
          </div>
          <BarChart2 className="h-5 w-5 text-muted-foreground" />
        </div>
        {isLoading ? (
          <Skeleton className="h-32 w-full" />
        ) : (
          <ActivityHeatmap data={data?.heatmapData ?? []} />
        )}
      </div>

      {/* Skill Distribution */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="mb-4 font-semibold">Skill Distribution</h2>
        <div className="space-y-3">
          {(data?.skillDistribution ?? []).map((skill) => (
            <div key={skill.skill} className="space-y-1">
              <div className="flex items-center justify-between text-sm">
                <span className="capitalize font-medium">{skill.skill}</span>
                <span className="text-muted-foreground">{skill.percentage}%</span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-fluency-700 to-fluency-400"
                  style={{ width: `${skill.percentage}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

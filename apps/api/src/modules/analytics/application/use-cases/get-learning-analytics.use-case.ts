import { Injectable } from '@nestjs/common';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { subDays, startOfDay, endOfDay, eachDayOfInterval, format } from 'date-fns';
import type { UUID } from '@shared/types';

export interface LearningAnalyticsQuery {
  userId: UUID;
  languageId?: UUID;
  period: 'week' | 'month' | 'quarter' | 'year' | 'all';
}

export interface DailyActivity {
  date: string;
  studySeconds: number;
  wordsLearned: number;
  reviewsCompleted: number;
  sessionsCount: number;
}

export interface SkillDistribution {
  skill: string;
  seconds: number;
  percentage: number;
}

export interface LearningVelocity {
  wordsPerDay: number;
  wordsPerWeek: number;
  retentionRate: number;
  averageSessionMinutes: number;
  projectedMasteryDate: string | null;
}

export interface LearningAnalyticsResult {
  summary: {
    totalStudyHours: number;
    totalWords: number;
    masteredWords: number;
    currentStreak: number;
    longestStreak: number;
    totalReviews: number;
    averageAccuracy: number;
  };
  dailyActivity: DailyActivity[];
  skillDistribution: SkillDistribution[];
  learningVelocity: LearningVelocity;
  weeklyProgress: { week: string; hours: number; words: number }[];
  heatmapData: { date: string; value: number }[];
  retentionCurve: { day: number; rate: number }[];
}

@Injectable()
export class GetLearningAnalyticsUseCase {
  constructor(private readonly prisma: PrismaService) {}

  async execute(query: LearningAnalyticsQuery): Promise<LearningAnalyticsResult> {
    const { startDate, endDate } = this.getPeriodDates(query.period);
    const langFilter = query.languageId ? { languageId: query.languageId } : {};

    const [sessions, vocabStats, reviews, userStats] = await Promise.all([
      this.prisma.studySession.findMany({
        where: {
          userId: query.userId,
          ...langFilter,
          status: 'COMPLETED',
          startedAt: { gte: startDate, lte: endDate },
        },
        orderBy: { startedAt: 'asc' },
      }),
      this.prisma.vocabularyItem.groupBy({
        by: ['status'],
        where: { userId: query.userId, ...langFilter, deletedAt: null },
        _count: true,
      }),
      this.prisma.review.findMany({
        where: {
          userId: query.userId,
          reviewedAt: { gte: startDate, lte: endDate },
        },
      }),
      this.prisma.userStats.findUnique({ where: { userId: query.userId } }),
    ]);

    const dailyActivity = this.buildDailyActivity(sessions, reviews, startDate, endDate);
    const skillDistribution = this.buildSkillDistribution(sessions);
    const summary = this.buildSummary(sessions, vocabStats, reviews, userStats);
    const learningVelocity = this.buildLearningVelocity(sessions, reviews);
    const weeklyProgress = this.buildWeeklyProgress(sessions);
    const heatmapData = this.buildHeatmapData(sessions, startDate, endDate);
    const retentionCurve = this.buildRetentionCurve(reviews);

    return {
      summary,
      dailyActivity,
      skillDistribution,
      learningVelocity,
      weeklyProgress,
      heatmapData,
      retentionCurve,
    };
  }

  private getPeriodDates(period: string): { startDate: Date; endDate: Date } {
    const endDate = endOfDay(new Date());
    const daysMap: Record<string, number> = {
      week: 7,
      month: 30,
      quarter: 90,
      year: 365,
      all: 3650,
    };
    const startDate = startOfDay(subDays(endDate, daysMap[period] ?? 30));
    return { startDate, endDate };
  }

  private buildDailyActivity(
    sessions: any[],
    reviews: any[],
    startDate: Date,
    endDate: Date,
  ): DailyActivity[] {
    const days = eachDayOfInterval({ start: startDate, end: endDate });
    return days.map((day) => {
      const dayStr = format(day, 'yyyy-MM-dd');
      const daySessions = sessions.filter(
        (s) => format(new Date(s.startedAt), 'yyyy-MM-dd') === dayStr,
      );
      const dayReviews = reviews.filter(
        (r) => format(new Date(r.reviewedAt), 'yyyy-MM-dd') === dayStr,
      );
      return {
        date: dayStr,
        studySeconds: daySessions.reduce((acc, s) => acc + (s.durationSeconds ?? 0), 0),
        wordsLearned: daySessions.reduce((acc, s) => acc + s.wordsStudied, 0),
        reviewsCompleted: dayReviews.length,
        sessionsCount: daySessions.length,
      };
    });
  }

  private buildSkillDistribution(sessions: any[]): SkillDistribution[] {
    const totalSeconds = sessions.reduce((acc, s) => acc + (s.durationSeconds ?? 0), 0);
    const bySkill = sessions.reduce(
      (acc, s) => ({
        ...acc,
        [s.skill]: (acc[s.skill] ?? 0) + (s.durationSeconds ?? 0),
      }),
      {} as Record<string, number>,
    );

    return Object.entries(bySkill).map(([skill, seconds]) => ({
      skill: skill.toLowerCase(),
      seconds: seconds as number,
      percentage: totalSeconds > 0 ? Math.round(((seconds as number) / totalSeconds) * 100) : 0,
    }));
  }

  private buildSummary(sessions: any[], vocabStats: any[], reviews: any[], userStats: any) {
    const totalSeconds = sessions.reduce((acc, s) => acc + (s.durationSeconds ?? 0), 0);
    const masteredCount = vocabStats.find((v) => v.status === 'MASTERED')?._count ?? 0;
    const totalWords = vocabStats.reduce((acc, v) => acc + v._count, 0);
    const correctReviews = reviews.filter((r) => r.wasCorrect).length;

    return {
      totalStudyHours: Math.round((totalSeconds / 3600) * 10) / 10,
      totalWords,
      masteredWords: masteredCount,
      currentStreak: userStats?.currentStreakDays ?? 0,
      longestStreak: userStats?.longestStreakDays ?? 0,
      totalReviews: reviews.length,
      averageAccuracy: reviews.length > 0 ? Math.round((correctReviews / reviews.length) * 100) : 0,
    };
  }

  private buildLearningVelocity(sessions: any[], reviews: any[]): LearningVelocity {
    const uniqueDays = new Set(sessions.map((s) => format(new Date(s.startedAt), 'yyyy-MM-dd'))).size;
    const totalWords = sessions.reduce((acc, s) => acc + s.wordsStudied, 0);
    const correctReviews = reviews.filter((r) => r.wasCorrect).length;
    const avgSessionSeconds =
      sessions.length > 0
        ? sessions.reduce((acc, s) => acc + (s.durationSeconds ?? 0), 0) / sessions.length
        : 0;

    return {
      wordsPerDay: uniqueDays > 0 ? Math.round(totalWords / uniqueDays) : 0,
      wordsPerWeek: uniqueDays > 0 ? Math.round((totalWords / uniqueDays) * 7) : 0,
      retentionRate: reviews.length > 0 ? Math.round((correctReviews / reviews.length) * 100) : 0,
      averageSessionMinutes: Math.round(avgSessionSeconds / 60),
      projectedMasteryDate: null, // Future: ML-based projection
    };
  }

  private buildWeeklyProgress(sessions: any[]) {
    const byWeek: Record<string, { hours: number; words: number }> = {};
    sessions.forEach((s) => {
      const week = format(new Date(s.startedAt), "yyyy-'W'ww");
      if (!byWeek[week]) byWeek[week] = { hours: 0, words: 0 };
      byWeek[week].hours += (s.durationSeconds ?? 0) / 3600;
      byWeek[week].words += s.wordsStudied;
    });
    return Object.entries(byWeek).map(([week, data]) => ({
      week,
      hours: Math.round(data.hours * 10) / 10,
      words: data.words,
    }));
  }

  private buildHeatmapData(sessions: any[], startDate: Date, endDate: Date) {
    const days = eachDayOfInterval({ start: startDate, end: endDate });
    return days.map((day) => {
      const dayStr = format(day, 'yyyy-MM-dd');
      const seconds = sessions
        .filter((s) => format(new Date(s.startedAt), 'yyyy-MM-dd') === dayStr)
        .reduce((acc, s) => acc + (s.durationSeconds ?? 0), 0);
      return { date: dayStr, value: Math.round(seconds / 60) };
    });
  }

  private buildRetentionCurve(reviews: any[]) {
    const byInterval: Record<number, { correct: number; total: number }> = {};
    reviews.forEach((r) => {
      const day = r.interval;
      if (!byInterval[day]) byInterval[day] = { correct: 0, total: 0 };
      byInterval[day].total++;
      if (r.wasCorrect) byInterval[day].correct++;
    });

    return Object.entries(byInterval)
      .map(([day, data]) => ({
        day: parseInt(day),
        rate: Math.round((data.correct / data.total) * 100),
      }))
      .sort((a, b) => a.day - b.day);
  }
}

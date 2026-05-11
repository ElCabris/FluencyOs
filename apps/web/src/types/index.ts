export type UUID = string;
export type Nullable<T> = T | null;

// CEFR
export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export const CEFR_LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

// Learning
export type LearningStatus = 'new' | 'learning' | 'mastered' | 'forgotten';
export type StudySkill = 'listening' | 'speaking' | 'writing' | 'reading' | 'grammar' | 'vocabulary' | 'pronunciation' | 'mixed';
export type WordCategory = 'noun' | 'verb' | 'adjective' | 'adverb' | 'pronoun' | 'preposition' | 'conjunction' | 'interjection' | 'phrase' | 'other';
export type PhraseFormality = 'formal' | 'neutral' | 'informal' | 'slang';
export type EmotionalState = 'motivated' | 'neutral' | 'tired' | 'frustrated' | 'excited';

// Pagination
export interface Paginated<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

// User
export interface User {
  id: UUID;
  email: string;
  username: string;
  displayName: string;
  avatarUrl: Nullable<string>;
  role: 'USER' | 'ADMIN';
  timezone: string;
  locale: string;
  stats?: UserStats;
}

export interface UserStats {
  totalStudySeconds: number;
  totalWordsLearned: number;
  totalWordsMastered: number;
  totalReviewsCompleted: number;
  totalSessionsCompleted: number;
  currentStreakDays: number;
  longestStreakDays: number;
  totalXp: number;
  level: number;
}

// Language
export interface Language {
  id: UUID;
  name: string;
  nativeName: string;
  code: string;
  flag: string;
  rtl: boolean;
  isActive: boolean;
  targetCefrLevel: CefrLevel;
  currentCefrLevel: CefrLevel;
  startedAt: string;
  stats?: LanguageStats;
}

export interface LanguageStats {
  totalStudySeconds: number;
  totalWordsLearned: number;
  totalWordsMastered: number;
  listeningSeconds: number;
  speakingSeconds: number;
  writingSeconds: number;
  readingSeconds: number;
}

// Vocabulary
export interface VocabularyItem {
  id: UUID;
  userId: UUID;
  languageId: UUID;
  word: string;
  translation: string;
  pronunciationText: Nullable<string>;
  ipa: Nullable<string>;
  audioUrl: Nullable<string>;
  examples: string[];
  notes: Nullable<string>;
  category: WordCategory;
  tags: string[];
  cefrLevel: Nullable<CefrLevel>;
  difficulty: number;
  status: LearningStatus;
  isFavorite: boolean;
  reviewCount: number;
  correctReviewCount: number;
  nextReviewAt: Nullable<string>;
  lastReviewedAt: Nullable<string>;
  masteredAt: Nullable<string>;
  retentionRate: number;
  createdAt: string;
  updatedAt: string;
}

// Phrase
export interface Phrase {
  id: UUID;
  userId: UUID;
  languageId: UUID;
  text: string;
  translation: string;
  context: Nullable<string>;
  cefrLevel: Nullable<CefrLevel>;
  formality: PhraseFormality;
  isIdiom: boolean;
  audioUrl: Nullable<string>;
  examples: string[];
  tags: string[];
  notes: Nullable<string>;
  status: LearningStatus;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

// Study Session
export interface StudySession {
  id: UUID;
  userId: UUID;
  languageId: UUID;
  skill: StudySkill;
  status: 'active' | 'paused' | 'completed' | 'abandoned';
  startedAt: string;
  endedAt: Nullable<string>;
  durationSeconds: Nullable<number>;
  notes: Nullable<string>;
  resources: string[];
  difficulty: number;
  productivity: Nullable<number>;
  emotionalState: Nullable<EmotionalState>;
  wordsStudied: number;
  phrasesStudied: number;
  reviewsCompleted: number;
  tags: string[];
}

// Goal
export interface Goal {
  id: UUID;
  languageId: Nullable<UUID>;
  title: string;
  description: Nullable<string>;
  type: string;
  period: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';
  targetValue: number;
  currentValue: number;
  unit: string;
  status: 'active' | 'completed' | 'failed' | 'paused';
  startDate: string;
  endDate: string;
  completedAt: Nullable<string>;
  progressPercentage: number;
}

// Analytics
export interface DailyActivity {
  date: string;
  studySeconds: number;
  wordsLearned: number;
  reviewsCompleted: number;
  sessionsCount: number;
}

export interface LearningAnalytics {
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
  skillDistribution: { skill: string; seconds: number; percentage: number }[];
  learningVelocity: {
    wordsPerDay: number;
    wordsPerWeek: number;
    retentionRate: number;
    averageSessionMinutes: number;
  };
  weeklyProgress: { week: string; hours: number; words: number }[];
  heatmapData: { date: string; value: number }[];
  retentionCurve: { day: number; rate: number }[];
}

// Gamification
export interface Achievement {
  id: UUID;
  key: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  xpReward: number;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  isCompleted: boolean;
  progress: number;
  unlockedAt: Nullable<string>;
}

// Auth
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

import type { UUID, Nullable, Paginated } from '@shared/types';
import { IBaseRepository } from '@domain/repositories/base.repository';
import { VocabularyItem, LearningStatus } from '../entities/vocabulary-item.entity';
import type { CefrLevelCode } from '@domain/value-objects/cefr-level.value-object';

export interface VocabularySearchFilters {
  languageId?: UUID;
  status?: LearningStatus[];
  cefrLevel?: CefrLevelCode[];
  category?: string[];
  tags?: string[];
  isFavorite?: boolean;
  isDueForReview?: boolean;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'createdAt' | 'updatedAt' | 'word' | 'nextReviewAt' | 'status';
  sortOrder?: 'asc' | 'desc';
}

export interface VocabularyStats {
  total: number;
  byStatus: Record<LearningStatus, number>;
  byCefrLevel: Record<string, number>;
  dueForReview: number;
  masteredCount: number;
  averageRetentionRate: number;
}

export interface IVocabularyItemRepository extends IBaseRepository<VocabularyItem> {
  findByUserId(userId: UUID, filters?: VocabularySearchFilters): Promise<Paginated<VocabularyItem>>;
  findByLanguageId(languageId: UUID, filters?: VocabularySearchFilters): Promise<Paginated<VocabularyItem>>;
  findDueForReview(userId: UUID, languageId?: UUID, limit?: number): Promise<VocabularyItem[]>;
  findByWord(userId: UUID, languageId: UUID, word: string): Promise<Nullable<VocabularyItem>>;
  getStats(userId: UUID, languageId?: UUID): Promise<VocabularyStats>;
  countByStatus(userId: UUID, languageId?: UUID): Promise<Record<LearningStatus, number>>;
  findFavorites(userId: UUID, languageId?: UUID): Promise<VocabularyItem[]>;
  searchByTags(userId: UUID, tags: string[]): Promise<VocabularyItem[]>;
}

export const VOCABULARY_ITEM_REPOSITORY = Symbol('IVocabularyItemRepository');

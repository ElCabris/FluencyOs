import { Injectable } from '@nestjs/common';
import { VocabularyItem } from '../../domain/entities/vocabulary-item.entity';
import type { VocabularyItem as PrismaVocabularyItem } from '@prisma/client';
import type { CefrLevelCode } from '@domain/value-objects/cefr-level.value-object';
import type { LearningStatus, WordCategory } from '../../domain/entities/vocabulary-item.entity';

@Injectable()
export class VocabularyItemMapper {
  toDomain(record: PrismaVocabularyItem): VocabularyItem {
    return VocabularyItem.reconstitute(record.id, {
      userId: record.userId,
      languageId: record.languageId,
      word: record.word,
      normalizedWord: record.normalizedWord,
      translation: record.translation,
      pronunciationText: record.pronunciationText,
      ipa: record.ipa,
      audioUrl: record.audioUrl,
      examples: record.examples,
      notes: record.notes,
      category: record.category.toLowerCase() as WordCategory,
      tags: record.tags,
      cefrLevel: record.cefrLevel as CefrLevelCode | null,
      difficulty: record.difficulty,
      status: record.status.toLowerCase() as LearningStatus,
      isFavorite: record.isFavorite,
      reviewCount: record.reviewCount,
      correctReviewCount: record.correctReviewCount,
      nextReviewAt: record.nextReviewAt,
      lastReviewedAt: record.lastReviewedAt,
      masteredAt: record.masteredAt,
      easeFactor: record.easeFactor,
      interval: record.interval,
      repetitions: record.repetitions,
    });
  }

  toPersistence(item: VocabularyItem): Omit<PrismaVocabularyItem, 'id' | 'createdAt'> {
    return {
      userId: item.userId,
      languageId: item.languageId,
      word: item.word,
      normalizedWord: item.normalizedWord,
      translation: item.translation,
      pronunciationText: item.pronunciationText,
      ipa: item.ipa,
      audioUrl: item.audioUrl,
      examples: item.examples,
      notes: item.notes,
      category: item.category.toUpperCase() as any,
      tags: item.tags,
      cefrLevel: item.cefrLevel as any,
      difficulty: item.difficulty,
      status: item.status.toUpperCase() as any,
      isFavorite: item.isFavorite,
      reviewCount: item.reviewCount,
      correctReviewCount: item.correctReviewCount,
      nextReviewAt: item.nextReviewAt,
      lastReviewedAt: item.lastReviewedAt,
      masteredAt: item.masteredAt,
      easeFactor: item.easeFactor,
      interval: item.interval,
      repetitions: item.repetitions,
      updatedAt: item.updatedAt,
      deletedAt: item.deletedAt,
    };
  }
}

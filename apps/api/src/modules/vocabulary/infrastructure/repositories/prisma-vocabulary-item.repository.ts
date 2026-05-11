import { Injectable } from '@nestjs/common';
import { PrismaService } from '@infrastructure/database/prisma.service';
import { VocabularyItem } from '../../domain/entities/vocabulary-item.entity';
import type {
  IVocabularyItemRepository,
  VocabularySearchFilters,
  VocabularyStats,
} from '../../domain/repositories/vocabulary-item.repository';
import type { UUID, Nullable, Paginated } from '@shared/types';
import type { LearningStatus } from '../../domain/entities/vocabulary-item.entity';
import { VocabularyItemMapper } from '../mappers/vocabulary-item.mapper';

@Injectable()
export class PrismaVocabularyItemRepository implements IVocabularyItemRepository {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mapper: VocabularyItemMapper,
  ) {}

  async findById(id: UUID): Promise<Nullable<VocabularyItem>> {
    const record = await this.prisma.vocabularyItem.findFirst({
      where: { id, deletedAt: null },
    });
    return record ? this.mapper.toDomain(record) : null;
  }

  async findAll(): Promise<Paginated<VocabularyItem>> {
    throw new Error('Use findByUserId instead');
  }

  async findByUserId(userId: UUID, filters?: VocabularySearchFilters): Promise<Paginated<VocabularyItem>> {
    const page = filters?.page ?? 1;
    const limit = Math.min(filters?.limit ?? 20, 100);
    const skip = (page - 1) * limit;

    const where = this.buildWhereClause({ userId, ...filters });

    const [records, total] = await Promise.all([
      this.prisma.vocabularyItem.findMany({
        where,
        skip,
        take: limit,
        orderBy: { [filters?.sortBy ?? 'createdAt']: filters?.sortOrder ?? 'desc' },
      }),
      this.prisma.vocabularyItem.count({ where }),
    ]);

    return {
      data: records.map((r) => this.mapper.toDomain(r)),
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPreviousPage: page > 1,
      },
    };
  }

  async findByLanguageId(languageId: UUID, filters?: VocabularySearchFilters): Promise<Paginated<VocabularyItem>> {
    return this.findByUserId(filters?.['userId'] as UUID, { ...filters, languageId });
  }

  async findDueForReview(userId: UUID, languageId?: UUID, limit = 20): Promise<VocabularyItem[]> {
    const records = await this.prisma.vocabularyItem.findMany({
      where: {
        userId,
        deletedAt: null,
        ...(languageId ? { languageId } : {}),
        OR: [
          { status: 'NEW' },
          { nextReviewAt: { lte: new Date() } },
        ],
      },
      take: limit,
      orderBy: [{ nextReviewAt: 'asc' }, { createdAt: 'asc' }],
    });
    return records.map((r) => this.mapper.toDomain(r));
  }

  async findByWord(userId: UUID, languageId: UUID, word: string): Promise<Nullable<VocabularyItem>> {
    const record = await this.prisma.vocabularyItem.findFirst({
      where: {
        userId,
        languageId,
        normalizedWord: word.trim().toLowerCase(),
        deletedAt: null,
      },
    });
    return record ? this.mapper.toDomain(record) : null;
  }

  async save(item: VocabularyItem): Promise<VocabularyItem> {
    const data = this.mapper.toPersistence(item);
    const record = await this.prisma.vocabularyItem.upsert({
      where: { id: item.id },
      update: data,
      create: { id: item.id, ...data },
    });
    return this.mapper.toDomain(record);
  }

  async delete(id: UUID): Promise<void> {
    await this.prisma.vocabularyItem.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async exists(id: UUID): Promise<boolean> {
    const count = await this.prisma.vocabularyItem.count({
      where: { id, deletedAt: null },
    });
    return count > 0;
  }

  async getStats(userId: UUID, languageId?: UUID): Promise<VocabularyStats> {
    const where = { userId, deletedAt: null, ...(languageId ? { languageId } : {}) };

    const [total, statusGroups, dueCount] = await Promise.all([
      this.prisma.vocabularyItem.count({ where }),
      this.prisma.vocabularyItem.groupBy({
        by: ['status'],
        where,
        _count: true,
      }),
      this.prisma.vocabularyItem.count({
        where: {
          ...where,
          OR: [{ status: 'NEW' }, { nextReviewAt: { lte: new Date() } }],
        },
      }),
    ]);

    const byStatus = statusGroups.reduce(
      (acc, g) => ({ ...acc, [g.status.toLowerCase()]: g._count }),
      {} as Record<LearningStatus, number>,
    );

    const retentionData = await this.prisma.vocabularyItem.aggregate({
      where: { ...where, reviewCount: { gt: 0 } },
      _avg: { correctReviewCount: true, reviewCount: true },
    });

    const averageRetentionRate =
      retentionData._avg.reviewCount && retentionData._avg.reviewCount > 0
        ? (retentionData._avg.correctReviewCount ?? 0) / retentionData._avg.reviewCount
        : 0;

    return {
      total,
      byStatus: {
        new: byStatus['new'] ?? 0,
        learning: byStatus['learning'] ?? 0,
        mastered: byStatus['mastered'] ?? 0,
        forgotten: byStatus['forgotten'] ?? 0,
      },
      byCefrLevel: {},
      dueForReview: dueCount,
      masteredCount: byStatus['mastered'] ?? 0,
      averageRetentionRate,
    };
  }

  async countByStatus(userId: UUID, languageId?: UUID): Promise<Record<LearningStatus, number>> {
    const stats = await this.getStats(userId, languageId);
    return stats.byStatus;
  }

  async findFavorites(userId: UUID, languageId?: UUID): Promise<VocabularyItem[]> {
    const records = await this.prisma.vocabularyItem.findMany({
      where: { userId, languageId, isFavorite: true, deletedAt: null },
      orderBy: { updatedAt: 'desc' },
    });
    return records.map((r) => this.mapper.toDomain(r));
  }

  async searchByTags(userId: UUID, tags: string[]): Promise<VocabularyItem[]> {
    const records = await this.prisma.vocabularyItem.findMany({
      where: { userId, deletedAt: null, tags: { hasSome: tags } },
    });
    return records.map((r) => this.mapper.toDomain(r));
  }

  private buildWhereClause(filters: VocabularySearchFilters & { userId?: UUID }) {
    const where: Record<string, unknown> = { deletedAt: null };

    if (filters.userId) where['userId'] = filters.userId;
    if (filters.languageId) where['languageId'] = filters.languageId;
    if (filters.isFavorite !== undefined) where['isFavorite'] = filters.isFavorite;
    if (filters.status?.length) {
      where['status'] = { in: filters.status.map((s) => s.toUpperCase()) };
    }
    if (filters.cefrLevel?.length) {
      where['cefrLevel'] = { in: filters.cefrLevel };
    }
    if (filters.category?.length) {
      where['category'] = { in: filters.category.map((c) => c.toUpperCase()) };
    }
    if (filters.tags?.length) {
      where['tags'] = { hasSome: filters.tags };
    }
    if (filters.search) {
      where['OR'] = [
        { word: { contains: filters.search, mode: 'insensitive' } },
        { translation: { contains: filters.search, mode: 'insensitive' } },
        { notes: { contains: filters.search, mode: 'insensitive' } },
      ];
    }
    if (filters.isDueForReview) {
      where['OR'] = [
        { status: 'NEW' },
        { nextReviewAt: { lte: new Date() } },
      ];
    }

    return where;
  }
}

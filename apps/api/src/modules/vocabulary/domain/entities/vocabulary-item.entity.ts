import { BaseEntity } from '@domain/entities/base.entity';
import { DomainException } from '@domain/exceptions/domain.exception';
import { CefrLevel, type CefrLevelCode } from '@domain/value-objects/cefr-level.value-object';
import { VocabularyItemMasteredEvent } from '../events/vocabulary-item-mastered.event';
import { VocabularyItemForgottenEvent } from '../events/vocabulary-item-forgotten.event';
import type { UUID, Nullable } from '@shared/types';

export type LearningStatus = 'new' | 'learning' | 'mastered' | 'forgotten';
export type WordCategory =
  | 'noun' | 'verb' | 'adjective' | 'adverb' | 'pronoun'
  | 'preposition' | 'conjunction' | 'interjection' | 'phrase' | 'other';

export interface VocabularyItemProps {
  userId: UUID;
  languageId: UUID;
  word: string;
  normalizedWord: string;
  translation: string;
  pronunciationText: Nullable<string>;
  ipa: Nullable<string>;
  audioUrl: Nullable<string>;
  examples: string[];
  notes: Nullable<string>;
  category: WordCategory;
  tags: string[];
  cefrLevel: Nullable<CefrLevelCode>;
  difficulty: number; // 1-5
  status: LearningStatus;
  isFavorite: boolean;
  reviewCount: number;
  correctReviewCount: number;
  nextReviewAt: Nullable<Date>;
  lastReviewedAt: Nullable<Date>;
  masteredAt: Nullable<Date>;
  easeFactor: number; // SM-2 ease factor
  interval: number;   // SM-2 interval in days
  repetitions: number; // SM-2 repetition count
}

export class VocabularyItem extends BaseEntity {
  private props: VocabularyItemProps;

  private constructor(id: UUID, props: VocabularyItemProps) {
    super(id);
    this.props = props;
  }

  static create(
    params: Pick<VocabularyItemProps,
      'userId' | 'languageId' | 'word' | 'translation' | 'category'
    > & Partial<VocabularyItemProps> & { id?: UUID }
  ): VocabularyItem {
    const { id, ...rest } = params;
    VocabularyItem.validate(rest);

    const props: VocabularyItemProps = {
      userId: rest.userId,
      languageId: rest.languageId,
      word: rest.word.trim(),
      normalizedWord: rest.word.trim().toLowerCase(),
      translation: rest.translation.trim(),
      pronunciationText: rest.pronunciationText ?? null,
      ipa: rest.ipa ?? null,
      audioUrl: rest.audioUrl ?? null,
      examples: rest.examples ?? [],
      notes: rest.notes ?? null,
      category: rest.category,
      tags: rest.tags ?? [],
      cefrLevel: rest.cefrLevel ?? null,
      difficulty: rest.difficulty ?? 3,
      status: 'new',
      isFavorite: false,
      reviewCount: 0,
      correctReviewCount: 0,
      nextReviewAt: null,
      lastReviewedAt: null,
      masteredAt: null,
      easeFactor: 2.5, // SM-2 default
      interval: 1,
      repetitions: 0,
    };

    return new VocabularyItem(id ?? undefined!, props);
  }

  static reconstitute(id: UUID, props: VocabularyItemProps): VocabularyItem {
    return new VocabularyItem(id, props);
  }

  private static validate(params: Partial<VocabularyItemProps>): void {
    if (!params.word || params.word.trim().length === 0) {
      throw new DomainException('Word cannot be empty');
    }
    if (!params.translation || params.translation.trim().length === 0) {
      throw new DomainException('Translation cannot be empty');
    }
    if (params.difficulty !== undefined && (params.difficulty < 1 || params.difficulty > 5)) {
      throw new DomainException('Difficulty must be between 1 and 5');
    }
  }

  // SM-2 Algorithm implementation
  recordReview(quality: number): void {
    if (quality < 0 || quality > 5) {
      throw new DomainException('Review quality must be between 0 and 5');
    }

    const previousStatus = this.props.status;
    this.props = {
      ...this.props,
      reviewCount: this.props.reviewCount + 1,
      lastReviewedAt: new Date(),
    };

    if (quality >= 3) {
      this.props = {
        ...this.props,
        correctReviewCount: this.props.correctReviewCount + 1,
      };
      this.applySpacedRepetition(quality);
    } else {
      // Forgotten — reset SM-2
      this.props = {
        ...this.props,
        status: 'forgotten',
        repetitions: 0,
        interval: 1,
        nextReviewAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      };
      if (previousStatus !== 'forgotten') {
        this.addDomainEvent(new VocabularyItemForgottenEvent(this.id));
      }
    }

    this.touch();
  }

  private applySpacedRepetition(quality: number): void {
    const { repetitions, easeFactor, interval } = this.props;
    let newInterval: number;
    let newRepetitions: number;

    if (repetitions === 0) {
      newInterval = 1;
      newRepetitions = 1;
    } else if (repetitions === 1) {
      newInterval = 6;
      newRepetitions = 2;
    } else {
      newInterval = Math.round(interval * easeFactor);
      newRepetitions = repetitions + 1;
    }

    const newEaseFactor = Math.max(
      1.3,
      easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    );

    const nextReviewAt = new Date(Date.now() + newInterval * 24 * 60 * 60 * 1000);
    const retentionRate = this.retentionRate;
    const newStatus: LearningStatus = retentionRate >= 0.9 && newRepetitions >= 5
      ? 'mastered'
      : 'learning';

    this.props = {
      ...this.props,
      interval: newInterval,
      repetitions: newRepetitions,
      easeFactor: newEaseFactor,
      nextReviewAt,
      status: newStatus,
      masteredAt: newStatus === 'mastered' && !this.props.masteredAt ? new Date() : this.props.masteredAt,
    };

    if (newStatus === 'mastered' && this.props.status !== 'mastered') {
      this.addDomainEvent(new VocabularyItemMasteredEvent(this.id, this.props.userId));
    }
  }

  get retentionRate(): number {
    if (this.props.reviewCount === 0) return 0;
    return this.props.correctReviewCount / this.props.reviewCount;
  }

  isDueForReview(): boolean {
    if (!this.props.nextReviewAt) return this.props.status === 'new';
    return this.props.nextReviewAt <= new Date();
  }

  toggleFavorite(): void {
    this.props = { ...this.props, isFavorite: !this.props.isFavorite };
    this.touch();
  }

  addTag(tag: string): void {
    if (!this.props.tags.includes(tag)) {
      this.props = { ...this.props, tags: [...this.props.tags, tag] };
      this.touch();
    }
  }

  removeTag(tag: string): void {
    this.props = { ...this.props, tags: this.props.tags.filter((t) => t !== tag) };
    this.touch();
  }

  updateTranslation(translation: string): void {
    this.props = { ...this.props, translation: translation.trim() };
    this.touch();
  }

  addExample(example: string): void {
    this.props = { ...this.props, examples: [...this.props.examples, example] };
    this.touch();
  }

  get word(): string { return this.props.word; }
  get normalizedWord(): string { return this.props.normalizedWord; }
  get translation(): string { return this.props.translation; }
  get pronunciationText(): Nullable<string> { return this.props.pronunciationText; }
  get ipa(): Nullable<string> { return this.props.ipa; }
  get audioUrl(): Nullable<string> { return this.props.audioUrl; }
  get examples(): string[] { return [...this.props.examples]; }
  get notes(): Nullable<string> { return this.props.notes; }
  get category(): WordCategory { return this.props.category; }
  get tags(): string[] { return [...this.props.tags]; }
  get cefrLevel(): Nullable<CefrLevelCode> { return this.props.cefrLevel; }
  get difficulty(): number { return this.props.difficulty; }
  get status(): LearningStatus { return this.props.status; }
  get isFavorite(): boolean { return this.props.isFavorite; }
  get reviewCount(): number { return this.props.reviewCount; }
  get correctReviewCount(): number { return this.props.correctReviewCount; }
  get nextReviewAt(): Nullable<Date> { return this.props.nextReviewAt; }
  get lastReviewedAt(): Nullable<Date> { return this.props.lastReviewedAt; }
  get masteredAt(): Nullable<Date> { return this.props.masteredAt; }
  get easeFactor(): number { return this.props.easeFactor; }
  get interval(): number { return this.props.interval; }
  get repetitions(): number { return this.props.repetitions; }
  get userId(): UUID { return this.props.userId; }
  get languageId(): UUID { return this.props.languageId; }
}

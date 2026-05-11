import { BaseEntity } from '@domain/entities/base.entity';
import { StudyDuration } from '@domain/value-objects/study-duration.value-object';
import { DomainException } from '@domain/exceptions/domain.exception';
import { StudySessionCompletedEvent } from '../events/study-session-completed.event';
import type { UUID, Nullable } from '@shared/types';

export type StudySkill =
  | 'listening' | 'speaking' | 'writing' | 'reading'
  | 'grammar' | 'vocabulary' | 'pronunciation' | 'mixed';

export type SessionStatus = 'active' | 'paused' | 'completed' | 'abandoned';
export type EmotionalState = 'motivated' | 'neutral' | 'tired' | 'frustrated' | 'excited';
export type ProductivityLevel = 1 | 2 | 3 | 4 | 5;

export interface StudySessionProps {
  userId: UUID;
  languageId: UUID;
  skill: StudySkill;
  status: SessionStatus;
  startedAt: Date;
  endedAt: Nullable<Date>;
  duration: Nullable<StudyDuration>;
  notes: Nullable<string>;
  resources: string[];
  difficulty: number; // 1-5
  productivity: Nullable<ProductivityLevel>;
  emotionalState: Nullable<EmotionalState>;
  wordsStudied: number;
  phrasesStudied: number;
  reviewsCompleted: number;
  tags: string[];
}

export class StudySession extends BaseEntity {
  private props: StudySessionProps;

  private constructor(id: UUID, props: StudySessionProps) {
    super(id);
    this.props = props;
  }

  static start(params: {
    userId: UUID;
    languageId: UUID;
    skill: StudySkill;
    difficulty?: number;
    id?: UUID;
  }): StudySession {
    return new StudySession(params.id ?? undefined!, {
      userId: params.userId,
      languageId: params.languageId,
      skill: params.skill,
      status: 'active',
      startedAt: new Date(),
      endedAt: null,
      duration: null,
      notes: null,
      resources: [],
      difficulty: params.difficulty ?? 3,
      productivity: null,
      emotionalState: null,
      wordsStudied: 0,
      phrasesStudied: 0,
      reviewsCompleted: 0,
      tags: [],
    });
  }

  static reconstitute(id: UUID, props: StudySessionProps): StudySession {
    return new StudySession(id, props);
  }

  complete(params: {
    notes?: string;
    productivity: ProductivityLevel;
    emotionalState?: EmotionalState;
  }): void {
    if (this.props.status !== 'active' && this.props.status !== 'paused') {
      throw new DomainException('Can only complete an active or paused session');
    }

    const endedAt = new Date();
    const durationSeconds = Math.round((endedAt.getTime() - this.props.startedAt.getTime()) / 1000);

    this.props = {
      ...this.props,
      status: 'completed',
      endedAt,
      duration: StudyDuration.fromSeconds(durationSeconds),
      notes: params.notes ?? this.props.notes,
      productivity: params.productivity,
      emotionalState: params.emotionalState ?? null,
    };

    this.addDomainEvent(
      new StudySessionCompletedEvent(this.id, this.props.userId, this.props.languageId, durationSeconds)
    );
    this.touch();
  }

  pause(): void {
    if (this.props.status !== 'active') {
      throw new DomainException('Can only pause an active session');
    }
    this.props = { ...this.props, status: 'paused' };
    this.touch();
  }

  resume(): void {
    if (this.props.status !== 'paused') {
      throw new DomainException('Can only resume a paused session');
    }
    this.props = { ...this.props, status: 'active' };
    this.touch();
  }

  abandon(): void {
    if (this.props.status === 'completed') {
      throw new DomainException('Cannot abandon a completed session');
    }
    this.props = { ...this.props, status: 'abandoned', endedAt: new Date() };
    this.touch();
  }

  incrementWordsStudied(count = 1): void {
    this.props = { ...this.props, wordsStudied: this.props.wordsStudied + count };
  }

  incrementPhrasesStudied(count = 1): void {
    this.props = { ...this.props, phrasesStudied: this.props.phrasesStudied + count };
  }

  incrementReviewsCompleted(count = 1): void {
    this.props = { ...this.props, reviewsCompleted: this.props.reviewsCompleted + count };
  }

  addResource(resource: string): void {
    this.props = { ...this.props, resources: [...this.props.resources, resource] };
  }

  get userId(): UUID { return this.props.userId; }
  get languageId(): UUID { return this.props.languageId; }
  get skill(): StudySkill { return this.props.skill; }
  get status(): SessionStatus { return this.props.status; }
  get startedAt(): Date { return this.props.startedAt; }
  get endedAt(): Nullable<Date> { return this.props.endedAt; }
  get duration(): Nullable<StudyDuration> { return this.props.duration; }
  get notes(): Nullable<string> { return this.props.notes; }
  get resources(): string[] { return [...this.props.resources]; }
  get difficulty(): number { return this.props.difficulty; }
  get productivity(): Nullable<ProductivityLevel> { return this.props.productivity; }
  get emotionalState(): Nullable<EmotionalState> { return this.props.emotionalState; }
  get wordsStudied(): number { return this.props.wordsStudied; }
  get phrasesStudied(): number { return this.props.phrasesStudied; }
  get reviewsCompleted(): number { return this.props.reviewsCompleted; }
  get tags(): string[] { return [...this.props.tags]; }
  get isActive(): boolean { return this.props.status === 'active'; }
  get isCompleted(): boolean { return this.props.status === 'completed'; }
}

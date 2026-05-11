import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  IVocabularyItemRepository,
  VOCABULARY_ITEM_REPOSITORY,
} from '../../domain/repositories/vocabulary-item.repository';
import { EntityNotFoundException, UnauthorizedDomainException } from '@domain/exceptions/domain.exception';
import { VocabularyItem } from '../../domain/entities/vocabulary-item.entity';
import type { UUID } from '@shared/types';

export interface ReviewVocabularyItemCommand {
  userId: UUID;
  vocabularyItemId: UUID;
  quality: number; // 0-5
  responseTimeMs?: number;
}

export interface ReviewResult {
  item: VocabularyItem;
  wasCorrect: boolean;
  newStatus: string;
  nextReviewAt: Date | null;
}

@Injectable()
export class ReviewVocabularyItemUseCase {
  constructor(
    @Inject(VOCABULARY_ITEM_REPOSITORY)
    private readonly vocabularyRepository: IVocabularyItemRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async execute(command: ReviewVocabularyItemCommand): Promise<ReviewResult> {
    const item = await this.vocabularyRepository.findById(command.vocabularyItemId);
    if (!item) {
      throw new EntityNotFoundException('VocabularyItem', command.vocabularyItemId);
    }

    if (item.userId !== command.userId) {
      throw new UnauthorizedDomainException('review vocabulary item');
    }

    item.recordReview(command.quality);
    const saved = await this.vocabularyRepository.save(item);

    const events = saved.pullDomainEvents();
    for (const event of events) {
      this.eventEmitter.emit(event.eventName, event);
    }

    return {
      item: saved,
      wasCorrect: command.quality >= 3,
      newStatus: saved.status,
      nextReviewAt: saved.nextReviewAt,
    };
  }
}

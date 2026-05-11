import { Inject, Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { VocabularyItem } from '../../domain/entities/vocabulary-item.entity';
import {
  IVocabularyItemRepository,
  VOCABULARY_ITEM_REPOSITORY,
} from '../../domain/repositories/vocabulary-item.repository';
import { DuplicateEntityException } from '@domain/exceptions/domain.exception';
import type { UUID } from '@shared/types';
import type { WordCategory, LearningStatus } from '../../domain/entities/vocabulary-item.entity';
import type { CefrLevelCode } from '@domain/value-objects/cefr-level.value-object';

export interface CreateVocabularyItemCommand {
  userId: UUID;
  languageId: UUID;
  word: string;
  translation: string;
  category: WordCategory;
  pronunciationText?: string;
  ipa?: string;
  audioUrl?: string;
  examples?: string[];
  notes?: string;
  tags?: string[];
  cefrLevel?: CefrLevelCode;
  difficulty?: number;
}

@Injectable()
export class CreateVocabularyItemUseCase {
  constructor(
    @Inject(VOCABULARY_ITEM_REPOSITORY)
    private readonly vocabularyRepository: IVocabularyItemRepository,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async execute(command: CreateVocabularyItemCommand): Promise<VocabularyItem> {
    const existing = await this.vocabularyRepository.findByWord(
      command.userId,
      command.languageId,
      command.word,
    );

    if (existing) {
      throw new DuplicateEntityException('VocabularyItem', 'word', command.word);
    }

    const item = VocabularyItem.create({
      userId: command.userId,
      languageId: command.languageId,
      word: command.word,
      translation: command.translation,
      category: command.category,
      pronunciationText: command.pronunciationText,
      ipa: command.ipa,
      audioUrl: command.audioUrl,
      examples: command.examples,
      notes: command.notes,
      tags: command.tags,
      cefrLevel: command.cefrLevel,
      difficulty: command.difficulty,
    });

    const saved = await this.vocabularyRepository.save(item);

    const events = saved.pullDomainEvents();
    for (const event of events) {
      this.eventEmitter.emit(event.eventName, event);
    }

    return saved;
  }
}

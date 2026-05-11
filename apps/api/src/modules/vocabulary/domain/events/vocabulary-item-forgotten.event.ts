import { DomainEvent } from '@domain/events/domain-event.base';
import type { UUID } from '@shared/types';

export class VocabularyItemForgottenEvent extends DomainEvent {
  readonly eventName = 'vocabulary.item.forgotten';

  constructor(vocabularyItemId: UUID) {
    super(vocabularyItemId);
  }
}

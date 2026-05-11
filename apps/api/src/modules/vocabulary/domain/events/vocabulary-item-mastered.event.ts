import { DomainEvent } from '@domain/events/domain-event.base';
import type { UUID } from '@shared/types';

export class VocabularyItemMasteredEvent extends DomainEvent {
  readonly eventName = 'vocabulary.item.mastered';

  constructor(
    vocabularyItemId: UUID,
    readonly userId: UUID,
  ) {
    super(vocabularyItemId);
  }
}

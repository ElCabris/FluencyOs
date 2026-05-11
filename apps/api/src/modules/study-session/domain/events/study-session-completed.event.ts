import { DomainEvent } from '@domain/events/domain-event.base';
import type { UUID } from '@shared/types';

export class StudySessionCompletedEvent extends DomainEvent {
  readonly eventName = 'study-session.completed';

  constructor(
    sessionId: UUID,
    readonly userId: UUID,
    readonly languageId: UUID,
    readonly durationSeconds: number,
  ) {
    super(sessionId);
  }
}

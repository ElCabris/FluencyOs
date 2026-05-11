import { v4 as uuidv4 } from 'uuid';
import { DomainEvent } from '../events/domain-event.base';
import type { UUID, Timestamp, Nullable } from '@shared/types';

export abstract class BaseEntity {
  readonly id: UUID;
  readonly createdAt: Timestamp;
  updatedAt: Timestamp;
  deletedAt: Nullable<Timestamp>;

  private readonly _domainEvents: DomainEvent[] = [];

  constructor(id?: UUID) {
    this.id = id ?? uuidv4();
    this.createdAt = new Date();
    this.updatedAt = new Date();
    this.deletedAt = null;
  }

  protected addDomainEvent(event: DomainEvent): void {
    this._domainEvents.push(event);
  }

  pullDomainEvents(): DomainEvent[] {
    const events = [...this._domainEvents];
    this._domainEvents.length = 0;
    return events;
  }

  hasDomainEvents(): boolean {
    return this._domainEvents.length > 0;
  }

  softDelete(): void {
    this.deletedAt = new Date();
    this.touch();
  }

  restore(): void {
    this.deletedAt = null;
    this.touch();
  }

  isDeleted(): boolean {
    return this.deletedAt !== null;
  }

  protected touch(): void {
    this.updatedAt = new Date();
  }

  equals(other: BaseEntity): boolean {
    return this.id === other.id;
  }
}

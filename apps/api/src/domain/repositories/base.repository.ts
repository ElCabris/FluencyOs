import type { UUID, Nullable, Paginated, PaginationOptions } from '@shared/types';
import { BaseEntity } from '../entities/base.entity';

export interface IBaseRepository<T extends BaseEntity> {
  findById(id: UUID): Promise<Nullable<T>>;
  findAll(options?: PaginationOptions): Promise<Paginated<T>>;
  save(entity: T): Promise<T>;
  delete(id: UUID): Promise<void>;
  exists(id: UUID): Promise<boolean>;
}

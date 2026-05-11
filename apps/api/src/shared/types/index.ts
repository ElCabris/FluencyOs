export type UUID = string;
export type Timestamp = Date;
export type Optional<T> = T | null | undefined;
export type Nullable<T> = T | null;

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface PaginationOptions {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export type Result<T, E = Error> =
  | { success: true; data: T }
  | { success: false; error: E };

export type AsyncResult<T, E = Error> = Promise<Result<T, E>>;

export interface AuditFields {
  createdAt: Timestamp;
  updatedAt: Timestamp;
  deletedAt: Nullable<Timestamp>;
}

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Branded<T, Brand> = T & { readonly _brand: Brand };

export type UserId = Branded<UUID, 'UserId'>;
export type LanguageId = Branded<UUID, 'LanguageId'>;
export type VocabularyItemId = Branded<UUID, 'VocabularyItemId'>;
export type PhraseId = Branded<UUID, 'PhraseId'>;
export type StudySessionId = Branded<UUID, 'StudySessionId'>;
export type ReviewId = Branded<UUID, 'ReviewId'>;
export type GoalId = Branded<UUID, 'GoalId'>;
export type JournalEntryId = Branded<UUID, 'JournalEntryId'>;

import { BaseEntity } from '@domain/entities/base.entity';
import { DomainException } from '@domain/exceptions/domain.exception';
import type { UUID } from '@shared/types';

export interface LanguageProps {
  name: string;
  nativeName: string;
  code: string;
  flag: string;
  rtl: boolean;
  writingSystem: WritingSystem;
  family: string;
  isActive: boolean;
  userId: UUID;
  targetCefrLevel: string;
  currentCefrLevel: string;
  startedAt: Date;
}

export type WritingSystem = 'latin' | 'cyrillic' | 'arabic' | 'cjk' | 'hangul' | 'other';

export class Language extends BaseEntity {
  private props: LanguageProps;

  private constructor(id: UUID, props: LanguageProps) {
    super(id);
    this.props = props;
  }

  static create(props: Omit<LanguageProps, 'isActive' | 'startedAt'> & { id?: UUID }): Language {
    const { id, ...rest } = props;
    Language.validate(rest);
    return new Language(id ?? undefined!, {
      ...rest,
      isActive: true,
      startedAt: new Date(),
    });
  }

  static reconstitute(id: UUID, props: LanguageProps): Language {
    return new Language(id, props);
  }

  private static validate(props: Omit<LanguageProps, 'isActive' | 'startedAt'>): void {
    if (!props.name || props.name.trim().length < 2) {
      throw new DomainException('Language name must be at least 2 characters');
    }
    if (!props.code || !/^[a-z]{2,5}(-[A-Z]{2,4})?$/.test(props.code)) {
      throw new DomainException('Language code must follow BCP-47 format (e.g., en, fr, zh-TW)');
    }
  }

  get name(): string { return this.props.name; }
  get nativeName(): string { return this.props.nativeName; }
  get code(): string { return this.props.code; }
  get flag(): string { return this.props.flag; }
  get rtl(): boolean { return this.props.rtl; }
  get writingSystem(): WritingSystem { return this.props.writingSystem; }
  get family(): string { return this.props.family; }
  get isActive(): boolean { return this.props.isActive; }
  get userId(): UUID { return this.props.userId; }
  get targetCefrLevel(): string { return this.props.targetCefrLevel; }
  get currentCefrLevel(): string { return this.props.currentCefrLevel; }
  get startedAt(): Date { return this.props.startedAt; }

  updateCurrentLevel(level: string): void {
    this.props = { ...this.props, currentCefrLevel: level };
    this.touch();
  }

  updateTargetLevel(level: string): void {
    this.props = { ...this.props, targetCefrLevel: level };
    this.touch();
  }

  deactivate(): void {
    this.props = { ...this.props, isActive: false };
    this.touch();
  }

  activate(): void {
    this.props = { ...this.props, isActive: true };
    this.touch();
  }
}

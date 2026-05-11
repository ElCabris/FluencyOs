import { ValueObject } from './base.value-object';
import { DomainException } from '../exceptions/domain.exception';

export type CefrLevelCode = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

const CEFR_ORDER: CefrLevelCode[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const CEFR_DESCRIPTIONS: Record<CefrLevelCode, string> = {
  A1: 'Beginner',
  A2: 'Elementary',
  B1: 'Intermediate',
  B2: 'Upper Intermediate',
  C1: 'Advanced',
  C2: 'Proficient',
};

interface CefrLevelProps {
  code: CefrLevelCode;
}

export class CefrLevel extends ValueObject<CefrLevelProps> {
  protected validate(props: CefrLevelProps): void {
    if (!CEFR_ORDER.includes(props.code)) {
      throw new DomainException(`Invalid CEFR level: ${props.code}`);
    }
  }

  static create(code: CefrLevelCode): CefrLevel {
    return new CefrLevel({ code });
  }

  get code(): CefrLevelCode {
    return this.props.code;
  }

  get description(): string {
    return CEFR_DESCRIPTIONS[this.props.code];
  }

  get numericValue(): number {
    return CEFR_ORDER.indexOf(this.props.code) + 1;
  }

  isHigherThan(other: CefrLevel): boolean {
    return this.numericValue > other.numericValue;
  }

  isLowerThan(other: CefrLevel): boolean {
    return this.numericValue < other.numericValue;
  }

  progressPercentage(): number {
    return Math.round((this.numericValue / CEFR_ORDER.length) * 100);
  }

  static allLevels(): CefrLevelCode[] {
    return [...CEFR_ORDER];
  }
}

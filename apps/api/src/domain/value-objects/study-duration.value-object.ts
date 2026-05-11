import { ValueObject } from './base.value-object';
import { DomainException } from '../exceptions/domain.exception';

interface StudyDurationProps {
  seconds: number;
}

export class StudyDuration extends ValueObject<StudyDurationProps> {
  private static readonly MIN_SECONDS = 60;
  private static readonly MAX_SECONDS = 86400; // 24h

  protected validate(props: StudyDurationProps): void {
    if (!Number.isInteger(props.seconds) || props.seconds < 0) {
      throw new DomainException('Study duration must be a non-negative integer in seconds');
    }
    if (props.seconds > StudyDuration.MAX_SECONDS) {
      throw new DomainException('Study duration cannot exceed 24 hours');
    }
  }

  static fromSeconds(seconds: number): StudyDuration {
    return new StudyDuration({ seconds });
  }

  static fromMinutes(minutes: number): StudyDuration {
    return new StudyDuration({ seconds: Math.round(minutes * 60) });
  }

  static fromHours(hours: number): StudyDuration {
    return new StudyDuration({ seconds: Math.round(hours * 3600) });
  }

  get seconds(): number {
    return this.props.seconds;
  }

  get minutes(): number {
    return Math.floor(this.props.seconds / 60);
  }

  get hours(): number {
    return Math.floor(this.props.seconds / 3600);
  }

  isSignificant(): boolean {
    return this.props.seconds >= StudyDuration.MIN_SECONDS;
  }

  add(other: StudyDuration): StudyDuration {
    return StudyDuration.fromSeconds(this.props.seconds + other.props.seconds);
  }

  toHumanReadable(): string {
    const h = Math.floor(this.props.seconds / 3600);
    const m = Math.floor((this.props.seconds % 3600) / 60);
    const s = this.props.seconds % 60;
    if (h > 0) return `${h}h ${m}m`;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  }
}

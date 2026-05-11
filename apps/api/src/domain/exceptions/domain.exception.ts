export class DomainException extends Error {
  constructor(
    message: string,
    public readonly code?: string,
  ) {
    super(message);
    this.name = 'DomainException';
    Object.setPrototypeOf(this, DomainException.prototype);
  }
}

export class EntityNotFoundException extends DomainException {
  constructor(entityName: string, id: string) {
    super(`${entityName} with id '${id}' not found`, 'ENTITY_NOT_FOUND');
    this.name = 'EntityNotFoundException';
  }
}

export class DuplicateEntityException extends DomainException {
  constructor(entityName: string, field: string, value: string) {
    super(`${entityName} with ${field} '${value}' already exists`, 'DUPLICATE_ENTITY');
    this.name = 'DuplicateEntityException';
  }
}

export class BusinessRuleViolationException extends DomainException {
  constructor(rule: string) {
    super(`Business rule violated: ${rule}`, 'BUSINESS_RULE_VIOLATION');
    this.name = 'BusinessRuleViolationException';
  }
}

export class UnauthorizedDomainException extends DomainException {
  constructor(action: string) {
    super(`Unauthorized to perform action: ${action}`, 'UNAUTHORIZED');
    this.name = 'UnauthorizedDomainException';
  }
}

export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class NotFoundError extends DomainError {}
export class AlreadyExistsError extends DomainError {}
export class InvalidArgumentError extends DomainError {}
export class FailedPreconditionError extends DomainError {}
export class CoordinationError extends DomainError {}

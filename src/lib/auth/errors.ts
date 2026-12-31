export class MissingPermissionsError extends Error {
  constructor(
    message = 'Account lacks active Permission(s). Contact your Organization Admin!',
  ) {
    super(message);
    this.name = 'MissingPermissionsError';
  }
}

export class SessionExpiredError extends Error {
  constructor(message = 'Session expired. Please sign in again.') {
    super(message);
    this.name = 'SessionExpiredError';
  }
}

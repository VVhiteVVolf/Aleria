// Only an explicit rejection releases a pending operation. A transport
// failure may hide a successful commit and requires the original request.
export const isDefinitiveRejection = error => /(?:invalid-argument|permission-denied|unauthenticated|not-found|aborted|failed-precondition|already-exists|resource-exhausted)$/.test(error?.code || '');

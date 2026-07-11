/**
 * Expected operational failure that can safely cross an HTTP boundary.
 * Programmer errors remain unclassified and are re-thrown for observability.
 */
export class AppError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number,
    public readonly code: string,
    options?: ErrorOptions
  ) {
    super(message, options);
    this.name = "AppError";
  }
}

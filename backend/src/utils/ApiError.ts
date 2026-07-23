/**
 * Custom error class carrying an HTTP status code.
 * Thrown from services/controllers and caught by the global error
 * handling middleware so every error response has a consistent shape.
 */
export class ApiError extends Error {
  public statusCode: number;

  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

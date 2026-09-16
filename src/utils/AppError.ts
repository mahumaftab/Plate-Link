// An error we EXPECT and want to show to the client with a specific
// HTTP status (400, 401, 409, ...). Anything that is not an AppError is
// treated as an unexpected bug and returned as a generic 500.
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly details?: unknown;

  constructor(statusCode: number, message: string, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.details = details;
  }
}

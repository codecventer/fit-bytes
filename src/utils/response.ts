/**
 * Interface for standard API response
 */
interface ApiResponse<T = any> {
  statusCode: number;
  message: string;
  data?: T | null;
  details?: any;
}

/**
 * Utility class for generating standardized API response objects
 */
export default class ResponseHandler {
  /**
   * Generates success response object
   *
   * @param message - Success message
   * @param data - Optional data to include in response
   * @returns Standardized success response object
   */
  static success<T>(
    message: string = "Success",
    data: T | null = null,
  ): ApiResponse<T> {
    return {
      statusCode: 200,
      message,
      data,
    };
  }

  /**
   * Generates error response object
   *
   * @param statusCode - HTTP status code
   * @param message - Error message
   * @param details - Optional error details
   * @returns Standardized error response object
   */
  static error(
    statusCode: number = 500,
    message: string = "An error occurred",
    details: any = null,
  ): ApiResponse {
    return {
      statusCode,
      message,
      details,
    };
  }

  /**
   * Generates 400 Bad Request response
   *
   * @param message - Error message
   * @param details - Additional error details
   * @returns Standardized bad request response object
   */
  static badRequest(
    message: string = "Bad Request",
    details: any = null,
  ): ApiResponse {
    return this.error(400, message, details);
  }

  /**
   * Generates 404 Not Found response
   *
   * @param message - Error message
   * @param details - Additional error details
   * @returns Standardized not found response object
   */
  static notFound(
    message: string = "Not Found",
    details: any = null,
  ): ApiResponse {
    return this.error(404, message, details);
  }
}

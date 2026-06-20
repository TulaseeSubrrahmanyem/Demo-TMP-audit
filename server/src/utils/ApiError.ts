import { ERROR_META, type ErrorCode } from '../constants/errorCodes';

export class ApiError extends Error {
  readonly statusCode: number;
  readonly code: ErrorCode;

  constructor(code: ErrorCode, message?: string) {
    const meta = ERROR_META[code];
    super(message ?? meta.message);
    this.name = 'ApiError';
    this.code = code;
    this.statusCode = meta.status;
    Object.setPrototypeOf(this, new.target.prototype);
  }

  static unauthorized(code: ErrorCode = 'UNAUTHORIZED') {
    return new ApiError(code);
  }

  static forbidden() {
    return new ApiError('FORBIDDEN');
  }

  static notFound(code: ErrorCode = 'NOT_FOUND') {
    return new ApiError(code);
  }

  static internal() {
    return new ApiError('INTERNAL_ERROR');
  }
}

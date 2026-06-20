export class ApiResponse {
  static ok<T>(data: T, message?: string) {
    return {
      success: true as const,
      data,
      ...(message ? { message } : {}),
    };
  }

  static created<T>(data: T, message?: string) {
    return {
      success: true as const,
      data,
      ...(message ? { message } : {}),
    };
  }

  static paginated<T>(
    data: T[],
    pagination: { page: number; limit: number; total: number }
  ) {
    return { success: true as const, data, pagination };
  }
}

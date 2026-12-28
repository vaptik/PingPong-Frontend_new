interface ProblemDetailsBody {
  title?: string | null;
  detail?: string | null;
  status?: number | null;
  errors?: Record<string, string[]> | null;
}

export class ApiError extends Error {
  readonly status: number;
  readonly errors: Record<string, string[]>;
  readonly raw: unknown;

  constructor(
    status: number,
    message: string,
    options: { errors?: Record<string, string[]>; raw?: unknown } = {},
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = options.errors ?? {};
    this.raw = options.raw;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isNetworkError() {
    return this.status === 0;
  }

  hasCode(code: string) {
    return code in this.errors;
  }

  get messages(): string[] {
    return Object.values(this.errors).flat();
  }

  static async fromResponse(res: Response): Promise<ApiError> {
    const text = await res.text().catch(() => '');
    const isJson = (res.headers.get('content-type') ?? '').includes('json');

    let body: unknown = text;
    if (isJson && text) {
      try {
        body = JSON.parse(text);
      } catch {
        throw 'hui';
      }
    }

    if (isProblemDetails(body)) {
      const errors = body.errors ?? {};
      const firstError = Object.values(errors)[0]?.[0];
      const message = firstError ?? body.detail ?? body.title ?? defaultMessage(res.status);
      return new ApiError(res.status, message, { errors, raw: body });
    }

    return new ApiError(res.status, defaultMessage(res.status), { raw: body });
  }
}

function isProblemDetails(value: unknown): value is ProblemDetailsBody {
  return typeof value === 'object' && value !== null && ('title' in value || 'errors' in value);
}

function defaultMessage(status: number): string {
  if (status === 400) return 'Некорректный запрос';
  if (status === 401) return 'Требуется вход в аккаунт';
  if (status === 403) return 'Недостаточно прав';
  if (status === 404) return 'Не найдено';
  if (status === 409) return 'Конфликт данных';
  if (status === 429) return 'Слишком много запросов, попробуйте позже';
  if (status >= 500) return 'Ошибка сервера, попробуйте позже';
  return `Ошибка ${status}`;
}

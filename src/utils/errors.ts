import { isAxiosError } from 'axios';

/** Reads both the ApiResponse wrapper and ASP.NET Core's validation ProblemDetails. */
export function getErrorMessages(error: unknown): string[] {
  if (isAxiosError(error)) {
    if (!error.response) {
      return ['Cannot reach the server. Check that the API is running and that CORS allows this site.'];
    }
    const body = error.response.data as
      | { Errors?: string[]; errors?: Record<string, string[]>; title?: string }
      | string
      | undefined;
    if (body && typeof body === 'object') {
      const list = body.Errors ?? Object.values(body.errors ?? {}).flat();
      if (list.length) return list;
      if (body.title) return [body.title];
    }
    return [`The request failed (status ${error.response.status}).`];
  }
  return [error instanceof Error ? error.message : 'Something went wrong.'];
}

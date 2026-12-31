import type { z } from 'zod';

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function request(method: string, path: string): Promise<Response> {
  const response = await fetch(`/api${path}`, { method });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new ApiError(response.status, body?.message ?? response.statusText);
  }
  return response;
}

/** Sends a request and checks the response against the shared contract schema. */
export async function apiRequest<Schema extends z.ZodType>(
  method: 'GET' | 'PUT' | 'DELETE',
  path: string,
  schema: Schema,
): Promise<z.infer<Schema>> {
  const response = await request(method, path);
  return schema.parse(await response.json());
}

export async function apiSend(method: 'DELETE', path: string): Promise<void> {
  await request(method, path);
}

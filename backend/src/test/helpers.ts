import request from 'supertest';
import type { Express } from 'express';
import type TestAgent from 'supertest/lib/agent';

/** Pull the readable csrf_token value out of a Set-Cookie header array. */
export function extractCsrf(res: request.Response): string {
  const cookies = (res.headers['set-cookie'] as unknown as string[]) || [];
  const csrf = cookies.find((c) => c.startsWith('csrf_token='));
  return csrf ? decodeURIComponent(csrf.split('=')[1].split(';')[0]) : '';
}

export interface AuthedClient {
  agent: TestAgent;
  csrf: string;
  userId: string;
}

let counter = 0;

/** Register a fresh user and return a cookie-persisting agent plus its CSRF token. */
export async function registerClient(
  app: Express,
  overrides: Partial<{ email: string; password: string; name: string }> = {}
): Promise<AuthedClient> {
  const agent = request.agent(app);
  const creds = {
    email: overrides.email ?? `user${counter++}@test.com`,
    password: overrides.password ?? 'password123',
    name: overrides.name ?? 'Test User',
  };
  const res = await agent.post('/api/v1/auth/register').send(creds);
  return { agent, csrf: extractCsrf(res), userId: res.body.user?.id };
}

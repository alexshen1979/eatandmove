import type { Context, Next } from 'koa';
import jwt from 'jsonwebtoken';
import { config } from './config.js';

export interface AuthUser {
  id: string;
  role: 'user' | 'admin';
  username?: string;
}

declare module 'koa' {
  interface DefaultState {
    auth?: AuthUser;
  }
}

export function signUserToken(userId: string) {
  return jwt.sign({ sub: userId, role: 'user' }, config.jwtSecret, { expiresIn: '30d' });
}

export function signAdminToken(username: string) {
  return jwt.sign({ sub: username, role: 'admin', username }, config.jwtSecret, { expiresIn: '12h' });
}

export async function optionalAuth(ctx: Context, next: Next) {
  const token = readBearer(ctx);
  if (token) {
    try {
      const payload = jwt.verify(token, config.jwtSecret) as jwt.JwtPayload;
      ctx.state.auth = {
        id: String(payload.sub),
        role: payload.role === 'admin' ? 'admin' : 'user',
        username: payload.username ? String(payload.username) : undefined,
      };
    } catch {
      // Public endpoints keep working with anonymous users.
    }
  }
  await next();
}

export async function requireUser(ctx: Context, next: Next) {
  await optionalAuth(ctx, async () => undefined);
  if (!ctx.state.auth || ctx.state.auth.role !== 'user') {
    ctx.status = 401;
    ctx.body = { success: false, message: '请先登录' };
    return;
  }
  await next();
}

export async function requireAdmin(ctx: Context, next: Next) {
  await optionalAuth(ctx, async () => undefined);
  if (!ctx.state.auth || ctx.state.auth.role !== 'admin') {
    ctx.status = 401;
    ctx.body = { success: false, message: '请先登录管理后台' };
    return;
  }
  await next();
}

function readBearer(ctx: Context) {
  const header = ctx.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  return match?.[1];
}

import type { Context, Next } from 'koa';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

export async function errorHandler(ctx: Context, next: Next) {
  try {
    await next();
  } catch (err) {
    if (err instanceof ZodError) {
      ctx.status = 422;
      ctx.body = { success: false, message: '参数不正确', errors: err.flatten() };
      return;
    }
    if (err instanceof AppError) {
      ctx.status = err.status;
      ctx.body = { success: false, message: err.message };
      return;
    }
    const message = err instanceof Error ? err.message : '服务异常';
    ctx.status = 500;
    ctx.body = { success: false, message };
  }
}

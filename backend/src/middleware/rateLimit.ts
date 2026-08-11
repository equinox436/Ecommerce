import { Request, Response, NextFunction } from 'express';

// No-op rate limiters - rate limiting disabled
const noOpLimiter = (_req: Request, _res: Response, next: NextFunction) => next();

export const authLimiter = noOpLimiter;
export const apiLimiter = noOpLimiter;
export const aiLimiter = noOpLimiter;

import { IUser } from './user.types';

declare global {
  namespace Express {
    interface User extends IUser {}
    interface Request {
      /** UUID v4 set by correlationMiddleware — present on every request. */
      requestId: string;
    }
  }
}

export {};

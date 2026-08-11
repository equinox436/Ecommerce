import { Request, Response, NextFunction } from 'express';
import passport from 'passport';
import { User } from '../models';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { AppError } from '../utils/errors';
import { config } from '../config';
import {
  setAuthCookies,
  clearAuthCookies,
  hashToken,
  safeEqual,
  REFRESH_COOKIE,
} from '../utils/cookies';

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password, name } = req.body;

    const existing = await User.findOne({ email });
    if (existing) throw new AppError(409, 'Email already registered');

    const user = await User.create({ email, password, name });
    await issueSession(res, user);

    res.status(201).json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password +refreshTokenHash');
    if (!user || !user.password) throw new AppError(401, 'Invalid credentials');

    const valid = await user.comparePassword(password);
    if (!valid) throw new AppError(401, 'Invalid credentials');

    await issueSession(res, user);

    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const refreshToken = req.cookies?.[REFRESH_COOKIE];
    if (!refreshToken) throw new AppError(401, 'Missing refresh token');

    const payload = verifyRefreshToken(refreshToken);
    const user = await User.findById(payload.userId).select('+refreshTokenHash');
    // Compare the presented token against the stored hash in constant time.
    if (!user || !user.refreshTokenHash || !safeEqual(user.refreshTokenHash, hashToken(refreshToken))) {
      throw new AppError(401, 'Invalid refresh token');
    }

    // Rotate: a fresh refresh token invalidates the previous one.
    await issueSession(res, user);

    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    // Revoke the stored refresh token server-side so it cannot be replayed.
    if (req.user?._id) {
      await User.findByIdAndUpdate(req.user._id, { $unset: { refreshTokenHash: '' } });
    }
    clearAuthCookies(res);
    res.json({ message: 'Logged out' });
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response): Promise<void> {
  res.json({ user: sanitizeUser(req.user!) });
}

export function googleAuth(req: Request, res: Response, next: NextFunction): void {
  passport.authenticate('google', { scope: ['profile', 'email'], session: false })(req, res, next);
}

export async function googleCallback(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = req.user!;
    await issueSession(res, user);
    // Tokens travel in httpOnly cookies, never in the redirect URL.
    res.redirect(`${config.frontendUrl}/auth/callback`);
  } catch (err) {
    next(err);
  }
}

/** Mint a token pair, persist the refresh-token hash, and set the auth cookies. */
async function issueSession(
  res: Response,
  user: { _id: { toString(): string }; email: string; role: 'user' | 'admin' }
): Promise<void> {
  const payload = { userId: user._id.toString(), email: user.email, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  // Persist the rotating refresh-token hash via an atomic update so this works
  // for both freshly-created documents and the plain `req.user` from passport.
  await User.findByIdAndUpdate(user._id, { refreshTokenHash: hashToken(refreshToken) });

  setAuthCookies(res, { accessToken, refreshToken });
}

function sanitizeUser(user: { _id: unknown; email: string; name: string; avatar?: string; role: string }) {
  return {
    id: user._id,
    email: user.email,
    name: user.name,
    avatar: user.avatar,
    role: user.role,
  };
}

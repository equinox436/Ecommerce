/**
 * Passport.js strategy configuration.
 * Extracted from middleware/auth.ts so it lives in the config layer
 * alongside the other infrastructure setup (database, redis, etc.).
 *
 * Call `configurePassport()` once at application startup (inside app.ts).
 */
import passport from 'passport';
import { Strategy as JwtStrategy, ExtractJwt, JwtFromRequestFunction } from 'passport-jwt';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { config } from './index';
import { User } from '../models';
import { JwtPayload } from '../types';
import { ACCESS_COOKIE } from '../utils/cookies';
import type { Request } from 'express';

// Prefer the httpOnly access-token cookie; fall back to a Bearer header so
// non-browser API clients (and tests) can still authenticate.
const cookieExtractor: JwtFromRequestFunction = (req: Request) =>
  (req?.cookies?.[ACCESS_COOKIE] as string | undefined) ?? null;

export function configurePassport(): void {
  passport.use(
    new JwtStrategy(
      {
        jwtFromRequest: ExtractJwt.fromExtractors([
          cookieExtractor,
          ExtractJwt.fromAuthHeaderAsBearerToken(),
        ]),
        secretOrKey: config.jwt.secret,
      },
      async (payload: JwtPayload, done) => {
        try {
          const user = await User.findById(payload.userId);
          if (!user) return done(null, false);
          return done(null, user);
        } catch (err) {
          return done(err, false);
        }
      }
    )
  );

  if (config.google.clientId && config.google.clientSecret) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: config.google.clientId,
          clientSecret: config.google.clientSecret,
          callbackURL: config.google.callbackUrl,
        },
        async (_accessToken, _refreshToken, profile, done) => {
          try {
            let user = await User.findOne({ googleId: profile.id });

            if (!user) {
              user = await User.findOne({ email: profile.emails?.[0]?.value });
              if (user) {
                user.googleId = profile.id;
                await user.save();
              } else {
                user = await User.create({
                  googleId: profile.id,
                  email: profile.emails?.[0]?.value,
                  name: profile.displayName,
                  avatar: profile.photos?.[0]?.value,
                });
              }
            }

            return done(null, user);
          } catch (err) {
            return done(err as Error, undefined);
          }
        }
      )
    );
  }
}

/**
 * User repository — all MongoDB queries for the User collection.
 * Controllers and services must never call Mongoose models directly.
 */
import { User } from '../models';
import type { UserDocument } from '../models/User';

export class UserRepository {
  findByEmail(email: string, includeSecrets = false) {
    const q = User.findOne({ email });
    if (includeSecrets) q.select('+password +refreshTokenHash');
    return q;
  }

  findById(id: string) {
    return User.findById(id);
  }

  findByGoogleId(googleId: string) {
    return User.findOne({ googleId });
  }

  create(data: Pick<UserDocument, 'email' | 'name'> & { password?: string; googleId?: string; avatar?: string }) {
    return User.create(data);
  }

  /** Atomically update specific fields — never the whole document. */
  update(id: string, fields: Partial<Pick<UserDocument, 'googleId' | 'refreshTokenHash'>>) {
    return User.findByIdAndUpdate(id, fields, { new: true });
  }

  unsetRefreshToken(id: string) {
    return User.findByIdAndUpdate(id, { $unset: { refreshTokenHash: '' } });
  }
}

export const userRepository = new UserRepository();

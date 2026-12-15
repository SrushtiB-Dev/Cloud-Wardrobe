import User, { ACCOUNT_STATUSES } from '../models/User.js';
import { env } from '../config/env.js';
import { verifyAuthToken } from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';

export async function authenticate(req, _res, next) {
  try {
    const token = req.cookies?.[env.cookieName];
    if (!token) {
      return next(new AppError('Authentication required. Please log in.', 401));
    }

    let decoded;
    try {
      decoded = verifyAuthToken(token);
    } catch {
      return next(new AppError('Invalid or expired session. Please log in again.', 401));
    }

    const user = await User.findById(decoded.sub).select('+passwordChangedAt');
    if (!user) {
      return next(new AppError('Account no longer exists.', 401));
    }

    if (user.accountStatus !== ACCOUNT_STATUSES.ACTIVE) {
      return next(new AppError('Your account is suspended. Please contact support.', 403));
    }

    if (user.passwordChangedAt) {
      const changedTimestamp = Math.floor(user.passwordChangedAt.getTime() / 1000);
      if (decoded.iat < changedTimestamp) {
        return next(new AppError('Password was recently changed. Please log in again.', 401));
      }
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}

export function authorizeRoles(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('You do not have permission to perform this action.', 403));
    }
    return next();
  };
}

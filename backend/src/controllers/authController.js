import crypto from 'crypto';
import User, { ACCOUNT_STATUSES, USER_ROLES } from '../models/User.js';
import { env } from '../config/env.js';
import {
  signAuthToken,
  getAuthCookieOptions,
  getClearCookieOptions,
} from '../utils/jwt.js';
import { AppError } from '../utils/AppError.js';
import { sendPasswordResetEmail } from '../services/emailService.js';

function setAuthCookieAndRespond(res, user, statusCode, message) {
  const token = signAuthToken(user);
  res.cookie(env.cookieName, token, getAuthCookieOptions());
  return res.status(statusCode).json({
    success: true,
    message,
    user: user.toSafeObject(),
  });
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return next(new AppError('An account with this email already exists.', 409));
    }

    // Public registration is strictly restricted to customer role
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: USER_ROLES.CUSTOMER,
    });

    return setAuthCookieAndRespond(res, user, 201, 'Account created successfully.');
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password, portal } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return next(new AppError('Invalid email or password.', 401));
    }

    if (user.accountStatus !== ACCOUNT_STATUSES.ACTIVE) {
      return next(new AppError('Your account is suspended. Please contact support.', 403));
    }

    if (portal === 'admin' && user.role !== USER_ROLES.ADMIN) {
      return next(new AppError('Admin access required for this portal.', 403));
    }

    return setAuthCookieAndRespond(res, user, 200, 'Logged in successfully.');
  } catch (err) {
    return next(err);
  }
}

export function logout(_req, res) {
  res.clearCookie(env.cookieName, getClearCookieOptions());
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
}

export function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: req.user.toSafeObject(),
  });
}

export async function forgotPassword(req, res, next) {
  try {
    const normalizedEmail = req.body.email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If an account with that email exists, a password reset link has been prepared.',
      });
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.passwordResetTokenHash = tokenHash;
    user.passwordResetExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${env.frontendUrl.replace(/\/$/, '')}/reset-password?token=${rawToken}`;
    const emailResult = await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
    });

    if (!emailResult.sent) {
      return res.status(200).json({
        success: true,
        emailSent: false,
        message:
          'SMTP email delivery is not configured on this server. Configure SMTP_* variables in backend/.env to send reset emails.',
      });
    }

    return res.status(200).json({
      success: true,
      emailSent: true,
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    const tokenHash = crypto.createHash('sha256').update(token.trim()).digest('hex');

    const user = await User.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { $gt: new Date() },
    }).select('+passwordResetTokenHash +passwordResetExpiresAt');

    if (!user) {
      return next(new AppError('Invalid or expired password reset token.', 400));
    }

    user.password = password;
    user.passwordResetTokenHash = null;
    user.passwordResetExpiresAt = null;
    await user.save();

    return setAuthCookieAndRespond(res, user, 200, 'Password has been reset successfully.');
  } catch (err) {
    return next(err);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    if (!user || !(await user.comparePassword(currentPassword))) {
      return next(new AppError('Current password is incorrect.', 401));
    }

    user.password = newPassword;
    await user.save();

    return setAuthCookieAndRespond(res, user, 200, 'Password updated successfully.');
  } catch (err) {
    return next(err);
  }
}

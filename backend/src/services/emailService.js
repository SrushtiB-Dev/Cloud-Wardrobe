import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

export function isSmtpConfigured() {
  const { host, user, pass } = env.smtp;
  if (!host || !user || !pass) return false;
  if (user === 'your_smtp_user' || pass === 'your_smtp_pass') return false;
  return true;
}

function createTransporter() {
  return nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.smtp.user,
      pass: env.smtp.pass,
    },
  });
}

export async function sendPasswordResetEmail({ to, name, resetUrl }) {
  if (!isSmtpConfigured()) {
    return {
      sent: false,
      reason: 'SMTP credentials are not configured in environment variables.',
    };
  }

  const transporter = createTransporter();
  await transporter.sendMail({
    from: env.smtp.from,
    to,
    subject: 'Cloud-Wardrobe — Password Reset Request',
    text: [
      `Hi ${name || 'there'},`,
      '',
      'We received a request to reset your Cloud-Wardrobe password.',
      `Reset your password using the link below (valid for 15 minutes):`,
      resetUrl,
      '',
      'If you did not request this, you can safely ignore this email.',
    ].join('\n'),
    html: `
      <div style="font-family: 'DM Sans', Arial, sans-serif; color: #292929; background: #FAF7F2; padding: 24px;">
        <div style="max-width: 520px; margin: 0 auto; background: #FFFFFF; border-radius: 12px; padding: 28px; border: 1px solid #e5e0d8;">
          <h2 style="color: #1B3B2B; margin-top: 0;">Cloud-Wardrobe Password Reset</h2>
          <p>Hi ${name || 'there'},</p>
          <p>We received a request to reset your Cloud-Wardrobe account password. Click the button below to choose a new password. This link expires in <strong>15 minutes</strong>.</p>
          <p style="margin: 24px 0;">
            <a href="${resetUrl}" style="background: #1B3B2B; color: #FFFFFF; padding: 12px 22px; border-radius: 8px; text-decoration: none; font-weight: 600; display: inline-block;">Reset Password</a>
          </p>
          <p style="font-size: 13px; color: #5A5A5A;">If you did not request a password reset, please ignore this email.</p>
        </div>
      </div>
    `,
  });

  return { sent: true };
}

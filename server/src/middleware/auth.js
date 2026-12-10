import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { query } from '../config/database.js';
import { AppError } from '../utils/AppError.js';
import { SESSION_COOKIE } from '../utils/token.js';

export async function requireAuth(req, _res, next) {
  try {
    const bearer = req.get('authorization')?.replace(/^Bearer\s+/i, '');
    const token = req.cookies[SESSION_COOKIE] || bearer;
    if (!token) throw new AppError('Please sign in to continue.', 401);

    const payload = jwt.verify(token, env.jwtSecret, {
      algorithms: ['HS256'],
      audience: env.jwtAudience,
      issuer: env.jwtIssuer
    });
    const users = await query(
      'SELECT id, donor_id, email, role, is_active FROM users WHERE id = :id LIMIT 1',
      { id: payload.sub }
    );
    const user = users[0];
    if (!user || !user.is_active) throw new AppError('This account is unavailable.', 401);
    req.user = { ...user, is_active: Boolean(user.is_active) };
    next();
  } catch (error) {
    next(error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError' ? new AppError('Your session has expired. Please sign in again.', 401) : error);
  }
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return next(new AppError('You do not have permission to do this.', 403));
    next();
  };
}

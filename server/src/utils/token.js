import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const SESSION_COOKIE = 'blood_bond_session';

export function createToken(user) {
  return jwt.sign({ sub: user.id }, env.jwtSecret, {
    algorithm: 'HS256',
    audience: env.jwtAudience,
    expiresIn: '8h',
    issuer: env.jwtIssuer
  });
}

export function setSessionCookie(res, token) {
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: env.cookieSecure,
    // The production website and API are served from the same Blood Bond
    // domain. Lax prevents cross-site requests from carrying this cookie.
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/'
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(SESSION_COOKIE, { httpOnly: true, secure: env.cookieSecure, sameSite: 'lax', path: '/' });
}

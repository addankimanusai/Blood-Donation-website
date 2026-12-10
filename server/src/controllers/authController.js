import bcrypt from 'bcryptjs';
import { query } from '../config/database.js';
import { AppError } from '../utils/AppError.js';
import { clearSessionCookie, createToken, setSessionCookie } from '../utils/token.js';

const publicUser = (user) => ({ id: user.id, email: user.email, role: user.role, donorId: user.donor_id ?? null });
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_MINUTES = 15;
const DUMMY_PASSWORD_HASH = '$2a$12$QCoCrtIcqxV6KnkoHLWS3u8Q7XgkvG17V8oCmKDH1tnSgW1aPrE5S';

export async function register(req, res) {
  const { email, password } = req.body;
  const existing = await query('SELECT id FROM users WHERE email = :email LIMIT 1', { email });
  if (existing.length) throw new AppError('An account with this email already exists.', 409);
  const passwordHash = await bcrypt.hash(password, 12);
  const result = await query(
    "INSERT INTO users (email, password_hash, role, is_active) VALUES (:email, :passwordHash, 'donor', TRUE)",
    { email, passwordHash }
  );
  const user = { id: result.insertId, email, role: 'donor', donor_id: null };
  setSessionCookie(res, createToken(user));
  res.status(201).json({ success: true, data: { user: publicUser(user) }, message: 'Your account is ready.' });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const users = await query(
    'SELECT id, donor_id, email, password_hash, role, is_active, failed_login_attempts, locked_until FROM users WHERE email = :email LIMIT 1',
    { email }
  );
  const user = users[0];
  if (user?.locked_until && new Date(user.locked_until) > new Date()) {
    await bcrypt.compare(password, user.password_hash);
    throw new AppError('Too many unsuccessful attempts. Please try again in 15 minutes.', 429);
  }
  if (user?.locked_until) {
    await query('UPDATE users SET failed_login_attempts = 0, locked_until = NULL WHERE id = :id', { id: user.id });
    user.failed_login_attempts = 0;
  }
  const passwordMatches = await bcrypt.compare(password, user?.password_hash || DUMMY_PASSWORD_HASH);
  if (!user || !user.is_active || !passwordMatches) {
    if (user?.is_active) {
      await query(
        `UPDATE users
         SET failed_login_attempts = failed_login_attempts + 1,
             locked_until = IF(failed_login_attempts + 1 >= :maximum, DATE_ADD(NOW(), INTERVAL ${LOCK_MINUTES} MINUTE), NULL)
         WHERE id = :id`,
        { id: user.id, maximum: MAX_FAILED_ATTEMPTS }
      );
    }
    throw new AppError('Email or password is incorrect.', 401);
  }
  await query('UPDATE users SET last_login = NOW(), failed_login_attempts = 0, locked_until = NULL WHERE id = :id', { id: user.id });
  setSessionCookie(res, createToken(user));
  res.json({ success: true, data: { user: publicUser(user) }, message: 'Welcome back.' });
}

export async function me(req, res) {
  const donors = req.user.donor_id
    ? await query('SELECT id, name, age, phone, gender, blood_group AS bloodGroup, state, city, is_active AS isActive, last_donation_date AS lastDonationDate, next_eligible_date AS nextEligibleDate FROM donors WHERE id = :id', { id: req.user.donor_id })
    : [];
  res.json({ success: true, data: { user: publicUser(req.user), donor: donors[0] || null } });
}

export function logout(_req, res) {
  clearSessionCookie(res);
  res.json({ success: true, message: 'You are signed out.' });
}

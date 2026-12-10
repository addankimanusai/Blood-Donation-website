import { AppError } from '../utils/AppError.js';

const unsafeMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

// Cookie sessions are SameSite=Lax. This extra header ensures state-changing
// browser requests originate from our JavaScript client rather than an HTML form
// on an attacker-controlled site (which cannot add this header without CORS).
export function requireTrustedRequest(req, _res, next) {
  if (!unsafeMethods.has(req.method)) return next();
  if (req.get('x-blood-bond-request') !== '1') {
    return next(new AppError('Invalid browser request.', 403));
  }
  next();
}

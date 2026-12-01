import { fail } from '../utils/response.js';

export function requireAdmin(req, res, next) {
  const allowed = (process.env.ADMIN_USER_IDS || '').split(',').map(x => x.trim()).filter(Boolean);
  if (!allowed.length) return fail(res, 'Admin access is not configured', 503, 'ADMIN_NOT_CONFIGURED');
  if (!allowed.includes(String(req.user?._id || req.user?.id))) return fail(res, 'Administrator access required', 403, 'FORBIDDEN');
  next();
}

import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { failure } from '../utils/apiResponse.js';

export async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
      return failure(res, 401, 'Authentication token is required', 'AUTH_REQUIRED');
    }
    if (!process.env.JWT_SECRET) {
      return failure(res, 500, 'Authentication is not configured', 'AUTH_CONFIG_ERROR');
    }
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('-passwordHash');
    if (!user) return failure(res, 401, 'Account no longer exists', 'INVALID_TOKEN');
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
      return failure(res, 401, 'Invalid or expired authentication token', 'INVALID_TOKEN');
    }
    next(error);
  }
}

export const requireAuth = authenticate;

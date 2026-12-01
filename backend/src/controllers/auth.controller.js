import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { success, failure } from '../utils/apiResponse.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernamePattern = /^[a-zA-Z0-9_]{3,24}$/;

function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    username: user.username,
    email: user.email,
    university: user.university,
    department: user.department,
    rating: user.rating,
    problemsSolved: user.problemsSolved,
    totalBattles: user.totalBattles,
    wins: user.wins,
    losses: user.losses,
    draws: user.draws,
    createdAt: user.createdAt
  };
}

function issueToken(user) {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing');
  return jwt.sign(
    { sub: user._id.toString(), username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d', issuer: 'codevasuki' }
  );
}

export async function register(req, res, next) {
  try {
    const { name, username, email, password, university = '', department = '' } = req.body || {};
    if (!name?.trim() || !username?.trim() || !email?.trim() || !password) {
      return failure(res, 400, 'Name, username, email and password are required', 'VALIDATION_ERROR');
    }
    if (!emailPattern.test(email.trim())) return failure(res, 400, 'Enter a valid email address', 'VALIDATION_ERROR');
    if (!usernamePattern.test(username.trim())) {
      return failure(res, 400, 'Username must be 3–24 characters (letters, numbers or underscore)', 'VALIDATION_ERROR');
    }
    if (password.length < 8 || password.length > 72) {
      return failure(res, 400, 'Password must be between 8 and 72 characters', 'VALIDATION_ERROR');
    }
    if (name.trim().length > 80) return failure(res, 400, 'Name is too long', 'VALIDATION_ERROR');

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim().toLowerCase();
    const duplicate = await User.findOne({ $or: [{ email: normalizedEmail }, { username: normalizedUsername }] });
    if (duplicate) {
      const field = duplicate.email === normalizedEmail ? 'Email' : 'Username';
      return failure(res, 409, `${field} is already registered`, 'DUPLICATE_ACCOUNT');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name: name.trim(), username: normalizedUsername, email: normalizedEmail,
      passwordHash, university: String(university).trim(), department: String(department).trim()
    });
    return success(res, 'Account created successfully', {
      user: publicUser(user), token: issueToken(user)
    }, 201);
  } catch (error) {
    if (error.code === 11000) return failure(res, 409, 'Email or username is already registered', 'DUPLICATE_ACCOUNT');
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email?.trim() || !password) return failure(res, 400, 'Email and password are required', 'VALIDATION_ERROR');
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return failure(res, 401, 'Invalid email or password', 'INVALID_CREDENTIALS');
    }
    return success(res, 'Login successful', {
      user: publicUser(user), token: issueToken(user)
    });
  } catch (error) {
    next(error);
  }
}

export async function me(req, res) {
  return success(res, 'Current user fetched', { user: publicUser(req.user) });
}

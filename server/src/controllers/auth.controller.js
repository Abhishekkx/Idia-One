import { User } from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/response.js';

const authPayload = (user) => ({ token: signToken(user), user: user.toJSON() });

export const register = async (req, res) => {
  const { name, email, phone, password } = req.valid.body;

  if (await User.exists({ email })) {
    throw ApiError.conflict('An account with this email already exists');
  }

  const user = await User.create({ name, email, phone, password, lastLoginAt: new Date() });
  sendSuccess(res, { status: 201, message: 'Account created', data: authPayload(user) });
};

export const login = async (req, res) => {
  const { email, password } = req.valid.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw ApiError.unauthorized('Email or password is incorrect');
  }

  user.lastLoginAt = new Date();
  await user.save();
  sendSuccess(res, { message: 'Signed in', data: authPayload(user) });
};

export const me = async (req, res) => {
  sendSuccess(res, { data: { user: req.user.toJSON() } });
};

export const logout = async (_req, res) => {
  sendSuccess(res, { message: 'Signed out' });
};

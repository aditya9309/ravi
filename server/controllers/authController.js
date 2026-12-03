import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

function signAccessToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '30m' });
}

export async function register(request, response, next) {
  try {
    const { name, email, password, phone } = request.body;
    if (!name || !email || !password || password.length < 10) {
      response.status(400).json({ success: false, message: 'Name, email and a password of at least 10 characters are required' });
      return;
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      response.status(409).json({ success: false, message: 'An account already exists for this email' });
      return;
    }

    const user = await User.create({ name, email, password, phone, role: 'Customer' });
    response.status(201).json({
      success: true,
      data: { id: user.id, name: user.name, email: user.email, role: user.role },
      token: signAccessToken(user),
    });
  } catch (error) {
    next(error);
  }
}

export async function login(request, response, next) {
  try {
    const { email, password } = request.body;
    if (!email || !password) {
      response.status(400).json({ success: false, message: 'Email and password are required' });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user || user.blocked || !(await user.comparePassword(password))) {
      response.status(401).json({ success: false, message: 'Invalid email or password' });
      return;
    }

    response.json({
      success: true,
      data: { id: user.id, name: user.name, email: user.email, role: user.role },
      token: signAccessToken(user),
    });
  } catch (error) {
    next(error);
  }
}

export function me(request, response) {
  response.json({
    success: true,
    data: { id: request.user.id, name: request.user.name, email: request.user.email, role: request.user.role },
  });
}

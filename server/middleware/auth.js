import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export function requireAuth(requiredRoles = []) {
  return async function authMiddleware(request, response, next) {
    try {
      const authorization = request.headers.authorization || '';
      const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
      if (!token) {
        response.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.sub).select('+password');
      if (!user || user.blocked) {
        response.status(401).json({ success: false, message: 'Account is unavailable' });
        return;
      }
      if (requiredRoles.length > 0 && !requiredRoles.includes(user.role)) {
        response.status(403).json({ success: false, message: 'Insufficient permissions' });
        return;
      }

      request.user = user;
      next();
    } catch (error) {
      if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
        response.status(401).json({ success: false, message: 'Invalid or expired authentication token' });
        return;
      }
      next(error);
    }
  };
}

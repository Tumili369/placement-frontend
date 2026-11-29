import { verifyToken, COOKIE_NAME } from '../utils/token.js';
import { query } from '../config/db.js';

export const requireAuth = async (req, res, next) => {
  try {
    // Check for cookie or Authorization Bearer header
    let token = req.cookies?.[COOKIE_NAME];

    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please log in.'
      });
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.userId) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired session. Please log in again.'
      });
    }

    // Fetch user from DB to verify existence and get latest data
    const userResult = await query(
      'SELECT id, name, email, created_at FROM users WHERE id = $1',
      [decoded.userId]
    );

    if (userResult.rowCount === 0) {
      return res.status(401).json({
        success: false,
        message: 'User account no longer exists.'
      });
    }

    req.user = userResult.rows[0];
    next();
  } catch (error) {
    console.error('[Auth Middleware Error]:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server authentication error'
    });
  }
};

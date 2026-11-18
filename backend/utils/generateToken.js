import jwt from 'jsonwebtoken';

/**
 * Generate JWT token and optionally set HTTP-only cookie
 * @param {Object} res - Express response object
 * @param {Object} payload - User identification payload { id, role, email, username }
 * @returns {String} token
 */
export const generateToken = (res, payload) => {
  const secret = process.env.JWT_SECRET || 'visiontrack_super_secret_jwt_key_2026_secure';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

  const token = jwt.sign(payload, secret, { expiresIn });

  if (res) {
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });
  }

  return token;
};

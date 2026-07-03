import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secure-jwt-secret-key-1337';

export const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      token = req.headers.authorization.split(' ')[1];

      const decoded = jwt.verify(token, JWT_SECRET);

      const doc = await User.findById(decoded.id);

      if (!doc) {
        console.error('User not found in database for ID:', decoded.id);
        res.status(401);
        throw new Error('Not authorized, user not found');
      }

      const { password, ...userWithoutPassword } = doc.toObject();
      req.user = userWithoutPassword;

      next();
    } catch (error) {
      console.error('JWT Verification Error:', error);
      res.status(401);
      throw new Error('Not authorized, token failed');
    }
  }

  if (!token) {
    console.error('No token provided in request');
    res.status(401);
    throw new Error('Not authorized, no token');
  }
});

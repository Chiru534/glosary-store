const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const prisma = require('../prisma');

const router = express.Router();

// Input validation schema
const loginSchema = z.object({
  loginId: z.string().min(1, 'Login ID is required'),
  password: z.string().min(6),
});

const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  mobile: z.string().min(10, 'Mobile number must be at least 10 digits'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
});

router.post('/register', async (req, res, next) => {
  try {
    const validation = registerSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ 
        message: 'Invalid input data', 
        errors: validation.error.format() 
      });
    }

    const { email, mobile, password, name } = validation.data;

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { mobile }
        ]
      },
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return res.status(400).json({ message: 'User already exists with this email' });
      }
      return res.status(400).json({ message: 'User already exists with this mobile number' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        mobile,
        password: hashedPassword,
        name,
        role: 'CUSTOMER',
      },
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, mobile: user.mobile, name: user.name, role: user.role },
      process.env.JWT_SECRET || 'fallback-secret-for-dev-only',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        mobile: user.mobile,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const validation = loginSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ 
        message: 'Invalid input data', 
        errors: validation.error.format() 
      });
    }

    const { loginId, password } = validation.data;

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: loginId },
          { mobile: loginId }
        ]
      },
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid login ID or password' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid login ID or password' });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, mobile: user.mobile, name: user.name, role: user.role },
      process.env.JWT_SECRET || 'fallback-secret-for-dev-only',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        mobile: user.mobile,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

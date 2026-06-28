const express = require('express');
const { z } = require('zod');
const prisma = require('../prisma');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Input validation schema for Product
const productSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().min(1, 'Description is required'),
  price: z.number().positive('Price must be a positive number'),
  originalPrice: z.number().positive('Original price must be positive').optional().nullable(),
  category: z.string().min(1, 'Category is required'),
  stockQuantity: z.number().int().nonnegative('Stock quantity cannot be negative'),
  imageUrl: z.string().url().optional().or(z.literal('')),
  unit: z.string().min(1, 'Unit is required'),
  unitSize: z.number().positive('Unit size must be positive'),
  bulkDiscount: z.boolean().default(false),
});

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads folder exists in backend root
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    const filetypes = /jpeg|jpg|png|webp|gif/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only image files (jpg, jpeg, png, webp, gif) are allowed!'));
  }
});

// POST /api/products/upload - Upload product image (Admin only)
router.post('/upload', authMiddleware, (req, res, next) => {
  if (req.user.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Forbidden. Admin resource.' });
  }
  
  upload.single('image')(req, res, function (err) {
    if (err instanceof multer.MulterError) {
      return res.status(400).json({ message: `Upload error: ${err.message}` });
    } else if (err) {
      return res.status(400).json({ message: err.message });
    }
    
    if (!req.file) {
      return res.status(400).json({ message: 'Please select an image file to upload.' });
    }
    
    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    res.json({ imageUrl });
  });
});

// GET /api/products - Get all products (with optional category filter)
router.get('/', async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = category ? { category: String(category) } : {};

    const products = await prisma.product.findMany({
      where: filter,
      orderBy: { createdAt: 'desc' },
    });

    res.json(products);
  } catch (error) {
    next(error);
  }
});

// POST /api/products - Create a new product (Admin only)
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden. Admin resource.' });
    }

    const validation = productSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        message: 'Invalid product data',
        errors: validation.error.format(),
      });
    }

    const newProduct = await prisma.product.create({
      data: validation.data,
    });

    res.status(201).json(newProduct);
  } catch (error) {
    next(error);
  }
});

// PUT /api/products/:id - Update product (Admin only)
router.put('/:id', authMiddleware, async (req, res, next) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden. Admin resource.' });
    }

    const { id } = req.params;

    const validation = productSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        message: 'Invalid product data',
        errors: validation.error.format(),
      });
    }

    // Check if product exists
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: validation.data,
    });

    res.json(updatedProduct);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/products/:id - Delete product (Admin only)
router.delete('/:id', authMiddleware, async (req, res, next) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden. Admin resource.' });
    }

    const { id } = req.params;

    // Check if product exists
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Find all orderIds for this product
    const orderItems = await prisma.orderItem.findMany({
      where: { productId: id },
      select: { orderId: true }
    });
    const orderIds = orderItems.map(item => item.orderId);

    // Delete associated cart items
    await prisma.cartItem.deleteMany({
      where: { productId: id }
    });

    // Delete associated order items
    await prisma.orderItem.deleteMany({
      where: { productId: id }
    });

    // Delete any orders that now have no items
    if (orderIds.length > 0) {
      await prisma.order.deleteMany({
        where: {
          id: { in: orderIds },
          items: { none: {} }
        }
      });
    }

    await prisma.product.delete({ where: { id } });
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

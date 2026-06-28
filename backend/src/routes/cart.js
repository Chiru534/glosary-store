const express = require('express');
const { z } = require('zod');
const prisma = require('../prisma');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all cart routes
router.use(authMiddleware);

// GET /api/cart - Get user's cart items
router.get('/', async (req, res, next) => {
  try {
    const cartItems = await prisma.cartItem.findMany({
      where: { userId: req.user.id },
      include: {
        product: true
      },
      orderBy: { createdAt: 'asc' }
    });
    res.json(cartItems);
  } catch (error) {
    next(error);
  }
});

// POST /api/cart/sync - Sync multiple local storage cart items into db
router.post('/sync', async (req, res, next) => {
  try {
    const syncSchema = z.array(z.object({
      productId: z.string().uuid(),
      quantity: z.number().int().positive()
    }));

    const validation = syncSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ message: 'Invalid sync format', errors: validation.error.format() });
    }

    const items = validation.data;

    // Use transaction to upsert all items
    await prisma.$transaction(
      items.map(item => prisma.cartItem.upsert({
        where: {
          userId_productId: {
            userId: req.user.id,
            productId: item.productId
          }
        },
        update: {
          quantity: item.quantity
        },
        create: {
          userId: req.user.id,
          productId: item.productId,
          quantity: item.quantity
        }
      }))
    );

    const updatedCart = await prisma.cartItem.findMany({
      where: { userId: req.user.id },
      include: { product: true }
    });

    res.json(updatedCart);
  } catch (error) {
    next(error);
  }
});

// POST /api/cart - Add or update a cart item
router.post('/', async (req, res, next) => {
  try {
    const itemSchema = z.object({
      productId: z.string().uuid(),
      quantity: z.number().int().positive()
    });

    const validation = itemSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({ message: 'Invalid item data', errors: validation.error.format() });
    }

    const { productId, quantity } = validation.data;

    // Check product exists and stock quantity
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const cartItem = await prisma.cartItem.upsert({
      where: {
        userId_productId: {
          userId: req.user.id,
          productId
        }
      },
      update: {
        quantity: Math.min(quantity, product.stockQuantity)
      },
      create: {
        userId: req.user.id,
        productId,
        quantity: Math.min(quantity, product.stockQuantity)
      },
      include: {
        product: true
      }
    });

    res.json(cartItem);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/cart/:productId - Remove a product from the cart
router.delete('/:productId', async (req, res, next) => {
  try {
    const { productId } = req.params;

    await prisma.cartItem.deleteMany({
      where: {
        userId: req.user.id,
        productId
      }
    });

    res.json({ message: 'Item removed from cart' });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/cart - Clear the user's cart
router.delete('/', async (req, res, next) => {
  try {
    await prisma.cartItem.deleteMany({
      where: { userId: req.user.id }
    });
    res.json({ message: 'Cart cleared' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

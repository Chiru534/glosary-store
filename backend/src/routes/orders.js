const express = require('express');
const { z } = require('zod');
const prisma = require('../prisma');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Input validation schema for Order Submit
const orderItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().positive('Quantity must be at least 1'),
});

const createOrderSchema = z.object({
  customerName: z.string().min(1, 'Name is required'),
  customerPhone: z.string().min(8, 'Phone number is required'),
  deliveryAddress: z.string().min(5, 'Delivery address is required'),
  deliveryTime: z.string().datetime('Invalid delivery time format').refine((val) => {
    return new Date(val) > new Date();
  }, { message: 'Preferred delivery time must be in the future' }),
  items: z.array(orderItemSchema).min(1, 'Order must contain at least one item'),
});

// GET /api/orders - Get all orders (Admin only)
router.get('/', authMiddleware, async (req, res, next) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden. Admin resource.' });
    }

    const orders = await prisma.order.findMany({
      include: {
        items: {
          include: {
            product: {
              select: {
                name: true,
                imageUrl: true,
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(orders);
  } catch (error) {
    next(error);
  }
});

// GET /api/orders/my-orders - Get orders of the logged in user
router.get('/my-orders', authMiddleware, async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: {
        items: {
          include: {
            product: {
              select: {
                name: true,
                imageUrl: true,
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json(orders);
  } catch (error) {
    next(error);
  }
});

// POST /api/orders - Create a new order (Customer/Auth required)
router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const validation = createOrderSchema.safeParse(req.body);
    if (!validation.success) {
      return res.status(400).json({
        message: 'Invalid order data',
        errors: validation.error.format(),
      });
    }

    const { customerName, customerPhone, deliveryAddress, deliveryTime, items } = validation.data;

    // Use Prisma transaction to ensure all db changes (stock check, order create, item create) are atomic
    const newOrder = await prisma.$transaction(async (tx) => {
      let totalPrice = 0;
      let totalWeight = 0;
      const verifiedItems = [];

      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId }
        });

        if (!product) {
          throw new Error(`Product with ID ${item.productId} not found`);
        }

        if (product.stockQuantity < item.quantity) {
          throw new Error(`Insufficient stock for ${product.name}. Available: ${product.stockQuantity}`);
        }

        // Subtract stock atomically
        await tx.product.update({
          where: { id: item.productId },
          data: { stockQuantity: { decrement: item.quantity } }
        });

        // Compute total weight
        totalWeight += Number(product.unitSize) * item.quantity;

        // Apply bulk discount if enabled and ordering 2 or more units (5% off)
        let itemPrice = Number(product.price);
        if (product.bulkDiscount && item.quantity >= 2) {
          itemPrice = Number((itemPrice * 0.95).toFixed(2));
        }

        const itemTotal = itemPrice * item.quantity;
        totalPrice += itemTotal;

        verifiedItems.push({
          productId: item.productId,
          quantity: item.quantity,
          priceAtOrder: itemPrice,
        });
      }

      // Create Order
      const createdOrder = await tx.order.create({
        data: {
          userId: req.user.id,
          customerName,
          customerPhone,
          deliveryAddress,
          deliveryTime: new Date(deliveryTime),
          totalPrice,
          totalWeight,
          items: {
            create: verifiedItems.map(item => ({
              productId: item.productId,
              quantity: item.quantity,
              priceAtOrder: item.priceAtOrder
            }))
          }
        },
        include: {
          items: true
        }
      });

      // Clear the user's cart in db as the order is booked
      await tx.cartItem.deleteMany({
        where: { userId: req.user.id }
      });

      return createdOrder;
    });

    res.status(201).json(newOrder);
  } catch (error) {
    // If we threw inside the transaction, it rolled back automatically
    if (error.message.includes('not found') || error.message.includes('Insufficient stock')) {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
});

// PUT /api/orders/:id/status - Update order status (Admin only)
router.put('/:id/status', authMiddleware, async (req, res, next) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden. Admin resource.' });
    }

    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['PENDING', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status },
    });

    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
});

// GET /api/orders/:id - Get a specific order by ID (Auth required)
router.get('/:id', authMiddleware, async (req, res, next) => {
  try {
    const { id } = req.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              select: {
                name: true,
                imageUrl: true,
              }
            }
          }
        }
      }
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Verify authorization: only the customer who ordered or an admin can access
    if (order.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden. Access denied.' });
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
});

// POST /api/orders/:orderId/location - Share order geolocation (Auth required)
router.post('/:orderId/location', authMiddleware, async (req, res, next) => {
  try {
    const { orderId } = req.params;
    const { latitude, longitude } = req.body;

    if (typeof latitude !== 'number' || typeof longitude !== 'number') {
      return res.status(400).json({ message: 'Latitude and longitude coordinates must be numbers.' });
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId }
    });

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Verify authorization: only the customer who ordered or an admin can update
    if (order.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden. Access denied.' });
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        latitude,
        longitude
      }
    });

    res.json({ message: 'Location shared successfully', order: updatedOrder });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

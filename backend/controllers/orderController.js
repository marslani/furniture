const { validationResult } = require('express-validator');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { sendOrderNotification } = require('../utils/email');

exports.uploadReceipt = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No receipt file uploaded' });
    }
    const url = `/uploads/payment-receipts/${req.file.filename}`;
    res.json({ url });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.createOrder = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
      paymentReceipt
    } = req.body;

    if (!orderItems || orderItems.length === 0) return res.status(400).json({ message: 'No order items' });

    const normalizedOrderItems = [];
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ message: `Product not found: ${item.product}` });
      normalizedOrderItems.push({
        product: item.product,
        name: item.name || product.name,
        image: item.image || product.image,
        qty: Number(item.qty),
        price: Number(item.price)
      });
    }

    const order = await Order.create({
      user: req.user._id,
      orderItems: normalizedOrderItems,
      shippingAddress,
      paymentMethod,
      paymentReceipt: paymentReceipt || null,
      paymentVerified: false,
      itemsPrice: Number(itemsPrice),
      taxPrice: Number(taxPrice) || 0,
      shippingPrice: Number(shippingPrice) || 0,
      totalPrice: Number(totalPrice)
    });

    console.log('Order created successfully:', {
      orderId: order._id,
      userId: req.user._id,
      totalPrice,
      itemCount: orderItems.length
    });

    // send email notification (async, but we will await so errors are visible)
    try {
      await sendOrderNotification(order);
    } catch (emailErr) {
      console.error('Email send error', emailErr.message);
    }

    // FIX: Emit real-time event via socket.io to all clients
    const io = req.app.get('io');
    if (io) {
      io.to('admins').emit('new-order', order);
      io.emit('notification', {
        type: 'order',
        title: 'New Order',
        message: `New order received for $${totalPrice}`
      });
    }

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/orders/:id
// Allow admins to delete any order, and allow users to delete their own orders
exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // if the requester is not an admin, ensure they own the order
    const isAdmin = req.user && (req.user.role === 'admin' || req.user.role === 'superAdmin');
    if (!isAdmin) {
      // support both populated user ({ _id }) and raw ObjectId
      const orderUserId = order.user && order.user._id ? order.user._id.toString() : (order.user ? order.user.toString() : null)
      if (!orderUserId || orderUserId !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Forbidden' });
      }
    }

    // use findByIdAndDelete to ensure deletion works regardless of document shape
    await Order.findByIdAndDelete(req.params.id);
    res.json({ message: 'Order deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search, startDate, endDate } = req.query;
    const query = {};

    // Check if user is authenticated (protect middleware should have done this)
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    console.log('Fetching orders for user:', {
      userId: req.user._id,
      userRole: req.user.role,
      page,
      limit
    });

    // Non-admin users can only see their own orders
    if (req.user.role !== 'admin' && req.user.role !== 'superAdmin') {
      query.user = req.user._id;
    }

    if (status) query.status = status;

    if (search) {
      // allow searching by order id or customer name
      const regex = new RegExp(search, 'i');
      query.$or = [
        { _id: regex },
        { 'user.name': regex }
      ];
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const skip = (page - 1) * limit;

    const orders = await Order.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(Number(skip))
      .limit(Number(limit));

    const total = await Order.countDocuments(query);

    console.log('Orders fetched:', {
      found: orders.length,
      total,
      page,
      pages: Math.ceil(total / limit)
    });

    res.json({ orders, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found' });
    // if not admin role, ensure ownership
    if (!(req.user && (req.user.role === 'admin' || req.user.role === 'superAdmin')) && order.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// FIX: Added order update endpoint with socket emission
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isPaid, isDelivered, status, paymentVerified } = req.body;

    const update = {};
    if (isPaid !== undefined) {
      update.isPaid = isPaid;
      update.paidAt = isPaid ? new Date() : undefined;
    }
    if (isDelivered !== undefined) {
      update.isDelivered = isDelivered;
      update.deliveredAt = isDelivered ? new Date() : undefined;
    }
    if (status) update.status = String(status).toLowerCase();
    if (paymentVerified !== undefined) update.paymentVerified = paymentVerified;

    const order = await Order.findByIdAndUpdate(
      id,
      update,
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    // FIX: Emit real-time update via socket.io
    const io = req.app.get('io');
    if (io) {
      io.to('admins').emit('order-status-update', order);
      
      let message = '';
      if (status) {
        message = `Order #${id} status changed to ${status}`;
      }

      if (message) {
        io.emit('notification', {
          type: 'order',
          title: 'Order Updated',
          message
        });
      }
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

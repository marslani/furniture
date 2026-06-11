const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

// GET /api/dashboard/stats
exports.getStats = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();

    // revenue is sum of totalPrice from all orders; we use the term "totalSales" in the API
    const revenueResult = await Order.aggregate([
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    const totalRevenue = (revenueResult[0] && revenueResult[0].total) || 0;

    res.json({ totalOrders, totalUsers, totalProducts, totalSales: totalRevenue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/dashboard/recent-orders
exports.getRecentOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('user', 'name email');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/dashboard/monthly-sales
exports.getMonthlySales = async (req, res) => {
  try {
    const sales = await Order.aggregate([
      { $match: { isPaid: true } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          total: { $sum: '$totalPrice' }
        }
      },
      { $sort: { '_id': 1 } }
    ]);
    res.json(sales);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

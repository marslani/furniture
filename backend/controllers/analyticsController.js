const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');

// Analytics controller computing real metrics from orders, users and products

exports.getDashboard = async (req, res) => {
  try {
    // ----- METRICS -----
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const salesTodayAgg = await Order.aggregate([
      { $match: { createdAt: { $gte: today }, isPaid: true } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    const salesToday = (salesTodayAgg[0] && salesTodayAgg[0].total) || 0;

    const totalOrders = await Order.countDocuments();

    const newUsersAgg = await User.aggregate([
      { $match: { createdAt: { $gte: today } } },
      { $count: 'count' }
    ]);
    const newUsers = (newUsersAgg[0] && newUsersAgg[0].count) || 0;

    const avgOrderValueAgg = await Order.aggregate([
      { $match: { isPaid: true } },
      { $group: { _id: null, avg: { $avg: '$totalPrice' } } }
    ]);
    const avgOrderValue = ((avgOrderValueAgg[0] && avgOrderValueAgg[0].avg) || 0).toFixed(2);

    // ----- CHARTS -----
    const monthlyAgg = await Order.aggregate([
      { $match: { isPaid: true } },
      { $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          total: { $sum: '$totalPrice' }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    const monthlySalesData = {
      labels: monthlyAgg.map(i => i._id),
      datasets: [{
        label: 'Monthly Sales',
        data: monthlyAgg.map(i => i.total),
        borderColor: '#d4af37',
        backgroundColor: 'rgba(212,175,55,0.1)',
        tension: 0.4,
        fill: true
      }]
    };

    const statusAgg = await Order.aggregate([
      { $group: { _id: '$isDelivered', count: { $sum: 1 } } }
    ]);
    // map boolean to human label
    const statusLabels = statusAgg.map(i => (i._id ? 'Delivered' : 'Pending/Processing'));
    const statusCounts = statusAgg.map(i => i.count);

    const orderStatusData = {
      labels: statusLabels,
      datasets: [{
        data: statusCounts,
        backgroundColor: ['rgba(255,165,0,0.6)', 'rgba(46,204,113,0.6)'],
        borderColor: ['#FFA500', '#2ecc71'],
        borderWidth: 1
      }]
    };

    // ----- TOP PRODUCTS -----
    const topProductsAgg = await Order.aggregate([
      { $unwind: '$orderItems' },
      { $group: {
          _id: '$orderItems.product',
          totalQty: { $sum: '$orderItems.qty' },
          totalRevenue: { $sum: { $multiply: ['$orderItems.qty', '$orderItems.price'] } }
        }
      },
      { $sort: { totalQty: -1 } },
      { $limit: 5 },
      { $lookup: {
          from: 'products',
          localField: '_id',
          foreignField: '_id',
          as: 'product'
        }
      },
      { $unwind: '$product' },
      { $project: {
          _id: 1,
          name: '$product.name',
          sales: '$totalQty',
          revenue: '$totalRevenue'
        }
      }
    ]);

    const payload = {
      header: {
        title: 'Enterprise Dashboard',
        description: 'Live analytics powered by Style‑Santurey backend'
      },
      metrics: [
        { icon: '📈', label: 'Sales Today', value: `$${salesToday.toFixed(2)}` },
        { icon: '🛒', label: 'Orders', value: totalOrders.toString() },
        { icon: '👥', label: 'New Users', value: newUsers.toString() },
        { icon: '⭐', label: 'Avg. Order', value: `$${avgOrderValue}` }
      ],
      charts: [
        { type: 'line', title: 'Monthly Revenue', data: monthlySalesData },
        { type: 'doughnut', title: 'Order Status', data: orderStatusData }
      ],
      topProducts: {
        title: 'Top Products',
        columns: ['#', 'Name', 'Sales', 'Revenue'],
        items: topProductsAgg.map((p, idx) => ({
          _id: p._id,
          name: p.name,
          sales: p.sales,
          revenue: `$${p.revenue.toFixed(2)}`
        }))
      },
      export: {
        title: 'Export Reports',
        buttons: [
          { label: 'PDF', type: 'pdf' },
          { label: 'CSV', type: 'csv' },
          { label: 'Excel', type: 'excel' }
        ]
      }
    };

    res.json(payload);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// simple export stub
exports.exportData = (req, res) => {
  const { type } = req.params;
  const filename = `analytics.${type}`;

  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Type', 'text/plain');
  res.send(`This is a dummy ${type} export file.`);
};

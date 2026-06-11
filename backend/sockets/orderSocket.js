const notificationController = require('../controllers/notificationController');

module.exports = function orderSocket(io) {
  io.on('connection', socket => {
    console.log('Socket connected:', socket.id);

    // FIX: Clients can join a room for admin updates
    socket.on('join-admin', (adminId) => {
      socket.join(`admin-${adminId}`);
      console.log(`Admin ${adminId} joined notifications`);
    });

    // FIX: Admins join the broadcast room
    socket.on('join-admins', () => {
      socket.join('admins');
      console.log(`Client joined admins room:`, socket.id);
    });

    // FIX: Listen for new orders and broadcast
    socket.on('order-created', async (orderData) => {
      try {
        // Create notification
        await notificationController.createNotification(
          'order',
          'New Order Received',
          `Order #${orderData._id || orderData.id} from customer`,
          orderData
        );

        // Emit to all admins
        io.to('admins').emit('new-order', orderData);
        io.emit('notification', {
          type: 'order',
          title: 'New Order',
          message: `Order placed for $${orderData.totalPrice}`
        });
      } catch (err) {
        console.error('Error creating order notification:', err);
      }
    });

    // FIX: Listen for order status updates
    socket.on('order-updated', async (orderData) => {
      try {
        const status = orderData.isDelivered ? 'Delivered' : orderData.isPaid ? 'Paid' : 'Updated';
        
        await notificationController.createNotification(
          'order',
          `Order ${status}`,
          `Order #${orderData._id || orderData.id} status changed to ${status}`,
          orderData
        );

        io.to('admins').emit('order-status-update', orderData);
        io.emit('notification', {
          type: 'order',
          title: `Order ${status}`,
          message: `Order #${orderData._id || orderData.id}`
        });
      } catch (err) {
        console.error('Error creating order update notification:', err);
      }
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id);
    });
  });
};


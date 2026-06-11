import io from 'socket.io-client';

let socket = null;

// FIX: Initialize Socket.io connection
export const initializeSocket = (userId) => {
  if (socket) {
    console.log('Socket already initialized');
    return socket;
  }

  const SOCKET_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
  
  socket = io(SOCKET_URL, {
    withCredentials: true,
    // authentication will rely on cookies or later token renewal
    reconnection: true,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    reconnectionAttempts: 5
  });

  socket.on('connect', () => {
    console.log('Socket connected:', socket.id);
    // Join admin room to receive admin broadcasts
    socket.emit('join-admins');
    socket.emit('join-admin', userId);
  });

  socket.on('disconnect', () => {
    console.log('Socket disconnected');
  });

  socket.on('connect_error', (error) => {
    console.error('Socket connection error:', error);
  });

  return socket;
};

// FIX: Get socket instance
export const getSocket = () => {
  if (!socket) {
    console.warn('Socket not initialized. Call initializeSocket first.');
  }
  return socket;
};

// FIX: Close socket connection
export const closeSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

// FIX: Listen for notifications
export const onNotification = (callback) => {
  if (!socket) return;
  socket.on('notification', callback);
};

// FIX: Listen for new orders
export const onNewOrder = (callback) => {
  if (!socket) return;
  socket.on('new-order', callback);
};

// FIX: Listen for order status updates
export const onOrderUpdate = (callback) => {
  if (!socket) return;
  socket.on('order-status-update', callback);
};

// FIX: Remove notification listener
export const offNotification = (callback) => {
  if (!socket) return;
  socket.off('notification', callback);
};

export default {
  initializeSocket,
  getSocket,
  closeSocket,
  onNotification,
  onNewOrder,
  onOrderUpdate,
  offNotification
};

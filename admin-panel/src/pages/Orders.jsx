import React, { useState, useEffect, useMemo } from 'react'
import Table from '../components/Table'
import Modal from '../components/Modal'
import Loader from '../components/Loader'
import { updateOrderStatus, deleteOrder } from '../services/orderService'
import api from '../services/api'
import { onNewOrder, onOrderUpdate } from '../services/socketService'
import './Orders.css'

function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [showShippingInfo, setShowShippingInfo] = useState(false)
  const [confirmDeleteOrder, setConfirmDeleteOrder] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    loadOrders()
  }, [search, statusFilter, page])

  useEffect(() => {
    onNewOrder(() => {
      if (page === 1) loadOrders()
    })

    onOrderUpdate(() => {
      loadOrders()
    })
  }, [page])

  const stats = useMemo(() => ({
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    processing: orders.filter(o => o.status === 'processing').length,
    shipped: orders.filter(o => o.status === 'shipped').length,
    delivered: orders.filter(o => o.status === 'delivered').length
  }), [orders])

  const loadOrders = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams()
      params.append('page', page)

      if (statusFilter) params.append('status', statusFilter)
      if (search) params.append('search', search)

      const query = params.toString()
      const url = query ? `/api/orders?${query}` : '/api/orders'

      const res = await api.get(url)

      const { orders: list, pages } = res.data

      const transformedOrders = (list || []).map(order => ({
        id: order._id,
        customer: order.user?.name || 'Unknown Customer',
        amount: `$${(order.totalPrice || 0).toFixed(2)}`,
        status: order.status || 'pending',
        date: new Date(order.createdAt).toLocaleDateString(),
        ...order
      }))

      setOrders(transformedOrders)
      setTotalPages(pages || 1)

    } catch (error) {
      console.error(error)
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (status) => {
    try {
      await updateOrderStatus(selectedOrder.id, {
        status
      })

      setShowModal(false)
      loadOrders()

    } catch (error) {
      console.error(error)
    }
  }

  const handleVerifyPayment = async (
    order = selectedOrder
  ) => {
    try {
      await updateOrderStatus(order.id, {
        paymentVerified: true
      })

      setShowModal(false)
      loadOrders()

    } catch (error) {
      console.error(error)
    }
  }

  const handleDeleteOrder = (order) => {
    if (!order) return
    setConfirmDeleteOrder(order)
  }

  const handleConfirmDelete = async () => {
    if (!confirmDeleteOrder) return

    try {
      await deleteOrder(confirmDeleteOrder.id)
      setOrders((prev) => prev.filter((order) => order.id !== confirmDeleteOrder.id))
      setConfirmDeleteOrder(null)
      setShowModal(false)
      setSelectedOrder(null)
    } catch (err) {
      console.error('Failed to delete order:', err)
      alert('Unable to delete order. See console for details.')
    }
  }

  if (loading) return <Loader />

  return (
    <div className="orders-container">

      <div className="orders-header">
        <div>
          <h2>Order Management</h2>
          <p>Manage customer orders efficiently</p>
        </div>

        <div className="orders-filters">

          <input
            type="text"
            placeholder="Search Orders..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
            className="filter-select"
          >
            <option value="">All Orders</option>
            <option value="pending">
              Pending
            </option>
            <option value="processing">
              Processing
            </option>
            <option value="shipped">
              Shipped
            </option>
            <option value="delivered">
              Delivered
            </option>
          </select>

        </div>
      </div>

   




<div className="order-stats">

  <div
    className={`stat-card total ${statusFilter === '' ? 'active' : ''}`}
    onClick={() => { setStatusFilter(''); setSearch(''); setPage(1) }}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { setStatusFilter(''); setSearch(''); setPage(1) } }}
  >
    <div className="stat-icon">📦</div>
    <div>
      <h3>{stats.total}</h3>
      <p>Total Orders</p>
    </div>
  </div>

  <div
    className={`stat-card pending ${statusFilter === 'pending' ? 'active' : ''}`}
    onClick={() => { setStatusFilter('pending'); setSearch(''); setPage(1) }}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { setStatusFilter('pending'); setSearch(''); setPage(1) } }}
  >
    <div className="stat-icon">⏳</div>
    <div>
      <h3>{stats.pending}</h3>
      <p>Pending</p>
    </div>
  </div>

  <div
    className={`stat-card processing ${statusFilter === 'processing' ? 'active' : ''}`}
    onClick={() => { setStatusFilter('processing'); setSearch(''); setPage(1) }}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { setStatusFilter('processing'); setSearch(''); setPage(1) } }}
  >
    <div className="stat-icon">⚙️</div>
    <div>
      <h3>{stats.processing}</h3>
      <p>Processing</p>
    </div>
  </div>

  <div
    className={`stat-card shipped ${statusFilter === 'shipped' ? 'active' : ''}`}
    onClick={() => { setStatusFilter('shipped'); setSearch(''); setPage(1) }}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { setStatusFilter('shipped'); setSearch(''); setPage(1) } }}
  >
    <div className="stat-icon">🚚</div>
    <div>
      <h3>{stats.shipped}</h3>
      <p>Shipped</p>
    </div>
  </div>

  <div
    className={`stat-card delivered ${statusFilter === 'delivered' ? 'active' : ''}`}
    onClick={() => { setStatusFilter('delivered'); setSearch(''); setPage(1) }}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { setStatusFilter('delivered'); setSearch(''); setPage(1) } }}
  >
    <div className="stat-icon">✅</div>
    <div>
      <h3>{stats.delivered}</h3>
      <p>Delivered</p>
    </div>
  </div>

</div>








      <Table
        columns={[
          {
            key: 'id',
            label: 'Order ID',
            render: row => (
              <span className="order-id">
                #{row.id.slice(-8)}
              </span>
            )
          },

          {
            key: 'customer',
            label: 'Customer'
          },

          {
            key: 'amount',
            label: 'Amount',
            render: row => (
              <span className="amount">
                {row.amount}
              </span>
            )
          },

          {
            key: 'status',
            label: 'Status',
            render: row => (
              <span
                className={`status-badge ${row.status}`}
              >
                {row.status}
              </span>
            )
          },

          {
            key: 'paymentVerified',
            label: 'Payment',
            render: row => (
              <span
                className={
                  row.paymentVerified
                    ? 'payment verified'
                    : 'payment pending'
                }
              >
                {row.paymentVerified
                  ? 'Verified'
                  : 'Pending'}
              </span>
            )
          },

          {
            key: 'date',
            label: 'Date'
          }
        ]}
        data={orders}
        onEdit={(order) => {
          setSelectedOrder(order)
          setShowModal(true)
          setShowShippingInfo(false)
        }}
        onVerify={handleVerifyPayment}
        onDelete={handleDeleteOrder}
      />

      {totalPages > 1 && (
        <div className="pagination">

          <button
            onClick={() =>
              setPage(p =>
                Math.max(p - 1, 1)
              )
            }
          >
            Previous
          </button>

          <span>
            {page} / {totalPages}
          </span>

          <button
            onClick={() =>
              setPage(p =>
                Math.min(
                  p + 1,
                  totalPages
                )
              )
            }
          >
            Next
          </button>

        </div>
      )}

      <Modal
        isOpen={showModal}
        title="Order Details"
        onClose={() => {
          setShowModal(false)
          setShowShippingInfo(false)
        }}
      >

        {selectedOrder && (

          <div className="status-modal">










<div className="order-detail-card">

  <div className="detail-row">
    <span>Order ID</span>
    <strong>#{selectedOrder.id.slice(-8)}</strong>
  </div>

  <div className="detail-row">
    <span>Customer</span>
    <strong>{selectedOrder.customer}</strong>
  </div>

  <div className="detail-row">
    <span>Total Amount</span>
    <strong className="gold-text">
      {selectedOrder.amount}
    </strong>
  </div>

  <div className="detail-row">
    <span>Status</span>
    <span className={`status-badge ${selectedOrder.status}`}>
      {selectedOrder.status}
    </span>
  </div>

  <div className="detail-row">
    <span>Payment</span>
    <span className={selectedOrder.paymentVerified ? 'payment verified' : 'payment pending'}>
      {selectedOrder.paymentVerified ? 'Verified' : 'Pending'}
    </span>
  </div>

</div>














            {selectedOrder.paymentReceipt && (
              <div className="receipt-box">

                <img
                  src={`${window.location.protocol}//${window.location.host}${selectedOrder.paymentReceipt}`}
                  alt="receipt"
                />

              </div>
            )}

            <button
              className="status-btn info"
              onClick={() =>
                setShowShippingInfo(
                  !showShippingInfo
                )
              }

                >
              {showShippingInfo
                ? 'Hide Customer Info'
                : 'Show Customer Info'}
            </button>

           {showShippingInfo && (
              <div className="shipping-card">

                <div className="customer-header">
                  <div className="customer-avatar">
                    {selectedOrder.user?.name?.charAt(0) || 'U'}
                  </div>

                  <div>
                    <h3>{selectedOrder.user?.name}</h3>
                    <span>Customer</span>
                  </div>
                </div>

                <div className="customer-grid">

                  <div className="customer-item">
                    <label>Email</label>
                    <p>{selectedOrder.user?.email}</p>
                  </div>

                  <div className="customer-item">
                    <label>Phone</label>
                    <p>{selectedOrder.shippingAddress?.phone}</p>
                  </div>

                  <div className="customer-item">
                    <label>City</label>
                    <p>{selectedOrder.shippingAddress?.city}</p>
                  </div>

                  <div className="customer-item full">
                    <label>Address</label>
                    <p>{selectedOrder.shippingAddress?.address}</p>
                  </div>

                </div>

              </div>
            )}










            <div className="status-buttons">

              <button
                className="status-btn pending"
                onClick={() =>
                  handleUpdateStatus(
                    'pending'
                  )
                }
              >
                Pending
              </button>

              <button
                className="status-btn processing"
                onClick={() =>
                  handleUpdateStatus(
                    'processing'
                  )
                }
              >
                Processing
              </button>

              <button
                className="status-btn shipped"
                onClick={() =>
                  handleUpdateStatus(
                    'shipped'
                  )
                }
              >
                Shipped
              </button>

              <button
                className="status-btn delivered"
                onClick={() =>
                  handleUpdateStatus(
                    'delivered'
                  )
                }
              >
                Delivered
              </button>

              <button
                className="status-btn verify"
                onClick={
                  handleVerifyPayment
                }
              >
                Verify Payment
              </button>

            </div>

          </div>

        )}

      </Modal>

      <Modal
        isOpen={Boolean(confirmDeleteOrder)}
        title="Confirm Delete"
        onClose={() => setConfirmDeleteOrder(null)}
        onConfirm={handleConfirmDelete}
        confirmText="Delete"
      >
        <div className="confirm-delete-modal">
          <p>
            Are you sure you want to delete order
            <strong> #{confirmDeleteOrder?.id.slice(-8)}</strong> permanently?
          </p>
          <p className="warning-text">
            This action cannot be undone.
          </p>
        </div>
      </Modal>

    </div>
  )
}

export default Orders

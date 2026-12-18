"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "../../../components/ProtectedRoute";
import { useCart } from "../../../context/CartContext";
import {
  getAdminOrdersApi,
  updateAdminOrderStatusApi
} from "../../../lib/api";

/*
  Admin Orders Page (src/app/admin/orders/page.js)
  Allows verified admins to view all customer orders and update order status.
*/
function AdminOrdersContent() {
  const { showNotification } = useCart();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const orderStatusOptions = [
    "Placed",
    "Preparing",
    "Out for Delivery",
    "Delivered",
    "Cancelled"
  ];

  useEffect(() => {
    let active = true;
    getAdminOrdersApi()
      .then((data) => {
        if (active) setOrders(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const updated = await updateAdminOrderStatusApi(orderId, newStatus);
      setOrders((prev) =>
        prev.map((order) => (order.id === orderId ? updated : order))
      );
      showNotification(
        `Order ${updated.order_code} updated to ${updated.status}.`,
        "success"
      );
    } catch (err) {
      showNotification(err.message || "Failed to update status.", "error");
    }
  };

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Manage Customer Orders</h1>
          <p>View all customer orders and update delivery progress.</p>
        </div>
      </section>

      <section className="section section-light">
        <div className="container">
          <div className="subnav-bar">
            <Link href="/admin" className="subnav-link">
              Dashboard
            </Link>
            <Link href="/admin/products" className="subnav-link">
              Manage Products
            </Link>
            <Link href="/admin/orders" className="subnav-link active">
              Manage Orders
            </Link>
            <Link href="/admin/users" className="subnav-link">
              Registered Customers
            </Link>
          </div>

          {error && (
            <div className="form-alert error" role="alert" style={{ marginBottom: "18px" }}>
              {error}
            </div>
          )}

          <div className="admin-panel-card">
            <div className="admin-panel-header">
              <h3>All Customer Orders ({orders.length})</h3>
            </div>

            {loading ? (
              <p>Loading orders...</p>
            ) : orders.length === 0 ? (
              <div className="empty-cart-box">
                <h4>No orders placed yet</h4>
                <p>Customer orders will appear here once placed.</p>
              </div>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
                      <th>Address</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td>
                          <strong>{order.order_code}</strong>
                        </td>
                        <td>
                          <div>{order.customer_name}</div>
                          <span style={{ fontSize: "0.82rem", color: "#5c606e" }}>
                            {order.phone} &bull; {order.email}
                          </span>
                        </td>
                        <td>{order.delivery_address}</td>
                        <td>
                          {order.items
                            .map((item) => `${item.product_name} × ${item.quantity}`)
                            .join(", ")}
                        </td>
                        <td>
                          <strong>&#8377;{order.total_amount}</strong>
                        </td>
                        <td>
                          {new Date(order.created_at).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short"
                          })}
                        </td>
                        <td>
                          <select
                            aria-label={`Update status for ${order.order_code}`}
                            value={order.status}
                            onChange={(event) =>
                              handleStatusChange(order.id, event.target.value)
                            }
                          >
                            {orderStatusOptions.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}

export default function AdminOrdersPage() {
  return (
    <ProtectedRoute allowedRole="admin">
      <AdminOrdersContent />
    </ProtectedRoute>
  );
}

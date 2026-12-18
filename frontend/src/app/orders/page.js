"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "../../components/ProtectedRoute";
import { getCustomerOrdersApi } from "../../lib/api";

/*
  Customer Order History Page (src/app/orders/page.js)
  Protected for authenticated customers. Fetches ONLY the logged-in
  customer's orders from FastAPI GET /customer/orders.
*/
function OrdersContent() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getCustomerOrdersApi()
      .then((data) => {
        if (active) setOrders(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load your orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const getStatusClass = (status) => {
    const slug = (status || "Placed").toLowerCase().replace(/\s+/g, "-");
    return `order-status-badge status-${slug}`;
  };

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>My Order History</h1>
          <p>Track all orders placed from your Foodie Express customer account.</p>
        </div>
      </section>

      <section className="section section-light">
        <div className="container">
          <div className="subnav-bar">
            <Link href="/customer/dashboard" className="subnav-link">
              Dashboard
            </Link>
            <Link href="/menu" className="subnav-link">
              Browse Menu
            </Link>
            <Link href="/cart" className="subnav-link">
              Cart
            </Link>
            <Link href="/orders" className="subnav-link active">
              My Orders
            </Link>
            <Link href="/profile" className="subnav-link">
              Profile
            </Link>
          </div>

          {error && (
            <div className="form-alert error" role="alert" style={{ marginBottom: "18px" }}>
              {error}
            </div>
          )}

          {loading ? (
            <div className="order-history-card empty-cart-box">
              <h3>Loading your orders...</h3>
            </div>
          ) : orders.length === 0 ? (
            <div className="order-history-card empty-cart-box">
              <h2>No orders placed yet</h2>
              <p>
                Add delicious dishes to your cart and place your first order to
                see it tracked here.
              </p>
              <Link href="/menu" className="btn btn-primary">
                Explore Menu &amp; Order
              </Link>
            </div>
          ) : (
            <div className="orders-list">
              {orders.map((order) => {
                const totalQuantity = order.items.reduce(
                  (sum, item) => sum + item.quantity,
                  0
                );

                return (
                  <article key={order.id} className="order-history-card">
                    <div className="order-history-header">
                      <div>
                        <h3>Order {order.order_code}</h3>
                        <span style={{ color: "#5c606e", fontSize: "0.9rem" }}>
                          Placed on:{" "}
                          {new Date(order.created_at).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short"
                          })}
                        </span>
                      </div>
                      <span className={getStatusClass(order.status)}>
                        {order.status}
                      </span>
                    </div>

                    <table className="order-items-table">
                      <thead>
                        <tr>
                          <th>Food Item</th>
                          <th>Price</th>
                          <th>Quantity</th>
                          <th>Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.items.map((item) => (
                          <tr key={item.id}>
                            <td>{item.product_name}</td>
                            <td>&#8377;{item.unit_price}</td>
                            <td>{item.quantity}</td>
                            <td>&#8377;{item.subtotal}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="order-history-footer">
                      <div>
                        <strong>Total Items:</strong> {totalQuantity} &bull;{" "}
                        <strong>Payment:</strong> {order.payment_method} &bull;{" "}
                        <strong>Address:</strong> {order.delivery_address}
                      </div>
                      <div style={{ fontSize: "1.08rem" }}>
                        <strong>Total Amount:</strong>{" "}
                        <span className="text-orange">
                          &#8377;{order.total_amount}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default function OrdersPage() {
  return (
    <ProtectedRoute allowedRole="customer">
      <OrdersContent />
    </ProtectedRoute>
  );
}

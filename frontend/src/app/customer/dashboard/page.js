"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "../../../components/ProtectedRoute";
import { useAuth } from "../../../context/AuthContext";
import { useCart } from "../../../context/CartContext";
import { getCustomerDashboardApi } from "../../../lib/api";

/*
  Customer Dashboard Page (src/app/customer/dashboard/page.js)
  Protected for authenticated customers only.
*/
function CustomerDashboardContent() {
  const { user, logout } = useAuth();
  const { totalCartItems, showNotification } = useCart();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getCustomerDashboardApi()
      .then((data) => {
        if (active) setDashboard(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    showNotification("Logged out successfully.", "success");
  };

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Welcome, {user?.full_name}</h1>
          <p>Your Foodie Express customer hub—order meals, track deliveries, and manage your profile.</p>
        </div>
      </section>

      <section className="section section-light">
        <div className="container">
          <div className="subnav-bar">
            <Link href="/customer/dashboard" className="subnav-link active">
              Dashboard
            </Link>
            <Link href="/menu" className="subnav-link">
              Browse Menu
            </Link>
            <Link href="/cart" className="subnav-link">
              Cart ({totalCartItems})
            </Link>
            <Link href="/orders" className="subnav-link">
              My Orders
            </Link>
            <Link href="/profile" className="subnav-link">
              Profile
            </Link>
            <button
              type="button"
              className="subnav-link"
              style={{ cursor: "pointer" }}
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>

          {error && (
            <div className="form-alert error" role="alert" style={{ marginBottom: "18px" }}>
              {error}
            </div>
          )}

          <div className="dashboard-stats-grid">
            <div className="dashboard-stat-card">
              <span>Total Orders Placed</span>
              <strong>{loading ? "..." : dashboard?.total_orders ?? 0}</strong>
            </div>
            <div className="dashboard-stat-card">
              <span>Total Amount Spent</span>
              <strong>&#8377;{loading ? "..." : dashboard?.total_spent ?? 0}</strong>
            </div>
            <div className="dashboard-stat-card">
              <span>Items Currently in Cart</span>
              <strong>{totalCartItems}</strong>
            </div>
          </div>

          <div className="admin-panel-card">
            <div className="admin-panel-header">
              <h3>Recent Orders</h3>
              <Link href="/orders" className="btn btn-sm btn-outline-dark">
                View All Orders
              </Link>
            </div>

            {loading ? (
              <p>Loading recent orders...</p>
            ) : !dashboard?.recent_orders?.length ? (
              <div className="empty-cart-box">
                <h4>No orders yet</h4>
                <p>Ready for something delicious? Browse our menu to place your first order.</p>
                <Link href="/menu" className="btn btn-primary">
                  Order Now
                </Link>
              </div>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.recent_orders.map((order) => (
                      <tr key={order.id}>
                        <td>
                          <strong>{order.order_code}</strong>
                        </td>
                        <td>
                          {order.items
                            .map((item) => `${item.product_name} × ${item.quantity}`)
                            .join(", ")}
                        </td>
                        <td>
                          <strong>&#8377;{order.total_amount}</strong>
                        </td>
                        <td>{order.status}</td>
                        <td>
                          {new Date(order.created_at).toLocaleDateString("en-IN")}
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

export default function CustomerDashboardPage() {
  return (
    <ProtectedRoute allowedRole="customer">
      <CustomerDashboardContent />
    </ProtectedRoute>
  );
}

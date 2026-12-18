"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "../../components/ProtectedRoute";
import { getAdminDashboardApi } from "../../lib/api";

/*
  Admin Dashboard Page (src/app/admin/page.js)
  Protected for verified admin accounts only.
  Displays Total products, Total customers, Total orders, and Recent orders.
*/
function AdminDashboardContent() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAdminDashboardApi()
      .then((data) => {
        if (active) setDashboard(data);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load admin dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Admin Dashboard</h1>
          <p>
            Manage Foodie Express products, customer orders, and registered
            customers.
          </p>
        </div>
      </section>

      <section className="section section-light">
        <div className="container">
          <div className="subnav-bar">
            <Link href="/admin" className="subnav-link active">
              Dashboard
            </Link>
            <Link href="/admin/products" className="subnav-link">
              Manage Products
            </Link>
            <Link href="/admin/orders" className="subnav-link">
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

          <div className="dashboard-stats-grid">
            <div className="dashboard-stat-card">
              <span>Total Products</span>
              <strong>{loading ? "..." : dashboard?.total_products ?? 0}</strong>
            </div>
            <div className="dashboard-stat-card">
              <span>Total Customers</span>
              <strong>{loading ? "..." : dashboard?.total_customers ?? 0}</strong>
            </div>
            <div className="dashboard-stat-card">
              <span>Total Orders</span>
              <strong>{loading ? "..." : dashboard?.total_orders ?? 0}</strong>
            </div>
          </div>

          <div className="admin-panel-card">
            <div className="admin-panel-header">
              <h3>Recent Orders</h3>
              <Link href="/admin/orders" className="btn btn-sm btn-outline-dark">
                Manage All Orders
              </Link>
            </div>

            {loading ? (
              <p>Loading recent orders...</p>
            ) : !dashboard?.recent_orders?.length ? (
              <div className="empty-cart-box">
                <h4>No customer orders yet</h4>
                <p>Orders placed by customers will appear here automatically.</p>
              </div>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Customer</th>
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
                          <div>{order.customer_name}</div>
                          <span style={{ fontSize: "0.82rem", color: "#5c606e" }}>
                            {order.email}
                          </span>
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

export default function AdminDashboardPage() {
  return (
    <ProtectedRoute allowedRole="admin">
      <AdminDashboardContent />
    </ProtectedRoute>
  );
}

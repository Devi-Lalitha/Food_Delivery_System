"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "../../../components/ProtectedRoute";
import { getAdminUsersApi } from "../../../lib/api";

/*
  Admin Users Page (src/app/admin/users/page.js)
  Displays all registered customers (never returns password hashes).
*/
function AdminUsersContent() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getAdminUsersApi()
      .then((data) => {
        if (active) setCustomers(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load customers.");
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
          <h1>Registered Customers</h1>
          <p>View all customer accounts registered on Foodie Express.</p>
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
            <Link href="/admin/orders" className="subnav-link">
              Manage Orders
            </Link>
            <Link href="/admin/users" className="subnav-link active">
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
              <h3>Customers ({customers.length})</h3>
            </div>

            {loading ? (
              <p>Loading customers...</p>
            ) : customers.length === 0 ? (
              <div className="empty-cart-box">
                <h4>No registered customers yet</h4>
                <p>New customer registrations will appear here.</p>
              </div>
            ) : (
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Full Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Role</th>
                      <th>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((customer) => (
                      <tr key={customer.id}>
                        <td>#{customer.id}</td>
                        <td>
                          <strong>{customer.full_name}</strong>
                        </td>
                        <td>{customer.email}</td>
                        <td>{customer.phone || "—"}</td>
                        <td>{customer.role}</td>
                        <td>
                          {new Date(customer.created_at).toLocaleDateString("en-IN")}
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

export default function AdminUsersPage() {
  return (
    <ProtectedRoute allowedRole="admin">
      <AdminUsersContent />
    </ProtectedRoute>
  );
}

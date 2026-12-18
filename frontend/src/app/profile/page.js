"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import ProtectedRoute from "../../components/ProtectedRoute";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { getCustomerProfileApi, updateCustomerProfileApi } from "../../lib/api";

/*
  Customer Profile Page (src/app/profile/page.js)
  Allows authenticated customers to view and update their name, phone, and address.
*/
function ProfileContent() {
  const { refreshUser } = useAuth();
  const { showNotification } = useCart();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    address: ""
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    let active = true;
    getCustomerProfileApi()
      .then((profile) => {
        if (active) {
          setFormData({
            full_name: profile.full_name || "",
            email: profile.email || "",
            phone: profile.phone || "",
            address: profile.address || ""
          });
        }
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load profile.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
    if (successMsg) setSuccessMsg("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMsg("");

    if (formData.full_name.trim().length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }

    const cleanPhone = formData.phone.replace(/\s|-/g, "").trim();
    if (cleanPhone && !/^\d{10}$/.test(cleanPhone)) {
      setError("Phone number must be a valid 10-digit number.");
      return;
    }

    setSaving(true);
    try {
      const updated = await updateCustomerProfileApi({
        full_name: formData.full_name.trim(),
        phone: cleanPhone,
        address: formData.address.trim()
      });
      setFormData({
        full_name: updated.full_name || "",
        email: updated.email || "",
        phone: updated.phone || "",
        address: updated.address || ""
      });
      await refreshUser();
      setSuccessMsg("Profile updated successfully.");
      showNotification("Profile updated!", "success");
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>My Profile</h1>
          <p>View and update your delivery contact details.</p>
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
            <Link href="/orders" className="subnav-link">
              My Orders
            </Link>
            <Link href="/profile" className="subnav-link active">
              Profile
            </Link>
          </div>

          <div className="auth-wrapper">
            <div className="auth-card">
              <h2>Customer Profile Details</h2>

              {loading ? (
                <p>Loading profile...</p>
              ) : (
                <form className="form-grid" onSubmit={handleSubmit} noValidate>
                  <div className="form-group">
                    <label htmlFor="full_name">
                      Full Name <span className="required">*</span>
                    </label>
                    <input
                      id="full_name"
                      name="full_name"
                      type="text"
                      value={formData.full_name}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="email">Email Address</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      disabled
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="phone">Phone Number</label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="10-digit mobile number"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="address">Default Delivery Address</label>
                    <textarea
                      id="address"
                      name="address"
                      rows="3"
                      placeholder="House/Flat No., Street, Landmark, City & PIN Code"
                      value={formData.address}
                      onChange={handleChange}
                    />
                  </div>

                  {error && (
                    <div className="form-alert error" role="alert">
                      {error}
                    </div>
                  )}

                  {successMsg && (
                    <div className="form-alert success" role="status">
                      {successMsg}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="btn btn-primary btn-submit"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Profile"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function ProfilePage() {
  return (
    <ProtectedRoute allowedRole="customer">
      <ProfileContent />
    </ProtectedRoute>
  );
}

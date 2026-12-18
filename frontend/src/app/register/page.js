"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

/*
  Registration Page (src/app/register/page.js)
  Creates a new customer account via FastAPI POST /auth/register.
  FastAPI hashes the password with Argon2, assigns role="customer",
  and sets an HTTP-only JWT cookie to sign the customer in automatically.
*/
export default function RegisterPage() {
  const router = useRouter();
  const { user, authLoading, register } = useAuth();
  const { showNotification } = useCart();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.replace(user.role === "admin" ? "/admin" : "/customer/dashboard");
    }
  }, [authLoading, user, router]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (serverError) setServerError("");
  };

  const validateForm = () => {
    const newErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (formData.fullName.trim().length < 2) {
      newErrors.fullName = "Please enter your full name (at least 2 characters).";
    }
    if (!emailPattern.test(formData.email.trim())) {
      newErrors.email = "Please enter a valid email address.";
    }
    if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters long.";
    }
    if (formData.confirmPassword !== formData.password) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setServerError("");

    try {
      const createdUser = await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword
      });

      showNotification(
        `Welcome to Foodie Express, ${createdUser.full_name}!`,
        "success"
      );
      router.push("/customer/dashboard");
    } catch (error) {
      setServerError(error.message || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-banner">
        <div className="container">
          <h1>Create Customer Account</h1>
          <p>
            Register to place orders, track deliveries, and manage your Foodie
            Express profile.
          </p>
        </div>
      </section>

      <section className="section section-light">
        <div className="container auth-wrapper">
          <div className="auth-card">
            <h2>Customer Registration</h2>

            <form className="form-grid" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="fullName">
                  Full Name <span className="required">*</span>
                </label>
                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  className={errors.fullName ? "input-error" : ""}
                />
                <span className="error-text">{errors.fullName || ""}</span>
              </div>

              <div className="form-group">
                <label htmlFor="email">
                  Email Address <span className="required">*</span>
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className={errors.email ? "input-error" : ""}
                />
                <span className="error-text">{errors.email || ""}</span>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="password">
                    Password <span className="required">*</span>
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Min 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                    className={errors.password ? "input-error" : ""}
                  />
                  <span className="error-text">{errors.password || ""}</span>
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">
                    Confirm Password <span className="required">*</span>
                  </label>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    placeholder="Re-enter password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className={errors.confirmPassword ? "input-error" : ""}
                  />
                  <span className="error-text">
                    {errors.confirmPassword || ""}
                  </span>
                </div>
              </div>

              {serverError && (
                <div className="form-alert error" role="alert">
                  {serverError}
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-submit"
                disabled={submitting}
              >
                {submitting ? "Creating Account..." : "Register"}
              </button>
            </form>

            <p className="auth-switch">
              Already have an account? <Link href="/login">Back to Login</Link>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
